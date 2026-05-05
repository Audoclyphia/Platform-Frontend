import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import AuthLayout from "./layout";

vi.mock("next/link", () => ({
  default: ({ children, href, "aria-label": ariaLabel, className }: any) => (
    <a href={href} aria-label={ariaLabel} className={className}>
      {children}
    </a>
  ),
}));

vi.mock("@/components/brand/AnimatedLogo", () => ({
  AnimatedLogo: () => <div data-testid="animated-logo" />,
}));

vi.mock("@/components/effects/AuroraBackground", () => ({
  AuroraBackground: ({ children, className }: any) => (
    <div data-testid="aurora-bg" className={className}>
      {children}
    </div>
  ),
}));

describe("AuthLayout", () => {
  it("should render Aurora background, logo, and children", () => {
    render(
      <AuthLayout>
        <div data-testid="auth-child">Child Content</div>
      </AuthLayout>
    );

    expect(screen.getByTestId("aurora-bg")).toBeInTheDocument();
    
    // Logo link back to home
    const homeLink = screen.getByLabelText("Back to home");
    expect(homeLink).toBeInTheDocument();
    expect(homeLink.getAttribute("href")).toBe("/");
    expect(screen.getByTestId("animated-logo")).toBeInTheDocument();

    // Children content
    expect(screen.getByTestId("auth-child")).toBeInTheDocument();
    expect(screen.getByText("Child Content")).toBeInTheDocument();

    // Legal links
    const termsLink = screen.getByText("Terms");
    expect(termsLink).toBeInTheDocument();
    expect(termsLink.getAttribute("href")).toBe("/terms");

    const privacyLink = screen.getByText("Privacy Policy");
    expect(privacyLink).toBeInTheDocument();
    expect(privacyLink.getAttribute("href")).toBe("/privacy");
  });
});
