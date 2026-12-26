"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  Columns2,
  ExternalLink,
  FileText,
  Layers,
  Monitor,
  Palette,
  Scale,
  Smartphone,
} from "lucide-react";
import { CATEGORIES, STATE_META, type Blueprint, type UiStateKey } from "@/lib/types";
import { CopyButton } from "./CopyButton";

type InspectorTab = "states" | "tokens" | "anatomy" | "tradeoffs" | "designmd";

interface BlueprintInspectorProps {
  blueprint: Blueprint;
}

export function BlueprintInspector({ blueprint }: BlueprintInspectorProps) {
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile" | "split">("split");
  const [activeTab, setActiveTab] = useState<InspectorTab>("states");
  const [activeState, setActiveState] = useState<UiStateKey>(
    blueprint.states[0]?.state ?? "default"
  );

  const catMeta = CATEGORIES.find((c) => c.id === blueprint.category);
  const currentStateSpec =
    blueprint.states.find((s) => s.state === activeState) ?? blueprint.states[0];

  const mcpSnippet = JSON.stringify(
    {
      tool: "get_blueprint",
      arguments: { id: blueprint.id },
    },
    null,
    2
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Catalog</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            text={blueprint.design_md}
            label="Copy DESIGN.md"
            copiedLabel="Copied DESIGN.md"
          />
          <Link
            href={`/critique?ref=${blueprint.id}`}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-cobalt)] px-3 py-1.5 text-xs font-medium text-[var(--ink-inverse)] hover:bg-[var(--accent-cobalt-hover)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Audit My UI Against This</span>
          </Link>
        </div>
      </div>

      {/* Title Block */}
      <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded bg-[var(--accent-cobalt-soft)] px-2 py-0.5 font-semibold text-[var(--accent-cobalt)]">
            {catMeta?.label ?? blueprint.category}
          </span>
          <span className="text-[var(--ink-muted)]">·</span>
          <span className="text-[var(--ink-secondary)]">ID: {blueprint.id}</span>
          <span className="text-[var(--ink-muted)]">·</span>
          <a
            href={blueprint.source_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[var(--ink-secondary)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
          >
            <span>{blueprint.source_name} live source</span>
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

      {/* Dual-Viewport Capture Frame */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
          <span className="font-mono text-xs font-medium text-[var(--ink-secondary)]">
            Captured Viewport Reference
          </span>
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-0.5">
            <button
              type="button"
              onClick={() => setViewportMode("split")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs font-medium ${
                viewportMode === "split"
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Split</span>
            </button>
            <button
              type="button"
              onClick={() => setViewportMode("desktop")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs font-medium ${
                viewportMode === "desktop"
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>1440px</span>
            </button>
            <button
              type="button"
              onClick={() => setViewportMode("mobile")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs font-medium ${
                viewportMode === "mobile"
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)]"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>390px</span>
            </button>
          </div>
        </div>

        <div className="drafting-grid bg-[var(--bg-inset)] p-4 sm:p-6">
          {viewportMode === "split" && (
            <div className="grid gap-5 lg:grid-cols-[2.4fr_1fr] lg:items-start">
              <div className="overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[oklch(0.16_0.01_255)] shadow-sm">
                <div className="flex items-center justify-between border-b border-white/10 bg-[oklch(0.18_0.012_255)] px-3 py-1.5 font-mono text-[10px] text-white/70">
                  <span>Desktop · 1440 × 900</span>
                  <span>{blueprint.source_name}</span>
                </div>
                <img
                  src={blueprint.desktop_screenshot_url}
                  alt={`${blueprint.source_name} desktop capture`}
                  className="w-full object-cover object-top"
                />
              </div>

              <div className="mx-auto w-full max-w-[270px] overflow-hidden rounded-[22px] border-2 border-[var(--ink-primary)] bg-[oklch(0.16_0.01_255)] shadow-md">
                <div className="flex items-center justify-between border-b border-white/10 bg-[oklch(0.18_0.012_255)] px-3 py-1.5 font-mono text-[10px] text-white/70">
                  <span>Mobile · 390px</span>
                  <span>iOS Safari</span>
                </div>
                <img
                  src={blueprint.mobile_screenshot_url || blueprint.desktop_screenshot_url}
                  alt={`${blueprint.source_name} mobile capture`}
                  className="w-full object-cover object-top"
                />
              </div>
            </div>
          )}

          {viewportMode === "desktop" && (
            <div className="overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[oklch(0.16_0.01_255)] shadow-sm">
              <img
                src={blueprint.desktop_screenshot_url}
                alt={`${blueprint.source_name} desktop capture`}
                className="w-full object-cover object-top"
              />
            </div>
          )}

          {viewportMode === "mobile" && (
            <div className="mx-auto max-w-[340px] overflow-hidden rounded-[26px] border-2 border-[var(--ink-primary)] bg-[oklch(0.16_0.01_255)] shadow-md">
              <img
                src={blueprint.mobile_screenshot_url || blueprint.desktop_screenshot_url}
                alt={`${blueprint.source_name} mobile capture`}
                className="w-full object-cover object-top"
              />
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
              { id: "tokens", label: "OKLCH Tokens", icon: Palette },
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

        {/* Tab 2: OKLCH Tokens */}
        {activeTab === "tokens" && (
          <div className="mt-5 space-y-5">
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
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">De-Branded Tailwind Layout Skeleton</h3>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    Clean structural HTML without proprietary brand assets or copy.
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
                , request this exact blueprint ID before writing UI code:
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
