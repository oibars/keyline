"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Plus, Search, X } from "lucide-react";
import { STATE_META, type Blueprint, type UiStateKey } from "@/lib/types";
import { BlueprintPreviewCanvas, extractPaletteColors } from "./BlueprintPreviewCanvas";
import { CopyButton } from "./CopyButton";

interface CompareWorkbenchProps {
  initialBlueprints: Blueprint[];
}

const COMPARE_STATES: UiStateKey[] = ["empty", "loading", "error", "dialog", "mobile_overflow"];

export function CompareWorkbench({ initialBlueprints }: CompareWorkbenchProps) {
  const [selected, setSelected] = useState<Blueprint[]>(initialBlueprints);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [candidates, setCandidates] = useState<Blueprint[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!pickerOpen) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/blueprints?q=${encodeURIComponent(query.trim())}&limit=10`,
          { signal: ctrl.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setCandidates(data.blueprints ?? []);
        }
      } catch {
        // aborted
      } finally {
        setSearching(false);
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [pickerOpen, query]);

  function addBlueprint(bp: Blueprint) {
    if (selected.some((x) => x.id === bp.id)) return;
    setSelected((prev) => [...prev.slice(0, 2), bp]);
    setPickerOpen(false);
    setQuery("");
  }

  function removeBlueprint(id: string) {
    setSelected((prev) => prev.filter((x) => x.id !== id));
  }

  const mcpCompareSnippet = JSON.stringify(
    { tool: "compare_blueprints", arguments: { ids: selected.map((b) => b.id) } },
    null,
    2
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
            Decision Workbench
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Side-by-Side Blueprint Compare
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Compare 2–3 shipped patterns across OKLCH palettes, typography, UX tradeoffs,
            and non-happy-path state rules before locking your UI direction.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selected.length >= 2 && (
            <CopyButton text={mcpCompareSnippet} label="Copy MCP Diff Call" />
          )}
          {selected.length < 3 && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-cobalt)] px-3.5 py-2 text-xs font-medium text-white hover:bg-[var(--accent-cobalt-hover)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Blueprint ({selected.length}/3)</span>
            </button>
          )}
        </div>
      </div>

      {/* Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-xs"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
              {searching ? (
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-cobalt)]" />
              ) : (
                <Search className="h-4 w-4 text-[var(--ink-muted)]" />
              )}
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 1,800+ blueprints to compare..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button type="button" onClick={() => setPickerOpen(false)}>
                <X className="h-4 w-4 text-[var(--ink-muted)]" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {candidates.map((bp) => (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => addBlueprint(bp)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-[var(--bg-inset)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--ink-primary)]">
                      {bp.title}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                      {bp.source_name} · {bp.category} · {bp.theme_mode}
                    </p>
                  </div>
                  <Plus className="h-4 w-4 shrink-0 text-[var(--accent-cobalt)]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Columns */}
      <div
        className={`mt-6 grid gap-5 ${
          selected.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
        }`}
      >
        {selected.map((bp) => {
          const useReal = bp.has_live_capture && Boolean(bp.desktop_screenshot_url);
          return (
            <div
              key={bp.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[var(--border-hairline)] p-4">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent-cobalt)]">
                    {bp.source_name} · {bp.theme_mode}
                  </span>
                  <Link href={`/blueprint/${bp.id}`} className="mt-0.5 block">
                    <h2 className="text-base font-bold text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]">
                      {bp.title}
                    </h2>
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlueprint(bp.id)}
                  aria-label={`Remove ${bp.title}`}
                  className="rounded-md border border-[var(--border-hairline)] p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Visual Preview */}
              <div className="drafting-grid border-b border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3">
                <div className="aspect-[16/10] overflow-hidden rounded-md border border-[var(--border-strong)]">
                  {useReal ? (
                    <img
                      src={bp.desktop_screenshot_url}
                      alt={bp.title}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <BlueprintPreviewCanvas
                      sourceName={bp.source_name}
                      archetype={bp.layout_archetype}
                      themeMode={bp.theme_mode}
                      palette={extractPaletteColors(bp)}
                      compact
                    />
                  )}
                </div>
              </div>

              {/* OKLCH Swatches & Typography */}
              <div className="space-y-4 p-4 text-xs">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    OKLCH Palette
                  </p>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    {(bp.design_tokens.palette_oklch ?? []).slice(0, 4).map((sw) => (
                      <div
                        key={sw.role}
                        className="flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1.5"
                      >
                        <span
                          className="h-5 w-5 shrink-0 rounded border border-[var(--border-strong)]"
                          style={{ backgroundColor: sw.value }}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{sw.role}</p>
                          <p className="truncate font-mono text-[10px] text-[var(--ink-muted)]">
                            {sw.value}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                  <div>
                    <p className="font-mono text-[10px] text-[var(--ink-muted)]">Display Font</p>
                    <p className="mt-0.5 font-semibold">{bp.design_tokens.typography?.display}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] text-[var(--ink-muted)]">Density</p>
                    <p className="mt-0.5 font-mono font-semibold">{bp.dom_anatomy.density_score}</p>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                    When To Use
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--ink-secondary)]">
                    {bp.ux_tradeoffs.when_to_use?.[0]}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
                    Breaks When
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--ink-secondary)]">
                    {bp.ux_tradeoffs.breaks_when?.[0]}
                  </p>
                </div>

                {/* Edge-State Diff */}
                <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Edge-State Behavior
                  </p>
                  {COMPARE_STATES.map((stKey) => {
                    const spec = bp.states.find((s) => s.state === stKey);
                    if (!spec) return null;
                    return (
                      <div
                        key={stKey}
                        className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5"
                      >
                        <p className="font-mono text-[10px] font-semibold text-[var(--accent-cobalt)]">
                          {STATE_META[stKey].shortLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                          {spec.behavior}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <Link
                  href={`/blueprint/${bp.id}`}
                  className="inline-flex items-center gap-1 pt-1 font-mono text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]"
                >
                  <span>Open Full Inspector</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
