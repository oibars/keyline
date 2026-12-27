"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Info,
  Loader2,
  Upload,
} from "lucide-react";
import type { Blueprint, CritiqueRecord } from "@/lib/types";
import { CopyButton } from "./CopyButton";

interface CritiqueWorkbenchProps {
  blueprints: Blueprint[];
  initialCritiques: CritiqueRecord[];
  defaultRefId?: string;
}

export function CritiqueWorkbench({
  blueprints,
  initialCritiques,
  defaultRefId,
}: CritiqueWorkbenchProps) {
  const [targetUrl, setTargetUrl] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [intent, setIntent] = useState("");
  const [selectedRefs, setSelectedRefs] = useState<string[]>(
    defaultRefId ? [defaultRefId] : blueprints.slice(0, 2).map((b) => b.id)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCritique, setActiveCritique] = useState<CritiqueRecord | null>(
    initialCritiques[0] ?? null
  );
  const [history, setHistory] = useState<CritiqueRecord[]>(initialCritiques);

  function toggleRef(id: string) {
    setSelectedRefs((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Screenshot must be under 5 MB.");
      return;
    }
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleRunCritique(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!targetUrl.trim() && !imageDataUrl) {
      setError("Enter a live URL or upload a screenshot to audit.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/critique", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUrl: targetUrl.trim() || undefined,
          imageDataUrl: imageDataUrl || undefined,
          intent: intent.trim() || undefined,
          referenceIds: selectedRefs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Critique failed");
      }
      setActiveCritique(data.critique);
      setHistory((prev) => [data.critique, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Critique failed");
    } finally {
      setLoading(false);
    }
  }

  const activeMarkdown = activeCritique
    ? `# Keyline Critique — ${activeCritique.target_label} (${activeCritique.score}/100)\n\n${activeCritique.summary}\n\n${activeCritique.findings
        .map((f, i) => `${i + 1}. **[${f.severity.toUpperCase()} · ${f.dimension}]** ${f.issue}\n   - Fix: ${f.fix}`)
        .join("\n")}\n\nPermalink: https://ux.ibars.com/critique/${activeCritique.id}`
    : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
          Closed-Loop Visual Audit
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Audit Your UI Against Real Shipped Blueprints
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Drop a screenshot or paste a staging URL, pick up to 3 Keyline references, and get
          severity-ranked fixes with shareable permalinks and PR-ready Markdown.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_1.25fr] lg:items-start">
        <form
          onSubmit={handleRunCritique}
          className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
        >
          <div>
            <label
              htmlFor="critique-url"
              className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
            >
              Live Staging or Production URL
            </label>
            <div className="relative mt-1.5">
              <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                id="critique-url"
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://your-app.vercel.app"
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-3 font-mono text-xs text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              Or Upload UI Screenshot (PNG / WebP / JPG)
            </span>
            <label className="mt-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--ink-secondary)] hover:border-[var(--accent-cobalt)]">
              <span className="inline-flex items-center gap-2">
                {imageDataUrl ? (
                  <ImageIcon className="h-4 w-4 text-[var(--accent-emerald)]" />
                ) : (
                  <Upload className="h-4 w-4 text-[var(--ink-muted)]" />
                )}
                <span>{imageName || "Choose screenshot file (max 5 MB)"}</span>
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              {imageDataUrl && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setImageDataUrl(null);
                    setImageName("");
                  }}
                  className="font-mono text-[11px] text-[var(--accent-crimson)] underline"
                >
                  Clear
                </button>
              )}
            </label>
          </div>

          <div>
            <label
              htmlFor="critique-intent"
              className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
            >
              Screen Goal (Optional)
            </label>
            <input
              id="critique-intent"
              type="text"
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              placeholder="e.g. SaaS pricing matrix converting self-serve developers"
              className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
          </div>

          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
              Benchmark References ({selectedRefs.length}/3)
            </span>
            <div className="mt-2 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5">
              {blueprints.map((bp) => {
                const picked = selectedRefs.includes(bp.id);
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => toggleRef(bp.id)}
                    className={`rounded-md border px-2.5 py-1 text-left font-mono text-[11px] ${
                      picked
                        ? "border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] font-semibold text-[var(--accent-cobalt)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {bp.source_name}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border-l-4 border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] px-3.5 py-2.5 text-xs text-[var(--ink-primary)]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--ink-primary)] px-4 text-sm font-medium text-[var(--ink-inverse)] hover:opacity-90 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Running Visual &amp; UX Audit...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Run Closed-Loop Critique</span>
              </>
            )}
          </button>
        </form>

        <div className="space-y-5">
          {activeCritique ? (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                    <span>Audit · {activeCritique.id}</span>
                    <Link
                      href={`/critique/${activeCritique.id}`}
                      className="inline-flex items-center gap-1 text-[var(--accent-cobalt)] hover:underline"
                    >
                      <span>Permalink</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-[var(--ink-primary)]">
                    {activeCritique.target_label}
                  </h2>
                  {activeCritique.target_url && (
                    <p className="mt-0.5 font-mono text-xs text-[var(--accent-cobalt)]">
                      {activeCritique.target_url}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="font-mono text-3xl font-bold text-[var(--ink-primary)]">
                    {activeCritique.score}
                    <span className="text-sm font-normal text-[var(--ink-muted)]">/100</span>
                  </span>
                  <CopyButton text={activeMarkdown} label="Copy PR MD" />
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {activeCritique.summary}
              </p>

              <div className="mt-5 space-y-3">
                {activeCritique.findings.map((finding, idx) => {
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
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center">
              <p className="font-[family-name:var(--font-display)] text-base font-semibold">
                No critique run yet
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Submit a staging URL or UI screenshot on the left, or invoke{" "}
                <code className="font-mono text-[var(--accent-cobalt)]">audit_my_ui</code>{" "}
                from Gemini or Hermes.
              </p>
            </div>
          )}

          {history.length > 0 && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Recent Audits ({history.length})
              </h3>
              <div className="mt-2.5 divide-y divide-[var(--border-hairline)]">
                {history.slice(0, 6).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveCritique(item)}
                      className="truncate text-left font-medium text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]"
                    >
                      {item.target_label}
                    </button>
                    <div className="flex shrink-0 items-center gap-2 font-mono">
                      <span className="font-semibold text-[var(--ink-secondary)]">
                        {item.score}/100
                      </span>
                      <Link
                        href={`/critique/${item.id}`}
                        className="text-[var(--accent-cobalt)] hover:underline"
                      >
                        Share
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
