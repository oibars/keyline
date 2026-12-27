"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Moon, Search, Sun, Terminal, X } from "lucide-react";
import { CommandPalette } from "./CommandPalette";

const NAV_ITEMS = [
  { href: "/", label: "Catalog" },
  { href: "/flows", label: "Flows" },
  { href: "/states", label: "States" },
  { href: "/compare", label: "Compare" },
  { href: "/collections", label: "Collections" },
  { href: "/critique", label: "Critique" },
  { href: "/mcp", label: "MCP" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("keyline-theme");
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      queueMicrotask(() => setDark(true));
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("keyline-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("keyline-theme", "light");
    }
  }

  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-[var(--border-hairline)] backdrop-blur-md"
        style={{ backgroundColor: "var(--bg-header)" }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 text-[var(--ink-primary)]"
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
                  stroke="var(--accent-cobalt)"
                  strokeWidth="1.5"
                />
                <circle cx="5.5" cy="5.5" r="1.5" fill="var(--accent-cobalt)" />
              </svg>
            </span>
            <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight">
              KEYLINE
            </span>
            <span className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--ink-secondary)] xl:inline-block">
              ux.ibars.com
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/blueprint")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-opacity xl:px-3 xl:text-sm ${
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

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command search"
              className="inline-flex h-8 items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-mono text-xs text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-1 text-[10px] sm:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to Light Drafting Paper" : "Switch to Dark Loupe"}
              title={dark ? "Light Drafting Paper" : "Dark Loupe"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <Link
              href="/mcp"
              className="hidden h-8 items-center gap-1.5 rounded-md border border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] px-2.5 font-mono text-xs font-medium text-[var(--accent-cobalt)] hover:opacity-90 sm:inline-flex"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>10 MCP Tools</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] lg:hidden"
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 lg:hidden">
            <nav className="grid grid-cols-2 gap-1.5" aria-label="Mobile navigation">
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
                    className={`rounded-md px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/ingest"
                onClick={() => setMobileOpen(false)}
                className="rounded-md border border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] px-3 py-2 text-sm font-medium text-[var(--accent-cobalt)]"
              >
                + Live Ingest
              </Link>
            </nav>
          </div>
        )}
      </header>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
