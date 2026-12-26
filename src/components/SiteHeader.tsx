"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Terminal, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Catalog" },
  { href: "/states", label: "State Matrix" },
  { href: "/ingest", label: "Live Ingest" },
  { href: "/critique", label: "Visual Critique" },
  { href: "/mcp", label: "MCP Setup" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[oklch(0.976_0.005_85/0.9)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--ink-primary)]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 5.5H14M5.5 2V14"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeOpacity="0.35"
              />
              <rect
                x="5.5"
                y="5.5"
                width="6"
                height="6"
                rx="1"
                stroke="oklch(0.46 0.19 258)"
                strokeWidth="1.5"
              />
              <circle cx="5.5" cy="5.5" r="1.5" fill="oklch(0.46 0.19 258)" />
            </svg>
          </span>
          <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight">
            KEYLINE
          </span>
          <span className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-secondary)] sm:inline-block">
            ux.ibars.com
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/" || pathname.startsWith("/blueprint")
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-opacity ${
                  active
                    ? "bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/mcp"
            className="hidden items-center gap-1.5 rounded-md border border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--accent-cobalt)] hover:opacity-90 sm:inline-flex"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Connect Agent</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] md:hidden"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/blueprint")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
