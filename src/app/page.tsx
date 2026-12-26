import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers, Terminal } from "lucide-react";
import { getCatalogStats, listBlueprints } from "@/lib/db";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [blueprints, stats] = await Promise.all([
    listBlueprints({ limit: 50 }),
    getCatalogStats(),
  ]);

  return (
    <div>
      {/* Compact Architectural Hero — Catalog remains visible above the fold */}
      <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--ink-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--accent-emerald)]" />
                <span>Live MCP · Gemini, Hermes, Claude Code &amp; Cursor</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[var(--ink-primary)] sm:text-4xl lg:text-[42px] lg:leading-[1.08]">
                Executable UX blueprints
                <br />
                for AI coding agents.
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                Real dual-viewport captures paired with 6-state matrices, OKLCH design tokens,
                de-branded DOM skeletons, on-demand URL capture, and closed-loop visual critique.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-hairline)] pb-3">
                <div>
                  <p className="font-mono text-xl font-semibold text-[var(--ink-primary)]">
                    {stats.totalBlueprints}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">Blueprints</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-[var(--ink-primary)]">
                    {stats.totalStates}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">UI States</p>
                </div>
                <div>
                  <p className="font-mono text-xl font-semibold text-[var(--accent-cobalt)]">
                    5
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">MCP Tools</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/mcp"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-3 py-2 font-mono text-xs font-medium text-[var(--ink-inverse)] hover:opacity-90"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Wire MCP</span>
                </Link>
                <Link
                  href="/critique"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
                  <span>Audit UI</span>
                </Link>
                <Link
                  href="/states"
                  className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>States</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="pt-6">
        <CatalogExplorer
          initialBlueprints={blueprints}
          categoryCounts={stats.categoryCounts}
        />
      </div>
    </div>
  );
}
