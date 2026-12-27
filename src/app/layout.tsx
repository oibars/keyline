import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["500", "600", "700"],
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Keyline — 1,800+ Executable UX Blueprints, Flows & Critique MCP",
  description:
    "Agent-native UX/UI pattern library with 1,800+ blueprints, dual-viewport captures, 25 user flows, 6-state matrices, OKLCH token exporters, live wireframe sandbox, and 10-tool MCP.",
  metadataBase: new URL("https://ux.ibars.com"),
  openGraph: {
    title: "Keyline — Executable UX Blueprints for AI Coding Agents",
    description:
      "1,800+ real UX blueprints with DOM anatomy, 6-state matrices, multi-screen user flows, live wireframe sandbox, and closed-loop visual critique over MCP.",
    url: "https://ux.ibars.com",
    siteName: "Keyline",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="mt-20 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                Keyline v2
              </span>
              <span>Executable UX blueprints, flows &amp; visual critique MCP</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono">
              <span>MCP: https://ux.ibars.com/api/mcp</span>
              <a
                href="https://github.com/oibars/keyline"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink-primary)]"
              >
                GitHub
              </a>
              <a
                href="https://github.com/users/oibars/projects/16"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink-primary)]"
              >
                Roadmap
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
