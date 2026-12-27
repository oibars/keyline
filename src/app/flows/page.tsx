import Link from "next/link";
import { ArrowUpRight, ShieldAlert, Workflow } from "lucide-react";
import { listFlows } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";
import { BlueprintPreviewCanvas } from "@/components/BlueprintPreviewCanvas";

export const dynamic = "force-dynamic";

export default async function FlowsPage() {
  const flows = await listFlows({ limit: 40 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
            Multi-Screen UX Journeys
          </span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            End-to-End User Flows ({flows.length})
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Ordered multi-step sequences covering AI approval loops, onboarding, prorated upgrades,
            passkey auth, booking, dunning recovery, and enterprise SSO—complete with per-step
            friction risks and mitigations. Callable via{" "}
            <code className="rounded bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-xs text-[var(--accent-cobalt)]">
              search_flows
            </code>{" "}
            and{" "}
            <code className="rounded bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-xs text-[var(--accent-cobalt)]">
              get_flow
            </code>
            .
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        {flows.map((flow) => {
          const catMeta = CATEGORIES.find((c) => c.id === flow.category);
          return (
            <article
              key={flow.id}
              className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] p-5">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="rounded bg-[var(--accent-cobalt-soft)] px-2 py-0.5 font-semibold text-[var(--accent-cobalt)]">
                      {catMeta?.shortLabel ?? flow.category}
                    </span>
                    <span className="text-[var(--ink-muted)]">·</span>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {flow.source_name}
                    </span>
                    <span className="text-[var(--ink-muted)]">·</span>
                    <span className="text-[var(--ink-secondary)]">{flow.step_count} steps</span>
                    {flow.friction_notes.length > 0 && (
                      <>
                        <span className="text-[var(--ink-muted)]">·</span>
                        <span className="inline-flex items-center gap-1 text-[var(--accent-amber)]">
                          <ShieldAlert className="h-3 w-3" />
                          {flow.friction_notes.length} friction guards
                        </span>
                      </>
                    )}
                  </div>
                  <Link href={`/flows/${flow.id}`} className="mt-2 block">
                    <h2 className="text-xl font-bold text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]">
                      {flow.title}
                    </h2>
                  </Link>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {flow.summary}
                  </p>
                </div>

                <Link
                  href={`/flows/${flow.id}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--ink-inverse)] hover:opacity-90"
                >
                  <Workflow className="h-3.5 w-3.5" />
                  <span>Inspect Flow</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Horizontal Step Strip */}
              <div className="drafting-grid bg-[var(--bg-inset)] p-4">
                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                  {flow.steps.map((step) => (
                    <div
                      key={step.step_number}
                      className="flex w-[240px] shrink-0 flex-col overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)]"
                    >
                      <div className="aspect-[16/10] w-full border-b border-[var(--border-hairline)]">
                        <BlueprintPreviewCanvas
                          sourceName={`0${step.step_number} · ${step.screen_type}`}
                          archetype={step.layout_archetype}
                          themeMode={flow.theme_mode}
                          palette={step.palette_oklch}
                          slots={step.key_ui_elements}
                          compact
                        />
                      </div>
                      <div className="p-3">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
                          Step 0{step.step_number} · {step.screen_type}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[var(--ink-primary)]">
                          {step.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                          {step.system_response}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
