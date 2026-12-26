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
  title: "Keyline — Executable UX Blueprints & Visual Critique MCP",
  description:
    "Agent-native UX/UI pattern library with real dual-viewport captures, 6-state matrices, OKLCH design tokens, DOM skeletons, and closed-loop visual critique over MCP.",
  metadataBase: new URL("https://ux.ibars.com"),
  openGraph: {
    title: "Keyline — Executable UX Blueprints for AI Coding Agents",
    description:
      "Real product blueprints with DOM anatomy, 6-state matrices, OKLCH tokens, on-demand URL capture, and closed-loop visual critique via MCP.",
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
    >
      <body className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="mt-20 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <span className="font-mono font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                Keyline
              </span>
              <span>Executable UX blueprints &amp; visual critique MCP</span>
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
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
