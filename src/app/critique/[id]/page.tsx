import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, AlertTriangle, ArrowLeft, Info } from "lucide-react";
import { getBlueprintsByIds, getCritiqueById } from "@/lib/db";
import { CopyButton } from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export default async function CritiqueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const critique = await getCritiqueById(id);
  if (!critique) notFound();

  const refs = await getBlueprintsByIds(critique.reference_ids);
  const mdReport = `# Keyline UX Critique — ${critique.target_label} (${critique.score}/100)

- **Audit ID:** \`${critique.id}\`
- **Permalink:** https://ux.ibars.com/critique/${critique.id}
${critique.target_url ? `- **Target URL:** ${critique.target_url}` : ""}
- **Benchmarked Against:** ${refs.map((r) => `\`${r.id}\``).join(", ") || "Auto-selected Keyline blueprints"}

## Summary
${critique.summary}

## Findings
${critique.findings
  .map(
    (f, i) =>
      `${i + 1}. **[${f.severity.toUpperCase()} · ${f.dimension}]** ${f.issue}\n   - **Fix:** ${f.fix}\n   - **Ref:** ${f.reference_cue}`
  )
  .join("\n\n")}
`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/critique"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Critique Workbench</span>
        </Link>

        <div className="flex items-center gap-2">
          <CopyButton
            text={`https://ux.ibars.com/critique/${critique.id}`}
            label="Copy Permalink"
          />
          <CopyButton text={mdReport} label="Copy PR Markdown" />
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              Shareable Audit · {critique.id}
            </span>
            <h1 className="mt-1 text-2xl font-bold text-[var(--ink-primary)]">
              {critique.target_label}
            </h1>
            {critique.target_url && (
              <p className="mt-0.5 font-mono text-xs text-[var(--accent-cobalt)]">
                {critique.target_url}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="font-mono text-4xl font-bold text-[var(--ink-primary)]">
              {critique.score}
              <span className="text-base font-normal text-[var(--ink-muted)]">/100</span>
            </p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              UX Craft Score
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {critique.summary}
        </p>

        {refs.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">Benchmarks:</span>
            {refs.map((r) => (
              <Link
                key={r.id}
                href={`/blueprint/${r.id}`}
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-cobalt)] hover:underline"
              >
                {r.source_name} ({r.id})
              </Link>
            ))}
          </div>
        )}

        <div className="mt-6 space-y-3">
          {critique.findings.map((finding, idx) => {
            const SevIcon =
              finding.severity === "critical"
                ? AlertCircle
                : finding.severity === "major"
                ? AlertTriangle
                : Info;
            const sevColor =
              finding.severity === "critical"
                ? "text-[var(--accent-crimson)] border-l-[var(--accent-crimson)]"
                : finding.severity === "major"
                ? "text-[var(--accent-amber)] border-l-[var(--accent-amber)]"
                : "text-[var(--accent-cobalt)] border-l-[var(--accent-cobalt)]";
            return (
              <div
                key={idx}
                className={`rounded-lg border border-[var(--border-hairline)] border-l-4 bg-[var(--bg-canvas)] p-4 ${sevColor.split(" ")[1]}`}
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <SevIcon className={`h-3.5 w-3.5 ${sevColor.split(" ")[0]}`} />
                  <span className={`font-semibold uppercase ${sevColor.split(" ")[0]}`}>
                    {finding.severity}
                  </span>
                  <span className="text-[var(--ink-muted)]">·</span>
                  <span className="rounded bg-[var(--bg-inset)] px-1.5 py-0.5 text-[var(--ink-secondary)]">
                    {finding.dimension}
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-[var(--ink-primary)]">
                  {finding.issue}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  <strong className="font-semibold text-[var(--ink-primary)]">Fix:</strong>{" "}
                  {finding.fix}
                </p>
                <p className="mt-1 font-mono text-[11px] text-[var(--accent-cobalt)]">
                  Ref: {finding.reference_cue}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
