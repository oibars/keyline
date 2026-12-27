"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, FolderPlus, Loader2, Trash2 } from "lucide-react";
import type { Blueprint, CollectionRecord } from "@/lib/types";
import { exportCollectionBundleMd } from "@/lib/token-export";
import { CopyButton } from "./CopyButton";

interface CollectionsManagerProps {
  initialCollections: CollectionRecord[];
  blueprintMap: Record<string, Blueprint>;
}

export function CollectionsManager({
  initialCollections,
  blueprintMap,
}: CollectionsManagerProps) {
  const [collections, setCollections] = useState<CollectionRecord[]>(initialCollections);
  const [activeId, setActiveId] = useState<string>(initialCollections[0]?.id ?? "");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  const activeCol = collections.find((c) => c.id === activeId) ?? collections[0];
  const activeBlueprints = (activeCol?.blueprint_ids ?? [])
    .map((id) => blueprintMap[id])
    .filter((b): b is Blueprint => Boolean(b));

  const bundleMd = activeCol
    ? exportCollectionBundleMd(activeCol.name, activeCol.description, activeBlueprints)
    : "";

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), description: newDesc.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setCollections((prev) => [data.collection, ...prev]);
        setActiveId(data.collection.id);
        setNewName("");
        setNewDesc("");
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleRemove(collectionId: string, blueprintId: string) {
    setCollections((prev) =>
      prev.map((c) =>
        c.id === collectionId
          ? {
              ...c,
              blueprint_ids: c.blueprint_ids.filter((id) => id !== blueprintId),
              item_count: Math.max(0, c.item_count - 1),
            }
          : c
      )
    );
    await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove", collectionId, blueprintId }),
    }).catch(() => {});
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
          Saved Pattern Boards &amp; Agent Bundles
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Collections ({collections.length})
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
          Curate project-specific blueprint boards and export a single combined{" "}
          <code className="font-mono text-xs text-[var(--accent-cobalt)]">DESIGN_BUNDLE.md</code>{" "}
          or access them directly via{" "}
          <code className="font-mono text-xs text-[var(--accent-cobalt)]">list_collections</code>{" "}
          and{" "}
          <code className="font-mono text-xs text-[var(--accent-cobalt)]">save_to_collection</code>.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[310px_1fr] lg:items-start">
        {/* Left Sidebar: Collections + New Form */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            {collections.map((col) => {
              const selected = col.id === activeCol?.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setActiveId(col.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left ${
                    selected
                      ? "border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                      {col.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                      {col.id}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs font-semibold">
                    {col.item_count}
                  </span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleCreate}
            className="space-y-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
          >
            <p className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--ink-primary)]">
              <FolderPlus className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
              <span>New Collection</span>
            </p>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Halo PT Patient Portal"
              className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short design brief (optional)"
              className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={creating}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--ink-primary)] text-xs font-medium text-[var(--ink-inverse)] hover:opacity-90 disabled:opacity-60"
            >
              {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Bookmark className="h-3.5 w-3.5" />}
              <span>Create Collection</span>
            </button>
          </form>
        </div>

        {/* Right Stage: Active Collection Items + Bundle Export */}
        {activeCol && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div>
                <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                  Collection · {activeCol.id}
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                  {activeCol.name}
                </h2>
                {activeCol.description && (
                  <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                    {activeCol.description}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeBlueprints.length >= 2 && (
                  <Link
                    href={`/compare?ids=${activeBlueprints
                      .slice(0, 3)
                      .map((b) => b.id)
                      .join(",")}`}
                    className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono text-xs font-medium"
                  >
                    Compare Top {Math.min(3, activeBlueprints.length)}
                  </Link>
                )}
                <CopyButton
                  text={bundleMd}
                  label="Copy DESIGN_BUNDLE.md"
                  copiedLabel="Copied Bundle"
                />
              </div>
            </div>

            {activeBlueprints.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center">
                <p className="text-sm font-semibold">No blueprints saved in this collection yet</p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Click the bookmark icon on any catalog card or blueprint inspector to add it here.
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex rounded-lg bg-[var(--accent-cobalt)] px-4 py-2 text-xs font-medium text-white"
                >
                  Browse 1,800+ Blueprints
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {activeBlueprints.map((bp) => (
                  <article
                    key={bp.id}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[var(--accent-cobalt)]">
                          {bp.source_name} · {bp.theme_mode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemove(activeCol.id, bp.id)}
                          aria-label={`Remove ${bp.title}`}
                          className="text-[var(--ink-muted)] hover:text-[var(--accent-crimson)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <Link href={`/blueprint/${bp.id}`} className="mt-1 block">
                        <h3 className="text-base font-semibold hover:text-[var(--accent-cobalt)]">
                          {bp.title}
                        </h3>
                      </Link>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                        {bp.summary}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-2.5">
                      <div className="flex items-center gap-1">
                        {(bp.design_tokens.palette_oklch ?? []).slice(0, 4).map((sw) => (
                          <span
                            key={sw.role}
                            className="h-3 w-3 rounded-full border border-[var(--border-strong)]"
                            style={{ backgroundColor: sw.value }}
                          />
                        ))}
                      </div>
                      <Link
                        href={`/blueprint/${bp.id}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-semibold hover:text-[var(--accent-cobalt)]"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
