import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { DashboardSidebar } from "./DashboardSidebar";
import { useUIStore } from "@/stores";

// Mock Next.js hooks
vi.mock("next/navigation", () => ({
  usePathname: () => "/projects/proj-1",
}));

// Mock ResizeObserver for Radix UI Tooltips
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe("DashboardSidebar", () => {
  beforeEach(() => {
    useUIStore.setState({ sidebarOpen: true, mobileSidebarOpen: false });
    vi.clearAllMocks();
  });

  const renderSidebar = () => {
    return render(<DashboardSidebar />);
  };

  it("should render the logo and project list when expanded", () => {
    renderSidebar();
    
    // Logo (AnimatedLogo isn't text, but the link has an aria-label)
    expect(screen.getByLabelText("Audoclyphia home")).toBeInTheDocument();

    // Stub projects should be rendered
    expect(screen.getByText("acme-monorepo")).toBeInTheDocument();
    expect(screen.getByText("frontend-app")).toBeInTheDocument();
  });

  it("should render sub-navigation for the active project", () => {
    renderSidebar();
    
    // Since usePathname is mocked to "/projects/proj-1", "acme-monorepo" is active
    // Sub-nav should be visible
    expect(screen.getByText("Repositories")).toBeInTheDocument();
    expect(screen.getByText("Documents")).toBeInTheDocument();
    expect(screen.getByText("Members")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("should toggle sidebar state when collapse button is clicked", () => {
    renderSidebar();
    
    const collapseBtn = screen.getByLabelText("Collapse sidebar");
    fireEvent.click(collapseBtn);
    
    expect(useUIStore.getState().sidebarOpen).toBe(false);
  });

  it("should close mobile sidebar when a navigation link is clicked", () => {
    // Open mobile sidebar first
    useUIStore.setState({ mobileSidebarOpen: true });
    renderSidebar();
    
    const newProjectBtn = screen.getByText("New project");
    fireEvent.click(newProjectBtn);
    
    // mobileSidebarOpen should be set back to false
    expect(useUIStore.getState().mobileSidebarOpen).toBe(false);
  });
});
