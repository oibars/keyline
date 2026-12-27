"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bookmark,
  Camera,
  Check,
  GitCompare,
  Layers,
  Loader2,
  Monitor,
  Search,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { CATEGORIES, type Blueprint, type CollectionRecord } from "@/lib/types";
import { BlueprintPreviewCanvas, extractPaletteColors } from "./BlueprintPreviewCanvas";
import { CopyButton } from "./CopyButton";

interface CatalogExplorerProps {
  initialBlueprints: Blueprint[];
  initialTotal: number;
  liveCaptureCount: number;
  categoryCounts: Record<string, number>;
  industries: string[];
  collections: CollectionRecord[];
}

const PAGE_SIZE = 24;

export function CatalogExplorer({
  initialBlueprints,
  initialTotal,
  liveCaptureCount,
  categoryCounts,
  industries,
  collections,
}: CatalogExplorerProps) {
  const router = useRouter();
  const [blueprints, setBlueprints] = useState<Blueprint[]>(initialBlueprints);
  const [total, setTotal] = useState<number>(initialTotal);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [theme, setTheme] = useState("all");
  const [industry, setIndustry] = useState("all");
  const [density, setDensity] = useState("all");
  const [captureType, setCaptureType] = useState<"all" | "live" | "blueprint">("all");
  const [sort, setSort] = useState<"featured" | "quality" | "newest" | "alpha">("featured");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    const s = new Set<string>();
    for (const c of collections) {
      for (const id of c.blueprint_ids) s.add(id);
    }
    return s;
  });

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          q: query.trim(),
          category,
          theme,
          industry,
          density,
          captureType,
          sort,
          limit: String(PAGE_SIZE),
          offset: "0",
        });
        const res = await fetch(`/api/blueprints?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setBlueprints(data.blueprints ?? []);
          setTotal(Number(data.total ?? 0));
        }
      } catch {
        // aborted
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, category, theme, industry, density, captureType, sort]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const params = new URLSearchParams({
        q: query.trim(),
        category,
        theme,
        industry,
        density,
        captureType,
        sort,
        limit: String(PAGE_SIZE),
        offset: String(blueprints.length),
      });
      const res = await fetch(`/api/blueprints?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const next: Blueprint[] = data.blueprints ?? [];
        setBlueprints((prev) => {
          const seen = new Set(prev.map((b) => b.id));
          return [...prev, ...next.filter((b) => !seen.has(b.id))];
        });
        setTotal(Number(data.total ?? total));
      }
    } finally {
      setLoadingMore(false);
    }
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  async function quickSave(blueprintId: string) {
    const targetCol = collections[0]?.id || "ai-agent-patterns";
    const already = savedIds.has(blueprintId);
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (already) next.delete(blueprintId);
      else next.add(blueprintId);
      return next;
    });
    await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: already ? "remove" : "add",
        collectionId: targetCol,
        blueprintId,
      }),
    }).catch(() => {});
  }

  const hasActiveFilters =
    query.trim() !== "" ||
    category !== "all" ||
    theme !== "all" ||
    industry !== "all" ||
    density !== "all" ||
    captureType !== "all";

  function resetAll() {
    setQuery("");
    setCategory("all");
    setTheme("all");
    setIndustry("all");
    setDensity("all");
    setCaptureType("all");
    setSort("featured");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      {/* Control & Multi-Facet Bar */}
      <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            {loading ? (
              <Loader2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[var(--accent-cobalt)]" />
            ) : (
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            )}
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${initialTotal.toLocaleString()} patterns, products, industries (e.g. "citation drawer", "Mercury", "proration")...`}
              aria-label="Search UX blueprints"
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 md:justify-end">
            <div
              className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-0.5"
              role="group"
              aria-label="Preview viewport"
            >
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-xs font-medium ${
                  viewport === "desktop"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>1440px</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-xs font-medium ${
                  viewport === "mobile"
                    ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>390px</span>
              </button>
            </div>

            <Link
              href="/ingest"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-cobalt)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-cobalt-hover)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Ingest URL</span>
            </Link>
          </div>
        </div>

        {/* Category Strip */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
              category === "all"
                ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            All ({initialTotal.toLocaleString()})
          </button>
          {CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.id] ?? 0;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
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

        {/* Secondary Facet Row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5 font-mono">
            {(
              [
                { id: "all", label: "All Sources" },
                { id: "live", label: `Live Captures (${liveCaptureCount})` },
                { id: "blueprint", label: "App Blueprints" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCaptureType(opt.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                  captureType === opt.id
                    ? "bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
          >
            <option value="all">Theme: Any</option>
            <option value="dark">Dark Surfaces</option>
            <option value="light">Light Surfaces</option>
          </select>

          <select
            aria-label="Filter by industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
          >
            <option value="all">Industry: All ({industries.length})</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by density"
            value={density}
            onChange={(e) => setDensity(e.target.value)}
            className="h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
          >
            <option value="all">Density: Any</option>
            <option value="compact">Compact</option>
            <option value="balanced">Balanced</option>
            <option value="spacious">Spacious</option>
          </select>

          <select
            aria-label="Sort blueprints"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none sm:ml-auto"
          >
            <option value="featured">Sort: Live Captures First</option>
            <option value="quality">Sort: Craft Score</option>
            <option value="newest">Sort: Newest</option>
            <option value="alpha">Sort: A → Z</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-strong)] px-2.5 font-mono text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
            >
              <X className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Ribbon */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
        <span className="font-mono">
          Showing {blueprints.length.toLocaleString()} of {total.toLocaleString()} matched blueprints
          {total !== initialTotal ? ` (${initialTotal.toLocaleString()} total in catalog)` : ""}
        </span>
        <span className="hidden font-mono sm:inline">
          Postgres FTS · Dual-viewport · Click Compare on 2–3 cards to diff side-by-side
        </span>
      </div>

      {/* Grid */}
      {blueprints.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--ink-primary)]">
            No blueprints matched those filters
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--ink-secondary)]">
            Clear a facet filter above or capture any live competitor URL straight into Neon.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={resetAll}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)]"
            >
              Reset all filters
            </button>
            <Link
              href="/ingest"
              className="rounded-lg bg-[var(--accent-cobalt)] px-4 py-2 text-xs font-medium text-white"
            >
              Ingest live URL
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {blueprints.map((bp) => {
              const imgSrc =
                viewport === "desktop"
                  ? bp.desktop_screenshot_url
                  : bp.mobile_screenshot_url || bp.desktop_screenshot_url;
              const useRealImg = bp.has_live_capture && Boolean(imgSrc);
              const catMeta = CATEGORIES.find((c) => c.id === bp.category);
              const inCompare = compareIds.includes(bp.id);
              const isSaved = savedIds.has(bp.id);

              return (
                <article
                  key={bp.id}
                  className={`card-lift group flex flex-col overflow-hidden rounded-xl border bg-[var(--bg-surface)] ${
                    inCompare
                      ? "border-[var(--accent-cobalt)] ring-1 ring-[var(--accent-cobalt)]"
                      : "border-[var(--border-hairline)]"
                  }`}
                >
                  <Link
                    href={`/blueprint/${bp.id}`}
                    className="drafting-grid relative flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3"
                  >
                    {viewport === "desktop" ? (
                      <div className="h-full w-full overflow-hidden rounded-md border border-[var(--border-strong)] shadow-xs">
                        {useRealImg ? (
                          <img
                            src={imgSrc}
                            alt={`${bp.source_name} desktop capture`}
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <BlueprintPreviewCanvas
                            sourceName={bp.source_name}
                            archetype={bp.layout_archetype}
                            themeMode={bp.theme_mode}
                            palette={extractPaletteColors(bp)}
                            slots={(bp.dom_anatomy.regions ?? []).map((r) => r.slot)}
                            viewport="desktop"
                            compact
                          />
                        )}
                      </div>
                    ) : (
                      <div className="aspect-[9/19] h-full overflow-hidden rounded-[18px] border-2 border-[var(--ink-primary)] shadow-sm">
                        {useRealImg ? (
                          <img
                            src={imgSrc}
                            alt={`${bp.source_name} 390px mobile capture`}
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <BlueprintPreviewCanvas
                            sourceName={bp.source_name}
                            archetype={bp.layout_archetype}
                            themeMode={bp.theme_mode}
                            palette={extractPaletteColors(bp)}
                            slots={(bp.dom_anatomy.regions ?? []).map((r) => r.slot)}
                            viewport="mobile"
                            compact
                          />
                        )}
                      </div>
                    )}

                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-primary)] backdrop-blur-xs">
                      {bp.has_live_capture && (
                        <Camera className="h-2.5 w-2.5 text-[var(--accent-emerald)]" />
                      )}
                      {bp.source_name}
                    </span>

                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--ink-secondary)] backdrop-blur-xs">
                      <Layers className="h-3 w-3 text-[var(--accent-cobalt)]" />
                      {bp.states.length}/6 states
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        <span className="font-medium text-[var(--accent-cobalt)]">
                          {catMeta?.shortLabel ?? bp.category}
                        </span>
                        <span className="text-[var(--ink-muted)]">·</span>
                        <span className="text-[var(--ink-muted)]">{bp.theme_mode}</span>
                      </div>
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

                    <div className="mt-4 flex items-center justify-between gap-1.5 border-t border-[var(--border-hairline)] pt-3">
                      <div className="flex items-center gap-1.5">
                        <CopyButton
                          text={bp.design_md}
                          label="MD"
                          copiedLabel="Copied"
                        />
                        <button
                          type="button"
                          onClick={() => toggleCompare(bp.id)}
                          title="Add to side-by-side compare"
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 font-mono text-[11px] font-medium ${
                            inCompare
                              ? "border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {inCompare ? <Check className="h-3 w-3" /> : <GitCompare className="h-3 w-3" />}
                          <span>Diff</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => quickSave(bp.id)}
                          aria-label={isSaved ? "Saved in collection" : "Save to collection"}
                          title={isSaved ? "Saved in collection" : "Save to collection"}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border ${
                            isSaved
                              ? "border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
                        </button>
                      </div>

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

          {blueprints.length < total && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-2.5 font-mono text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-inset)] disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Loading next {PAGE_SIZE}...</span>
                  </>
                ) : (
                  <span>
                    Load More Blueprints ({(total - blueprints.length).toLocaleString()} remaining)
                  </span>
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* Floating Compare Dock */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--ink-primary)] px-4 py-2 text-[var(--ink-inverse)] shadow-xl">
          <span className="font-mono text-xs font-semibold">
            {compareIds.length}/3 selected to compare
          </span>
          <button
            type="button"
            disabled={compareIds.length < 2}
            onClick={() => router.push(`/compare?ids=${compareIds.join(",")}`)}
            className="rounded-full bg-[var(--accent-cobalt)] px-3.5 py-1 font-mono text-xs font-semibold text-white disabled:opacity-45"
          >
            Compare Side-by-Side →
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Clear compare selection"
            className="opacity-75 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
