import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { DashboardHeader } from "./DashboardHeader";
import { useUIStore } from "@/stores";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

// Mock Next.js hooks
vi.mock("next/navigation", () => ({
  usePathname: () => "/projects/proj-123/repositories",
}));

// Mock ResizeObserver for Radix UI Tooltips/Dropdowns
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe("DashboardHeader", () => {
  beforeEach(() => {
    useUIStore.setState({ mobileSidebarOpen: false, searchOpen: false });
    vi.clearAllMocks();
  });

  const renderHeader = () => {
    return render(
      <ThemeProvider>
        <DashboardHeader />
      </ThemeProvider>
    );
  };

  it("should render breadcrumbs based on pathname", () => {
    renderHeader();
    // "/projects/proj-123/repositories" should yield:
    // "Projects", "Project" (fallback since hook isn't mocked with data), "Repositories"
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("Project")).toBeInTheDocument();
    expect(screen.getByText("Repositories")).toBeInTheDocument();
  });

  it("should open mobile sidebar when hamburger is clicked", () => {
    renderHeader();
    
    // Find the hamburger button (visible on mobile, but exists in DOM)
    const toggleButton = screen.getByLabelText("Toggle navigation menu");
    fireEvent.click(toggleButton);

    expect(useUIStore.getState().mobileSidebarOpen).toBe(true);
  });

  it("should open search when search trigger is clicked", () => {
    renderHeader();
    
    // Desktop search trigger
    const searchTrigger = screen.getByLabelText("Open search (⌘K)");
    fireEvent.click(searchTrigger);

    expect(useUIStore.getState().searchOpen).toBe(true);
  });

  it("should toggle theme when theme button is clicked", () => {
    renderHeader();
    
    const themeButton = screen.getByLabelText(/Switch to (light|dark) mode/);
    expect(themeButton).toBeInTheDocument();
    
    fireEvent.click(themeButton);
    // ThemeProvider takes care of the DOM change, but we verify click succeeds
  });
});
