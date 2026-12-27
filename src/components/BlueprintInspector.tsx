"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Code2,
  Columns2,
  ExternalLink,
  FileText,
  GitCompare,
  Layers,
  Monitor,
  Palette,
  Play,
  Scale,
  Smartphone,
  Tablet,
} from "lucide-react";
import {
  CATEGORIES,
  STATE_META,
  type Blueprint,
  type CollectionRecord,
  type UiStateKey,
} from "@/lib/types";
import {
  exportShadcnCss,
  exportTailwindV4Css,
  exportW3cTokensJson,
} from "@/lib/token-export";
import { BlueprintPreviewCanvas, extractPaletteColors } from "./BlueprintPreviewCanvas";
import { CopyButton } from "./CopyButton";

type InspectorTab = "states" | "tokens" | "anatomy" | "tradeoffs" | "designmd";
type TokenFormat = "swatches" | "tailwind" | "shadcn" | "json";

interface BlueprintInspectorProps {
  blueprint: Blueprint;
  collections: CollectionRecord[];
}

export function BlueprintInspector({
  blueprint,
  collections,
}: BlueprintInspectorProps) {
  const [viewportMode, setViewportMode] = useState<
    "split" | "desktop" | "mobile" | "sandbox"
  >("split");
  const [sandboxWidth, setSandboxWidth] = useState<"100%" | "768px" | "390px">("100%");
  const [activeTab, setActiveTab] = useState<InspectorTab>("states");
  const [tokenFormat, setTokenFormat] = useState<TokenFormat>("swatches");
  const [activeState, setActiveState] = useState<UiStateKey>(
    blueprint.states[0]?.state ?? "default"
  );
  const [savedCol, setSavedCol] = useState<string | null>(
    collections.find((c) => c.blueprint_ids.includes(blueprint.id))?.id ?? null
  );
  const [colMenuOpen, setColMenuOpen] = useState(false);

  const catMeta = CATEGORIES.find((c) => c.id === blueprint.category);
  const currentStateSpec =
    blueprint.states.find((s) => s.state === activeState) ?? blueprint.states[0];
  const paletteColors = extractPaletteColors(blueprint);
  const hasRealImg = blueprint.has_live_capture && Boolean(blueprint.desktop_screenshot_url);

  const tailwindCss = useMemo(() => exportTailwindV4Css(blueprint), [blueprint]);
  const shadcnCss = useMemo(() => exportShadcnCss(blueprint), [blueprint]);
  const w3cJson = useMemo(() => exportW3cTokensJson(blueprint), [blueprint]);

  const sandboxSrcDoc = useMemo(() => {
    return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>body{margin:0;text-wrap:pretty;font-family:ui-sans-serif,system-ui,sans-serif;}</style>
</head>
<body>${blueprint.layout_skeleton}</body>
</html>`;
  }, [blueprint.layout_skeleton]);

  const mcpSnippet = JSON.stringify(
    { tool: "get_blueprint", arguments: { id: blueprint.id, include_exports: true } },
    null,
    2
  );

  async function saveToCollection(collectionId: string) {
    setSavedCol(collectionId);
    setColMenuOpen(false);
    await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add",
        collectionId,
        blueprintId: blueprint.id,
      }),
    }).catch(() => {});
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Catalog</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setColMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-xs font-medium ${
                savedCol
                  ? "border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${savedCol ? "fill-current" : ""}`} />
              <span>{savedCol ? "Saved" : "Save"}</span>
            </button>
            {colMenuOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-60 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-lg">
                <p className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Add to Collection
                </p>
                {collections.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => saveToCollection(c.id)}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
                  >
                    <span className="truncate">{c.name}</span>
                    {savedCol === c.id && (
                      <Check className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
                    )}
                  </button>
                ))}
                <Link
                  href="/collections"
                  className="mt-1 block border-t border-[var(--border-hairline)] px-2.5 pt-1.5 pb-1 font-mono text-[11px] text-[var(--accent-cobalt)] hover:underline"
                >
                  Manage collections →
                </Link>
              </div>
            )}
          </div>

          <Link
            href={`/compare?ids=${blueprint.id}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare</span>
          </Link>

          <CopyButton
            text={blueprint.design_md}
            label="DESIGN.md"
            copiedLabel="Copied MD"
          />

          <Link
            href={`/critique?ref=${blueprint.id}`}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-cobalt)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-cobalt-hover)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Audit My UI</span>
          </Link>
        </div>
      </div>

      {/* Title Block */}
      <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded bg-[var(--accent-cobalt-soft)] px-2 py-0.5 font-semibold text-[var(--accent-cobalt)]">
            {catMeta?.label ?? blueprint.category}
          </span>
          <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[var(--ink-secondary)]">
            {blueprint.industry}
          </span>
          <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[var(--ink-secondary)]">
            {blueprint.theme_mode} · {blueprint.dom_anatomy.density_score}
          </span>
          <span className="text-[var(--ink-muted)]">·</span>
          <a
            href={blueprint.source_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[var(--ink-secondary)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
          >
            <span>{blueprint.source_name} source</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          {blueprint.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">
          {blueprint.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {blueprint.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Viewport Reference & Live Wireframe Sandbox */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
          <span className="font-mono text-xs font-medium text-[var(--ink-secondary)]">
            {viewportMode === "sandbox"
              ? "Live Interactive Tailwind Wireframe Sandbox"
              : hasRealImg
              ? "Captured Dual-Viewport Reference"
              : "Architectural OKLCH Blueprint Plate"}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {viewportMode === "sandbox" && (
              <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
                {(
                  [
                    { w: "100%", label: "Desktop", icon: Monitor },
                    { w: "768px", label: "768px", icon: Tablet },
                    { w: "390px", label: "390px", icon: Smartphone },
                  ] as const
                ).map((sz) => {
                  const Icon = sz.icon;
                  return (
                    <button
                      key={sz.w}
                      type="button"
                      onClick={() => setSandboxWidth(sz.w)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-[11px] ${
                        sandboxWidth === sz.w
                          ? "bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      <Icon className="h-3 w-3" />
                      <span className="hidden sm:inline">{sz.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-0.5">
              {(
                [
                  { id: "split", label: "Split", icon: Columns2 },
                  { id: "desktop", label: "1440px", icon: Monitor },
                  { id: "mobile", label: "390px", icon: Smartphone },
                  { id: "sandbox", label: "Live Sandbox", icon: Play },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setViewportMode(m.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs font-medium ${
                      viewportMode === m.id
                        ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-secondary)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="drafting-grid bg-[var(--bg-inset)] p-4 sm:p-6">
          {viewportMode === "split" && (
            <div className="grid gap-5 lg:grid-cols-[2.35fr_1fr] lg:items-start">
              <div className="overflow-hidden rounded-lg border border-[var(--border-strong)] shadow-sm">
                <div className="flex items-center justify-between border-b border-white/10 bg-[oklch(0.18_0.012_255)] px-3 py-1.5 font-mono text-[10px] text-white/70">
                  <span>Desktop · 1440 × 900</span>
                  <span>{blueprint.source_name}</span>
                </div>
                {hasRealImg ? (
                  <img
                    src={blueprint.desktop_screenshot_url}
                    alt={`${blueprint.source_name} desktop capture`}
                    className="w-full object-cover object-top"
                  />
                ) : (
                  <div className="aspect-[16/10] w-full">
                    <BlueprintPreviewCanvas
                      sourceName={blueprint.source_name}
                      archetype={blueprint.layout_archetype}
                      themeMode={blueprint.theme_mode}
                      palette={paletteColors}
                      slots={(blueprint.dom_anatomy.regions ?? []).map((r) => r.slot)}
                      viewport="desktop"
                    />
                  </div>
                )}
              </div>

              <div className="mx-auto w-full max-w-[270px] overflow-hidden rounded-[22px] border-2 border-[var(--ink-primary)] shadow-md">
                <div className="flex items-center justify-between border-b border-white/10 bg-[oklch(0.18_0.012_255)] px-3 py-1.5 font-mono text-[10px] text-white/70">
                  <span>Mobile · 390px</span>
                  <span>Phone</span>
                </div>
                {hasRealImg ? (
                  <img
                    src={blueprint.mobile_screenshot_url || blueprint.desktop_screenshot_url}
                    alt={`${blueprint.source_name} mobile capture`}
                    className="w-full object-cover object-top"
                  />
                ) : (
                  <div className="aspect-[9/16] w-full">
                    <BlueprintPreviewCanvas
                      sourceName={blueprint.source_name}
                      archetype={blueprint.layout_archetype}
                      themeMode={blueprint.theme_mode}
                      palette={paletteColors}
                      slots={(blueprint.dom_anatomy.regions ?? []).map((r) => r.slot)}
                      viewport="mobile"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {viewportMode === "desktop" && (
            <div className="overflow-hidden rounded-lg border border-[var(--border-strong)] shadow-sm">
              {hasRealImg ? (
                <img
                  src={blueprint.desktop_screenshot_url}
                  alt={`${blueprint.source_name} desktop capture`}
                  className="w-full object-cover object-top"
                />
              ) : (
                <div className="aspect-[16/9] w-full">
                  <BlueprintPreviewCanvas
                    sourceName={blueprint.source_name}
                    archetype={blueprint.layout_archetype}
                    themeMode={blueprint.theme_mode}
                    palette={paletteColors}
                    slots={(blueprint.dom_anatomy.regions ?? []).map((r) => r.slot)}
                    viewport="desktop"
                  />
                </div>
              )}
            </div>
          )}

          {viewportMode === "mobile" && (
            <div className="mx-auto max-w-[340px] overflow-hidden rounded-[26px] border-2 border-[var(--ink-primary)] shadow-md">
              {hasRealImg ? (
                <img
                  src={blueprint.mobile_screenshot_url || blueprint.desktop_screenshot_url}
                  alt={`${blueprint.source_name} mobile capture`}
                  className="w-full object-cover object-top"
                />
              ) : (
                <div className="aspect-[9/17] w-full">
                  <BlueprintPreviewCanvas
                    sourceName={blueprint.source_name}
                    archetype={blueprint.layout_archetype}
                    themeMode={blueprint.theme_mode}
                    palette={paletteColors}
                    slots={(blueprint.dom_anatomy.regions ?? []).map((r) => r.slot)}
                    viewport="mobile"
                  />
                </div>
              )}
            </div>
          )}

          {viewportMode === "sandbox" && (
            <div className="flex justify-center">
              <div
                style={{ width: sandboxWidth }}
                className="overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-md transition-[width] duration-200"
              >
                <iframe
                  title={`${blueprint.title} live wireframe sandbox`}
                  srcDoc={sandboxSrcDoc}
                  sandbox="allow-scripts"
                  className="h-[500px] w-full border-0"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Executable Spec Tabs */}
      <div className="mt-8">
        <div
          className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-[var(--border-hairline)] pb-px"
          role="tablist"
        >
          {(
            [
              { id: "states", label: `6-State Matrix (${blueprint.states.length})`, icon: Layers },
              { id: "tokens", label: "OKLCH Tokens & Export", icon: Palette },
              { id: "anatomy", label: "DOM & Skeleton", icon: Code2 },
              { id: "tradeoffs", label: "UX Tradeoffs", icon: Scale },
              { id: "designmd", label: "Agent DESIGN.md", icon: FileText },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium ${
                  active
                    ? "border-[var(--accent-cobalt)] text-[var(--ink-primary)]"
                    : "border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: 6-State Matrix */}
        {activeTab === "states" && (
          <div className="mt-5 grid gap-5 lg:grid-cols-[260px_1fr]">
            <div className="flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col">
              {blueprint.states.map((st) => {
                const meta = STATE_META[st.state] ?? {
                  label: st.state,
                  shortLabel: st.state,
                  hint: "",
                };
                const selected = st.state === currentStateSpec?.state;
                return (
                  <button
                    key={st.state}
                    type="button"
                    onClick={() => setActiveState(st.state)}
                    className={`shrink-0 rounded-lg border px-3.5 py-2.5 text-left lg:w-full ${
                      selected
                        ? "border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <p className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
                      {meta.shortLabel}
                    </p>
                    <p className="mt-0.5 hidden text-[11px] text-[var(--ink-secondary)] lg:block">
                      {meta.hint}
                    </p>
                  </button>
                );
              })}
            </div>

            {currentStateSpec && (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-cobalt)]">
                      State Specification
                    </span>
                    <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                      {STATE_META[currentStateSpec.state]?.label ?? currentStateSpec.state}
                    </h2>
                  </div>
                  <CopyButton
                    text={currentStateSpec.skeleton_snippet}
                    label="Copy Snippet"
                  />
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Behavior
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {currentStateSpec.behavior}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Copy Rule
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {currentStateSpec.copy_rule}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      Visual Cue
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {currentStateSpec.visual_cue}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Drop-In Structural Snippet
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-[var(--bg-code)] p-4 font-mono text-xs leading-relaxed text-[oklch(0.92_0.008_255)]">
                    <code>{currentStateSpec.skeleton_snippet}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: OKLCH Tokens & Multi-Format Export */}
        {activeTab === "tokens" && (
          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 font-mono text-xs">
                {(
                  [
                    { id: "swatches", label: "Visual Swatches" },
                    { id: "tailwind", label: "Tailwind v4 @theme" },
                    { id: "shadcn", label: "Shadcn CSS" },
                    { id: "json", label: "W3C Tokens JSON" },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setTokenFormat(fmt.id)}
                    className={`rounded-md px-3 py-1.5 font-medium ${
                      tokenFormat === fmt.id
                        ? "bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
              {tokenFormat !== "swatches" && (
                <CopyButton
                  text={
                    tokenFormat === "tailwind"
                      ? tailwindCss
                      : tokenFormat === "shadcn"
                      ? shadcnCss
                      : w3cJson
                  }
                  label="Copy Export"
                />
              )}
            </div>

            {tokenFormat === "swatches" ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {(blueprint.design_tokens.palette_oklch ?? []).map((swatch) => (
                    <div
                      key={swatch.role}
                      className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                    >
                      <div
                        className="h-20 w-full border-b border-[var(--border-hairline)]"
                        style={{ backgroundColor: swatch.value }}
                      />
                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-[family-name:var(--font-display)] text-sm font-semibold">
                            {swatch.role}
                          </span>
                          <CopyButton text={swatch.value} label="OKLCH" />
                        </div>
                        <p className="mt-1.5 font-mono text-xs text-[var(--accent-cobalt)]">
                          {swatch.value}
                        </p>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                          {swatch.usage}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                    <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                      Typography Stack
                    </h3>
                    <dl className="mt-3 space-y-2.5 text-sm">
                      <div className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-2">
                        <dt className="font-mono text-xs text-[var(--ink-muted)]">Display</dt>
                        <dd className="font-medium text-[var(--ink-primary)]">
                          {blueprint.design_tokens.typography?.display}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-2">
                        <dt className="font-mono text-xs text-[var(--ink-muted)]">Body</dt>
                        <dd className="font-medium text-[var(--ink-primary)]">
                          {blueprint.design_tokens.typography?.body}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-[var(--border-hairline)] pb-2">
                        <dt className="font-mono text-xs text-[var(--ink-muted)]">Mono</dt>
                        <dd className="font-mono text-xs text-[var(--ink-primary)]">
                          {blueprint.design_tokens.typography?.mono}
                        </dd>
                      </div>
                      <p className="pt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {blueprint.design_tokens.typography?.scale_notes}
                      </p>
                    </dl>
                  </div>

                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                    <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                      Spacing, Radii &amp; Motion
                    </h3>
                    <dl className="mt-3 space-y-3 text-sm">
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Spacing Rhythm
                        </dt>
                        <dd className="mt-0.5 text-[var(--ink-primary)]">
                          {blueprint.design_tokens.spacing_rhythm}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Radii &amp; Elevation
                        </dt>
                        <dd className="mt-0.5 text-[var(--ink-primary)]">
                          {blueprint.design_tokens.radii} · {blueprint.design_tokens.surface_elevation}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Motion Spec
                        </dt>
                        <dd className="mt-0.5 font-mono text-xs text-[var(--accent-cobalt)]">
                          {blueprint.design_tokens.motion_spec}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </>
            ) : (
              <pre className="overflow-x-auto rounded-xl bg-[var(--bg-code)] p-5 font-mono text-xs leading-relaxed text-[oklch(0.92_0.008_255)]">
                <code>
                  {tokenFormat === "tailwind"
                    ? tailwindCss
                    : tokenFormat === "shadcn"
                    ? shadcnCss
                    : w3cJson}
                </code>
              </pre>
            )}
          </div>
        )}

        {/* Tab 3: DOM Anatomy & Skeleton */}
        {activeTab === "anatomy" && (
          <div className="mt-5 space-y-5">
            <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-5 py-3">
                <h3 className="text-sm font-semibold">DOM &amp; ARIA Slot Map</h3>
                <div className="flex items-center gap-3 font-mono text-xs text-[var(--ink-muted)]">
                  <span>Landmarks: {blueprint.dom_anatomy.landmark_count}</span>
                  <span>Interactive: {blueprint.dom_anatomy.interactive_elements}</span>
                  <span>Density: {blueprint.dom_anatomy.density_score}</span>
                </div>
              </div>
              <div className="divide-y divide-[var(--border-hairline)]">
                {(blueprint.dom_anatomy.regions ?? []).map((region) => (
                  <div
                    key={region.slot}
                    className="grid gap-2 px-5 py-4 sm:grid-cols-[180px_1fr_1fr]"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-[var(--accent-cobalt)]">
                        {region.slot}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">
                        role=&quot;{region.role}&quot; · {region.selector_hint}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Layout Rule
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--ink-primary)]">
                        {region.layout_rule}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                        390px Responsive Rule
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
                        {region.responsive_behavior}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">De-Branded Tailwind Layout Skeleton</h3>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    Switch viewport mode above to &quot;Live Sandbox&quot; to render &amp; resize this skeleton interactively.
                  </p>
                </div>
                <CopyButton text={blueprint.layout_skeleton} label="Copy Skeleton" />
              </div>
              <pre className="mt-4 overflow-x-auto rounded-lg bg-[var(--bg-code)] p-4 font-mono text-xs leading-relaxed text-[oklch(0.92_0.008_255)]">
                <code>{blueprint.layout_skeleton}</code>
              </pre>
            </div>
          </div>
        )}

        {/* Tab 4: UX Tradeoffs */}
        {activeTab === "tradeoffs" && (
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2 text-[var(--accent-emerald)]">
                <CheckCircle2 className="h-4 w-4" />
                <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                  When To Use
                </h3>
              </div>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {(blueprint.ux_tradeoffs.when_to_use ?? []).map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-xs text-[var(--accent-emerald)]">+</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2 text-[var(--accent-amber)]">
                <AlertTriangle className="h-4 w-4" />
                <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                  Breaks When
                </h3>
              </div>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {(blueprint.ux_tradeoffs.breaks_when ?? []).map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-xs text-[var(--accent-amber)]">!</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2 text-[var(--accent-cobalt)]">
                <Scale className="h-4 w-4" />
                <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                  Conversion Mechanics
                </h3>
              </div>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {(blueprint.ux_tradeoffs.conversion_mechanics ?? []).map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-xs text-[var(--accent-cobalt)]">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab 5: DESIGN.md & MCP */}
        {activeTab === "designmd" && (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">Ready-to-Paste DESIGN.md</h3>
                <CopyButton text={blueprint.design_md} label="Copy DESIGN.md" />
              </div>
              <pre className="mt-4 max-h-[520px] overflow-auto rounded-lg bg-[var(--bg-code)] p-4 font-mono text-xs leading-relaxed text-[oklch(0.92_0.008_255)]">
                <code>{blueprint.design_md}</code>
              </pre>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold">Fetch via Keyline MCP</h3>
                <CopyButton text={mcpSnippet} label="Copy Call" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                In Gemini, Hermes, Claude Code, or Cursor connected to{" "}
                <code className="font-mono text-[var(--accent-cobalt)]">
                  https://ux.ibars.com/api/mcp
                </code>
                , request this blueprint (including Tailwind v4 &amp; JSON token exports):
              </p>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--bg-code)] p-4 font-mono text-xs leading-relaxed text-[oklch(0.92_0.008_255)]">
                <code>{mcpSnippet}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
