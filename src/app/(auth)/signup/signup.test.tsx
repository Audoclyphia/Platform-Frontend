import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import SignupPage from "./page";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import React from "react";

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

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe("SignupPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderPage = () => {
    return render(
      <ThemeProvider>
        <SignupPage />
      </ThemeProvider>
    );
  };

  it("should render the signup form correctly", () => {
    renderPage();
    
    expect(screen.getByText(/Create your/)).toBeInTheDocument();
    
    expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirm password/i)).toBeInTheDocument();
    
    expect(screen.getByRole("button", { name: /Sign up with Google/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Create account/i })).toBeInTheDocument();
  });

  it("should show validation errors on empty submit", async () => {
    renderPage();
    
    const submitBtn = screen.getByRole("button", { name: /Create account/i });
    const form = submitBtn.closest("form");
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(screen.getByText("Name must be at least 2 characters")).toBeInTheDocument();
      expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
      expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
    });
  });

  it("should validate password complexity and confirm password match", async () => {
    renderPage();
    
    const nameInput = screen.getByLabelText(/Full name/i);
    const emailInput = screen.getByLabelText(/Email address/i);
    const passwordInput = screen.getByLabelText(/^Password$/);
    const confirmInput = screen.getByLabelText(/Confirm password/i);
    const submitBtn = screen.getByRole("button", { name: /Create account/i });

    fireEvent.change(nameInput, { target: { value: "Test User" } });
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    
    // Test weak password
    fireEvent.change(passwordInput, { target: { value: "weak" } });
    fireEvent.change(confirmInput, { target: { value: "weak" } });
    
    const form = submitBtn.closest("form");
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
    });

    // Test mismatched passwords
    fireEvent.change(passwordInput, { target: { value: "StrongPass1" } });
    fireEvent.change(confirmInput, { target: { value: "StrongPass2" } });
    
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(screen.getByText("Passwords don't match")).toBeInTheDocument();
    });
  });

  it("should show root error message on conflict (mocked)", async () => {
    renderPage();
    
    const nameInput = screen.getByLabelText(/Full name/i);
    const emailInput = screen.getByLabelText(/Email address/i);
    const passwordInput = screen.getByLabelText(/^Password$/);
    const confirmInput = screen.getByLabelText(/Confirm password/i);
    const submitBtn = screen.getByRole("button", { name: /Create account/i });

    fireEvent.change(nameInput, { target: { value: "Test User" } });
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "StrongPass1" } });
    fireEvent.change(confirmInput, { target: { value: "StrongPass1" } });
    
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ detail: "An account with this email already exists." }),
    });

    const form = submitBtn.closest("form");
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(screen.getByText("An account with this email already exists.")).toBeInTheDocument();
    });
  });

  it("should toggle password visibility", () => {
    renderPage();
    
    const passwordInput = screen.getByLabelText(/^Password$/) as HTMLInputElement;
    const toggleBtns = screen.getAllByLabelText("Show password");

    expect(passwordInput.type).toBe("password");
    
    fireEvent.click(toggleBtns[0]); // First toggle is for main password
    expect(passwordInput.type).toBe("text");
    
    const hideBtn = screen.getByLabelText("Hide password");
    fireEvent.click(hideBtn);
    expect(passwordInput.type).toBe("password");
  });
});
