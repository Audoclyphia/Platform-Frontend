import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import LoginPage from "./page";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import React from "react";

// Mock next/link
vi.mock("next/link", () => ({
  default: ({ children, href, className }: any) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

vi.mock("next-auth/react", () => ({
  signIn: vi.fn(),
}));

// Mock Next.js routing (if used inside the page later)
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderPage = () => {
    return render(
      <ThemeProvider>
        <LoginPage />
      </ThemeProvider>
    );
  };

  it("should render the login form correctly", () => {
    renderPage();
    
    // Check main headings
    expect(screen.getByText(/Sign in to/)).toBeInTheDocument();
    
    // Check form fields
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/)).toBeInTheDocument();
    
    // Check buttons
    expect(screen.getByRole("button", { name: /Continue with Google/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue with GitHub/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign in/i })).toBeInTheDocument();
  });

  it("should show validation errors on empty submit", async () => {
    renderPage();
    
    const submitBtn = screen.getByRole("button", { name: /Sign in/i });
    const form = submitBtn.closest("form");
    if (form) {
      fireEvent.submit(form);
    }

    // React Hook Form validation is async
    await waitFor(() => {
      expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
      expect(screen.getByText("Password is required")).toBeInTheDocument();
    });
  });

  it("should toggle password visibility", () => {
    renderPage();
    
    const passwordInput = screen.getByLabelText(/^Password$/) as HTMLInputElement;
    const toggleBtn = screen.getByLabelText("Show password");

    expect(passwordInput.type).toBe("password");
    
    fireEvent.click(toggleBtn);
    expect(passwordInput.type).toBe("text");
    
    const hideBtn = screen.getByLabelText("Hide password");
    fireEvent.click(hideBtn);
    expect(passwordInput.type).toBe("password");
  });

  it("should show root error message on bad credentials (mocked)", async () => {
    renderPage();
    
    const emailInput = screen.getByLabelText(/Email address/i);
    const passwordInput = screen.getByLabelText(/^Password$/);
    const submitBtn = screen.getByRole("button", { name: /Sign in/i });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "wrongpassword" } });
    
    const { signIn } = await import("next-auth/react");
    (signIn as any).mockResolvedValueOnce({ error: "CredentialsSignin" });

    const form = submitBtn.closest("form");
    if (form) {
      fireEvent.submit(form);
    }

    // Wait for the stubbed Promise rejection in onSubmit to trigger root error
    await waitFor(() => {
      expect(screen.getByText("Invalid email or password")).toBeInTheDocument();
    });
  });
});
