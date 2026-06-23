import type { Metadata, Viewport } from "next";
import { Outfit, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import Script from "next/script";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

import { AuthProvider } from "@/components/providers/AuthProvider";
import { GlobalLoaderHost } from "@/components/ui/global-loader-host";

/* ─── Fonts ─── */
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

/* ─── Metadata ─── */
export const metadata: Metadata = {
  title: {
    default: "Audoclyphia — AI-Powered Documentation",
    template: "%s | Audoclyphia",
  },
  description:
    "Audoclyphia automates cross-repository documentation. Connect your GitHub repos, let our multi-agent AI generate READMEs, API docs, UML diagrams, changelogs, and inline comments — all in one place.",
  keywords: [
    "documentation",
    "AI",
    "GitHub",
    "developer tools",
    "README",
    "API docs",
    "knowledge graph",
    "automation",
  ],
  authors: [{ name: "Audoclyphia" }],
  creator: "Audoclyphia",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://audoclyphia.com",
    title: "Audoclyphia — AI-Powered Documentation",
    description:
      "Automate cross-repository documentation with AI. READMEs, API docs, UML, changelogs — all generated automatically.",
    siteName: "Audoclyphia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Audoclyphia — AI-Powered Documentation",
    description:
      "Automate cross-repository documentation with AI. READMEs, API docs, UML, changelogs — all generated automatically.",
    creator: "@audoclyphia",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#1A1817",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var resolved = theme;
                  if (!theme || theme === 'system') {
                    resolved = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
                  }
                  document.documentElement.classList.add(resolved);
                  document.documentElement.style.colorScheme = resolved;
                } catch (e) {
                  document.documentElement.classList.add('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <QueryProvider>
            <AuthProvider>
              {children}
              <GlobalLoaderHost />
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    color: "var(--foreground)",
                  },
                }}
              />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
