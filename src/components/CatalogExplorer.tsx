"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Layers,
  Monitor,
  Search,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CATEGORIES, type Blueprint } from "@/lib/types";
import { CopyButton } from "./CopyButton";

interface CatalogExplorerProps {
  initialBlueprints: Blueprint[];
  categoryCounts: Record<string, number>;
}

export function CatalogExplorer({
  initialBlueprints,
  categoryCounts,
}: CatalogExplorerProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialBlueprints.filter((bp) => {
      if (selectedCategory !== "all" && bp.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        bp.title,
        bp.source_name,
        bp.summary,
        bp.category,
        ...bp.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [initialBlueprints, query, selectedCategory]);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
      {/* Control Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patterns, apps, or tags (e.g. pricing, diffs, booking, dark-mode)..."
              aria-label="Search UX blueprints"
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between gap-2 md:justify-end">
            <div
              className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-0.5"
              role="group"
              aria-label="Preview viewport"
            >
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium ${
                  viewport === "desktop"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>1440px</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-xs font-medium ${
                  viewport === "mobile"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>390px</span>
              </button>
            </div>

            <Link
              href="/ingest"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-cobalt)] px-3.5 text-xs font-medium text-[var(--ink-inverse)] hover:bg-[var(--accent-cobalt-hover)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ingest URL</span>
            </Link>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
              selectedCategory === "all"
                ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            All ({initialBlueprints.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.id] ?? 0;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  active
                    ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {cat.shortLabel}
                {count > 0 ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex items-center justify-between text-xs text-[var(--ink-muted)]">
        <span className="font-mono">
          Showing {filtered.length} of {initialBlueprints.length} executable blueprints
        </span>
        <span className="hidden font-mono sm:inline">
          Dual-viewport captures · 6-state matrix · OKLCH tokens
        </span>
      </div>

      {/* Blueprint Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--ink-primary)]">
            No matching blueprints in the catalog
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--ink-secondary)]">
            Clear your search filter or ingest any live competitor URL directly into Keyline.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              Reset filters
            </button>
            <Link
              href="/ingest"
              className="rounded-lg bg-[var(--accent-cobalt)] px-4 py-2 text-xs font-medium text-[var(--ink-inverse)]"
            >
              Ingest a live URL
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((bp) => {
            const imgSrc =
              viewport === "desktop"
                ? bp.desktop_screenshot_url
                : bp.mobile_screenshot_url || bp.desktop_screenshot_url;
            const catMeta = CATEGORIES.find((c) => c.id === bp.category);

            return (
              <article
                key={bp.id}
                className="card-lift group flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              >
                {/* Screenshot Mat */}
                <Link
                  href={`/blueprint/${bp.id}`}
                  className="drafting-grid relative flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3"
                >
                  {viewport === "desktop" ? (
                    <div className="h-full w-full overflow-hidden rounded-md border border-[var(--border-strong)] bg-[oklch(0.16_0.01_255)] shadow-xs">
                      <img
                        src={imgSrc}
                        alt={`${bp.source_name} desktop capture`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="h-full aspect-[9/19] overflow-hidden rounded-[18px] border-2 border-[var(--ink-primary)] bg-[oklch(0.16_0.01_255)] shadow-sm">
                      <img
                        src={imgSrc}
                        alt={`${bp.source_name} 390px mobile capture`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded border border-[var(--border-hairline)] bg-[oklch(0.992_0.003_85/0.94)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-primary)] backdrop-blur-xs">
                    {bp.source_name}
                  </span>

                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[oklch(0.992_0.003_85/0.94)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-secondary)] backdrop-blur-xs">
                    <Layers className="h-3 w-3 text-[var(--accent-cobalt)]" />
                    {bp.states.length}/6 states
                  </span>
                </Link>

                {/* Metadata & Actions */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-[var(--accent-cobalt)]">
                      {catMeta?.shortLabel ?? bp.category}
                    </span>
                    <div className="flex items-center gap-1" title="OKLCH Palette">
                      {(bp.design_tokens?.palette_oklch ?? []).slice(0, 4).map((swatch) => (
                        <span
                          key={swatch.role}
                          className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                          style={{ backgroundColor: swatch.value }}
                        />
                      ))}
                    </div>
                  </div>

                  <Link href={`/blueprint/${bp.id}`} className="mt-2 block">
                    <h2 className="text-base font-semibold leading-snug text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)]">
                      {bp.title}
                    </h2>
                  </Link>

                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {bp.summary}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                    <CopyButton
                      text={bp.design_md}
                      label="DESIGN.md"
                      copiedLabel="Copied MD"
                    />
                    <Link
                      href={`/blueprint/${bp.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]"
                    >
                      <span>Inspect</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
