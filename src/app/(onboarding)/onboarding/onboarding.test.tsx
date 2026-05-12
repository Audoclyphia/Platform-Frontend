import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import OnboardingPage from "./page";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// ── Mocks ────────────────────────────────────────────────────────────────

vi.mock("next/navigation", () => ({
  useRouter: vi.fn(),
}));

vi.mock("next-auth/react", () => ({
  useSession: vi.fn(),
}));

// Mock all hooks from the main index
vi.mock("@/hooks", () => ({
  useGitHubInstallations: vi.fn(),
  useAvailableRepositories: vi.fn(),
  useCreateProject: vi.fn(),
  useProjects: vi.fn(),
  useWebSocketNotifications: vi.fn(),
}));

// Re-import mocked hooks from the same index used by the components
import { 
  useGitHubInstallations, 
  useAvailableRepositories,
  useCreateProject,
  useWebSocketNotifications 
} from "@/hooks";

// ── Test Setup ───────────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

const mockPush = vi.fn();
const mockSession = {
  data: {
    user: { email: "test@example.com", name: "Test User" },
    expires: "9999-12-31T23:59:59.999Z",
  },
  status: "authenticated",
};

const mockInstallations = [
  {
    id: "inst_1",
    installationId: 12345,
    accountLogin: "testuser",
    accountType: "User",
    suspendedAt: null,
  },
];

const mockAvailableRepos = [
  {
    githubRepoId: 101,
    fullName: "testuser/repo-1",
    defaultBranch: "main",
    isPrivate: false,
    installationId: 12345,
  },
];

describe("OnboardingPage Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue({ push: mockPush });
    (useSession as any).mockReturnValue(mockSession);
    
    // Default hook returns
    (useGitHubInstallations as any).mockReturnValue({
      data: mockInstallations,
      isLoading: false,
      refetch: vi.fn(),
      isFetching: false,
    });
    
    (useAvailableRepositories as any).mockReturnValue({
      data: mockAvailableRepos,
      isLoading: false,
      refetch: vi.fn(),
    });

    (useWebSocketNotifications as any).mockReturnValue({
      isConnected: true,
      lastNotification: null,
    });

    (useCreateProject as any).mockReturnValue({
      mutate: vi.fn((data, options) => {
        options.onSuccess({ id: "proj_abc", name: data.name });
      }),
      isPending: false,
    });
  });

  const renderPage = () => render(
    <QueryClientProvider client={queryClient}>
      <OnboardingPage />
    </QueryClientProvider>
  );

  it("should navigate through all 3 steps successfully", async () => {
    renderPage();

    // ── Step 1: Connect GitHub ──
    expect(await screen.findByText(/GitHub Connected/i)).toBeInTheDocument();
    expect(screen.getByText("testuser")).toBeInTheDocument();

    const continueBtn = screen.getByRole("button", { name: /continue/i });
    fireEvent.click(continueBtn);

    // ── Step 2: Review Repositories ──
    expect(await screen.findByText(/Review Repositories/i)).toBeInTheDocument();
    expect(screen.getByText("testuser/repo-1")).toBeInTheDocument();

    const nextStepBtn = screen.getByRole("button", { name: /next step/i });
    expect(nextStepBtn).not.toBeDisabled();
    fireEvent.click(nextStepBtn);

    // ── Step 3: Project Details ──
    expect(await screen.findByText(/Project Details/i)).toBeInTheDocument();

    // Fill the form
    const nameInput = screen.getByLabelText(/Project Name/i);
    fireEvent.change(nameInput, { target: { value: "My New Project" } });

    // Select the repo
    const repoItem = screen.getByText("testuser/repo-1");
    fireEvent.click(repoItem);

    // Submit
    const createBtn = screen.getByRole("button", { name: /create project/i });
    fireEvent.click(createBtn);

    // Verify redirection
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/projects/proj_abc");
    });
  });

  it("should show refresh button as loading in Step 1 if installations are fetching", async () => {
    (useGitHubInstallations as any).mockReturnValue({
      data: [],
      isLoading: true,
      refetch: vi.fn(),
      isFetching: true,
    });

    renderPage();
    // In ConnectGitHubStep, when isFetching is true, it shows the refresh icon and disables the button
    const refreshBtn = screen.getByRole("button", { name: /check again/i });
    expect(refreshBtn).toBeDisabled();
  });

  it("should allow going back from Step 3 to Step 2", async () => {
    renderPage();
    
    // Step 1 -> Step 2
    fireEvent.click(await screen.findByRole("button", { name: /continue/i }));
    
    // Step 2 -> Step 3
    fireEvent.click(await screen.findByRole("button", { name: /next step/i }));

    // Step 3: Click Back
    const backBtn = await screen.findByRole("button", { name: /back/i });
    fireEvent.click(backBtn);

    // Verify we are back in Step 2
    expect(await screen.findByText(/Review Repositories/i)).toBeInTheDocument();
  });
});
