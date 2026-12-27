"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  GitCompare,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Terminal,
  Workflow,
  X,
} from "lucide-react";
import type { Blueprint } from "@/lib/types";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_ROUTES = [
  { href: "/flows", label: "Multi-Screen User Flows", hint: "25 end-to-end UX journeys", icon: Workflow },
  { href: "/states", label: "6-State Matrix Explorer", hint: "Empty, loading, error, dialog & 390px", icon: Layers },
  { href: "/compare", label: "Side-by-Side Compare", hint: "Benchmark 2–3 blueprints head-to-head", icon: GitCompare },
  { href: "/collections", label: "Collections & DESIGN_BUNDLE.md", hint: "Saved pattern boards", icon: Bookmark },
  { href: "/ingest", label: "Live URL Ingest", hint: "Extract any live site into Neon + MCP", icon: Sparkles },
  { href: "/critique", label: "Closed-Loop Visual Critique", hint: "Audit a URL or screenshot 0–100", icon: CheckCircle2 },
  { href: "/mcp", label: "10-Tool MCP Playground", hint: "Wire Gemini, Hermes, Cursor, Claude Code", icon: Terminal },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Blueprint[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [open]);

  function handleClose() {
    setQuery("");
    onClose();
  }

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuery("");
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/blueprints?q=${encodeURIComponent(query.trim())}&limit=8`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.blueprints ?? []);
        }
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  function go(href: string) {
    handleClose();
    router.push(href);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[10vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Keyline Command Palette"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-4 py-3">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-cobalt)]" />
          ) : (
            <Search className="h-4 w-4 text-[var(--ink-muted)]" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 1,800+ UX blueprints, products, or jump to tools..."
            className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[var(--border-hairline)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          <div>
            <p className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {query.trim() ? `Matching Blueprints (${results.length})` : "Featured Blueprints"}
            </p>
            {results.length === 0 && !loading ? (
              <p className="px-3 py-4 text-xs text-[var(--ink-secondary)]">
                No blueprints matched &quot;{query}&quot;. Try &quot;pricing&quot;, &quot;diff&quot;, &quot;booking&quot;, or &quot;checkout&quot;.
              </p>
            ) : (
              <div className="space-y-0.5">
                {results.map((bp) => (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => go(`/blueprint/${bp.id}`)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-[var(--bg-inset)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                        {bp.title}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                        {bp.source_name} · {bp.category} · {bp.theme_mode}
                        {bp.has_live_capture ? " · live capture" : ""}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-3 border-t border-[var(--border-hairline)] pt-2">
            <p className="px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Workbenches &amp; Navigation
            </p>
            <div className="grid gap-0.5 sm:grid-cols-2">
              {QUICK_ROUTES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => go(item.href)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left hover:bg-[var(--bg-inset)]"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[var(--accent-cobalt)]" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                        {item.label}
                      </p>
                      <p className="truncate text-[11px] text-[var(--ink-muted)]">
                        {item.hint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 font-mono text-[10px] text-[var(--ink-muted)]">
          <span>Full-text Postgres search · 1,800+ executable blueprints</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
          >
            <X className="h-3 w-3" /> Close
          </button>
        </div>
      </div>
    </div>
  );
}
