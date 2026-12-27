import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { getFlowById } from "@/lib/db";
import { CATEGORIES } from "@/lib/types";
import { BlueprintPreviewCanvas } from "@/components/BlueprintPreviewCanvas";
import { CopyButton } from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export default async function FlowDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const flow = await getFlowById(id);
  if (!flow) notFound();

  const catMeta = CATEGORIES.find((c) => c.id === flow.category);
  const flowMd = `# FLOW.md — ${flow.title}\n\n- **Source:** ${flow.source_name}\n- **Category:** ${flow.category} · **Steps:** ${flow.step_count}\n- **Summary:** ${flow.summary}\n\n## Sequence\n${flow.steps
    .map(
      (s) =>
        `### Step ${s.step_number}: ${s.title} (${s.screen_type})\n- **User goal:** ${s.user_goal}\n- **System response:** ${s.system_response}\n- **Key UI elements:** ${s.key_ui_elements.join(", ")}`
    )
    .join("\n\n")}\n\n## Drop-Off Friction Guards\n${flow.friction_notes
    .map((f) => `- **Step ${f.step} (${f.pattern}):** Risk: ${f.risk} → Mitigation: ${f.mitigation}`)
    .join("\n")}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/flows"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to All Flows</span>
        </Link>

        <CopyButton text={flowMd} label="Copy FLOW.md" copiedLabel="Copied Flow" />
      </div>

      <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded bg-[var(--accent-cobalt-soft)] px-2 py-0.5 font-semibold text-[var(--accent-cobalt)]">
            {catMeta?.label ?? flow.category}
          </span>
          <span className="text-[var(--ink-muted)]">·</span>
          <span className="text-[var(--ink-secondary)]">{flow.source_name}</span>
          <span className="text-[var(--ink-muted)]">·</span>
          <span className="text-[var(--ink-secondary)]">ID: {flow.id}</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{flow.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">
          {flow.summary}
        </p>
      </div>

      {/* Drop-Off Friction Guards */}
      {flow.friction_notes.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {flow.friction_notes.map((note, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent-amber)] bg-[var(--bg-surface)] p-4"
            >
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--accent-amber)]">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Step 0{note.step} Friction Guard · {note.pattern}</span>
              </div>
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                <strong className="text-[var(--ink-primary)]">Risk:</strong> {note.risk}
              </p>
              <p className="mt-1 flex items-start gap-1.5 text-xs text-[var(--ink-primary)]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-emerald)]" />
                <span>{note.mitigation}</span>
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Ordered Step Cards */}
      <div className="mt-8 space-y-5">
        {flow.steps.map((step) => (
          <section
            key={step.step_number}
            className="grid overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:grid-cols-[360px_1fr]"
          >
            <div className="drafting-grid border-b border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4 lg:border-b-0 lg:border-r">
              <div className="aspect-[16/10] overflow-hidden rounded-lg border border-[var(--border-strong)] shadow-xs">
                <BlueprintPreviewCanvas
                  sourceName={`Step 0${step.step_number} · ${step.screen_type}`}
                  archetype={step.layout_archetype}
                  themeMode={flow.theme_mode}
                  palette={step.palette_oklch}
                  slots={step.key_ui_elements}
                />
              </div>
            </div>

            <div className="flex flex-col justify-between p-5 sm:p-6">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
                  Step 0{step.step_number} · {step.screen_type}
                </span>
                <h2 className="mt-1 text-xl font-bold text-[var(--ink-primary)]">
                  {step.title}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      User Goal
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {step.user_goal}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      System Response
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--ink-primary)]">
                      {step.system_response}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Key UI Elements:
                </span>
                {step.key_ui_elements.map((el) => (
                  <span
                    key={el}
                    className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]"
                  >
                    {el}
                  </span>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
