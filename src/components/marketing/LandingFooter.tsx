import Link from "next/link";
import { AnimatedLogo } from "@/components/brand/AnimatedLogo";
import { Github, Twitter, Linkedin } from "@/components/ui/social-icons";

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Pricing", href: "#pricing" },
    { label: "Changelog", href: "/changelog" },
  ],
  Developers: [
    { label: "Documentation", href: "/docs" },
    { label: "API Reference", href: "/docs/api" },
    { label: "GitHub", href: "https://github.com", external: true },
    { label: "Status", href: "/status" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

export function LandingFooter() {
  return (
    <footer
      className="border-t border-[var(--border)] pt-16 pb-10 px-6"
      aria-label="Footer"
    >
      <div className="mx-auto max-w-7xl">
        {/* Top — logo + links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <AnimatedLogo size="sm" className="mb-4" />
            <p className="font-sans text-sm text-muted-foreground leading-relaxed max-w-[200px]">
              AI-powered documentation for modern engineering teams.
            </p>
            {/* Social icons */}
            <div className="flex gap-3 mt-5">
              {[
                { icon: Github, href: "https://github.com", label: "GitHub" },
                { icon: Twitter, href: "https://x.com", label: "X (Twitter)" },
                { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
              ].map(({ icon: Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2 rounded-lg border border-[var(--border)] text-muted-foreground hover:text-[var(--teal)] hover:border-[var(--teal)]/30 transition-all duration-200"
                >
                  <Icon size={15} />
                </Link>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <h3 className="font-sans text-xs font-semibold text-foreground uppercase tracking-wider mb-4">
                {group}
              </h3>
              <ul className="flex flex-col gap-2.5" role="list">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={"external" in link && link.external ? "_blank" : undefined}
                      rel={"external" in link && link.external ? "noopener noreferrer" : undefined}
                      className="font-sans text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-sans text-xs text-muted-foreground">
            © {new Date().getFullYear()} Audoclyphia. All rights reserved.
          </p>
          <p className="font-mono text-xs text-muted-foreground/60">
            Built with{" "}
            <span className="text-[var(--teal)]">Next.js</span> ·{" "}
            <span className="text-[var(--ember)]">Tailwind</span> ·{" "}
            <span className="text-[var(--papyrus)]">shadcn/ui</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
