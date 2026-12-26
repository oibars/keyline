"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe, Loader2, Sparkles } from "lucide-react";
import { CATEGORIES, type Blueprint, type BlueprintCategory } from "@/lib/types";

export function IngestStudio() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<BlueprintCategory>("ai-agentic");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blueprint | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          category,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not ingest URL");
      }
      setResult(data.blueprint);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ingestion failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div>
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
          On-Demand Capture Engine
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Turn Any Live URL Into an Executable UX Blueprint
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Paste any public SaaS, AI app, pricing page, or competitor URL. Keyline extracts
          live DOM landmarks, headings, CTAs, OKLCH token specs, a 6-state matrix, and a
          ready-to-paste DESIGN.md straight into the shared MCP database.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6"
      >
        <div>
          <label
            htmlFor="ingest-url"
            className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
          >
            Target Public URL
          </label>
          <div className="relative mt-1.5">
            <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              id="ingest-url"
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/pricing"
              className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-10 pr-3 font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ingest-category"
              className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
            >
              Pattern Category
            </label>
            <select
              id="ingest-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as BlueprintCategory)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ingest-note"
              className="block font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]"
            >
              Focus Note (Optional)
            </label>
            <input
              id="ingest-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. focus on billing toggle and mobile nav"
              className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border-l-4 border-[var(--accent-crimson)] bg-[var(--accent-crimson-soft)] px-4 py-3 text-sm text-[var(--ink-primary)]"
          >
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="font-mono text-xs text-[var(--ink-muted)]">
            Also callable from Gemini &amp; Hermes via MCP tool{" "}
            <code className="text-[var(--accent-cobalt)]">ingest_url</code>
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-cobalt)] px-5 text-sm font-medium text-[var(--ink-inverse)] hover:bg-[var(--accent-cobalt-hover)] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Extracting DOM &amp; Blueprint...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Extract Blueprint</span>
              </>
            )}
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-6 rounded-xl border border-[var(--accent-emerald)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-emerald)]">
                Blueprint Saved to Neon &amp; Live in MCP
              </span>
              <h2 className="mt-1 text-xl font-bold text-[var(--ink-primary)]">
                {result.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">{result.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => router.push(`/blueprint/${result.id}`)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-medium text-[var(--ink-inverse)]"
            >
              <span>Open Blueprint Inspector</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
