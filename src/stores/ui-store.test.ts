import { describe, it, expect, beforeEach } from "vitest";
import { useUIStore } from "./ui-store";

describe("UI Store", () => {
  beforeEach(() => {
    // Reset store state before each test
    useUIStore.setState({
      sidebarOpen: true,
      mobileSidebarOpen: false,
      searchOpen: false,
      activeModal: null,
      activeModalData: null,
    });
  });

  it("should have correct initial state", () => {
    const state = useUIStore.getState();
    expect(state.sidebarOpen).toBe(true);
    expect(state.mobileSidebarOpen).toBe(false);
    expect(state.searchOpen).toBe(false);
    expect(state.activeModal).toBeNull();
  });

  it("should toggle sidebar", () => {
    const { toggleSidebar } = useUIStore.getState();
    
    toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(false);
    
    toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(true);
  });

  it("should set sidebar open state explicitly", () => {
    const { setSidebarOpen } = useUIStore.getState();
    
    setSidebarOpen(false);
    expect(useUIStore.getState().sidebarOpen).toBe(false);
  });

  it("should open and close search palette", () => {
    const { openSearch, closeSearch } = useUIStore.getState();
    
    openSearch();
    expect(useUIStore.getState().searchOpen).toBe(true);
    
    closeSearch();
    expect(useUIStore.getState().searchOpen).toBe(false);
  });

  it("should open and close modals with data", () => {
    const { openModal, closeModal } = useUIStore.getState();
    const testData = { id: 123 };
    
    openModal("test-modal", testData);
    expect(useUIStore.getState().activeModal).toBe("test-modal");
    expect(useUIStore.getState().activeModalData).toBe(testData);
    
    closeModal();
    expect(useUIStore.getState().activeModal).toBeNull();
    expect(useUIStore.getState().activeModalData).toBeNull();
  });
});
