import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { DashboardShell } from "./DashboardShell";
import { useUIStore } from "@/stores";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

// Mock child components to isolate Shell testing
vi.mock("./DashboardSidebar", () => ({
  DashboardSidebar: () => <div data-testid="mock-sidebar" />,
}));
vi.mock("./DashboardHeader", () => ({
  DashboardHeader: () => <div data-testid="mock-header" />,
}));

describe("DashboardShell", () => {
  beforeEach(() => {
    useUIStore.setState({ mobileSidebarOpen: false });
    vi.clearAllMocks();
  });

  const renderShell = () => {
    return render(
      <ThemeProvider>
        <DashboardShell>
          <div data-testid="shell-children">Test Content</div>
        </DashboardShell>
      </ThemeProvider>
    );
  };

  it("should render children, sidebar, and header", () => {
    renderShell();
    expect(screen.getByTestId("mock-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("mock-header")).toBeInTheDocument();
    expect(screen.getByTestId("shell-children")).toBeInTheDocument();
    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("should render mobile overlay when mobile sidebar is open", () => {
    useUIStore.setState({ mobileSidebarOpen: true });
    renderShell();
    
    // The overlay has an onClick handler to close the sidebar.
    // It's rendered conditionally.
    const overlay = document.querySelector(".bg-black\\/60");
    expect(overlay).toBeInTheDocument();
  });

  it("should close mobile sidebar when overlay is clicked", () => {
    useUIStore.setState({ mobileSidebarOpen: true });
    renderShell();
    
    const overlay = document.querySelector(".bg-black\\/60");
    expect(overlay).toBeInTheDocument();
    
    fireEvent.click(overlay as Element);
    expect(useUIStore.getState().mobileSidebarOpen).toBe(false);
  });
});
