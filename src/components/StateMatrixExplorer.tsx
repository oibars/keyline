"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { STATE_META, type Blueprint, type UiStateKey } from "@/lib/types";
import { CopyButton } from "./CopyButton";

const STATE_ORDER: UiStateKey[] = [
  "empty",
  "loading",
  "error",
  "dialog",
  "mobile_overflow",
  "default",
];

export function StateMatrixExplorer({ blueprints }: { blueprints: Blueprint[] }) {
  const [selectedState, setSelectedState] = useState<UiStateKey>("empty");

  const entries = useMemo(() => {
    return blueprints
      .map((bp) => ({
        bp,
        spec: bp.states.find((s) => s.state === selectedState),
      }))
      .filter((item): item is { bp: Blueprint; spec: NonNullable<typeof item.spec> } =>
        Boolean(item.spec)
      );
  }, [blueprints, selectedState]);

  const activeMeta = STATE_META[selectedState];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
          Edge-Case Intelligence
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          6-State UX Matrix Explorer
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Coding agents usually nail happy-path hero screens and break on empty states,
          loading shifts, inline errors, confirmation dialogs, and 390px phone overflow.
          Compare how real products handle each state side-by-side.
        </p>
      </div>

      {/* State Switcher */}
      <div className="mt-6 flex flex-wrap gap-2">
        {STATE_ORDER.map((key) => {
          const meta = STATE_META[key];
          const active = key === selectedState;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedState(key)}
              className={`rounded-lg border px-3.5 py-2 font-mono text-xs font-medium ${
                active
                  ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--ink-inverse)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
              }`}
            >
              {meta.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-sm text-[var(--ink-secondary)]">
        <strong className="font-semibold text-[var(--ink-primary)]">
          {activeMeta.label}:
        </strong>{" "}
        {activeMeta.hint}
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {entries.map(({ bp, spec }) => (
          <article
            key={bp.id}
            className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
                  {bp.source_name}
                </span>
                <Link href={`/blueprint/${bp.id}`} className="mt-0.5 block">
                  <h2 className="text-base font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]">
                    {bp.title}
                  </h2>
                </Link>
              </div>
              <Link
                href={`/blueprint/${bp.id}`}
                className="inline-flex shrink-0 items-center gap-1 font-mono text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <span>Full Spec</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 space-y-2.5 text-xs leading-relaxed">
              <p>
                <span className="font-mono font-semibold text-[var(--ink-muted)]">
                  Behavior:{" "}
                </span>
                <span className="text-[var(--ink-primary)]">{spec.behavior}</span>
              </p>
              <p>
                <span className="font-mono font-semibold text-[var(--ink-muted)]">
                  Copy rule:{" "}
                </span>
                <span className="text-[var(--ink-secondary)]">{spec.copy_rule}</span>
              </p>
              <p>
                <span className="font-mono font-semibold text-[var(--ink-muted)]">
                  Visual cue:{" "}
                </span>
                <span className="text-[var(--ink-secondary)]">{spec.visual_cue}</span>
              </p>
            </div>

            <div className="mt-4 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Snippet
                </span>
                <CopyButton text={spec.skeleton_snippet} label="Copy" />
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-[var(--bg-code)] p-3 font-mono text-[11px] leading-relaxed text-[oklch(0.92_0.008_255)]">
                <code>{spec.skeleton_snippet}</code>
              </pre>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
