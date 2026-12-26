"use client";

import { useState } from "react";
import { Loader2, Play, Terminal } from "lucide-react";
import { CopyButton } from "./CopyButton";

const HERMES_CMD = `hermes mcp add keyline https://ux.ibars.com/api/mcp`;
const CLAUDE_CMD = `claude mcp add --transport http keyline https://ux.ibars.com/api/mcp`;
const CURSOR_JSON = `{
  "mcpServers": {
    "keyline": {
      "url": "https://ux.ibars.com/api/mcp"
    }
  }
}`;

const PRESET_CALLS = [
  {
    label: "tools/list",
    payload: { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
  },
  {
    label: "search_patterns (pricing)",
    payload: {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "search_patterns",
        arguments: { query: "pricing", limit: 3 },
      },
    },
  },
  {
    label: "get_state_matrix (empty)",
    payload: {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "get_state_matrix",
        arguments: { state: "empty", limit: 4 },
      },
    },
  },
  {
    label: "get_blueprint (cursor)",
    payload: {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: {
        name: "get_blueprint",
        arguments: { id: "cursor-agent-composer" },
      },
    },
  },
];

export function McpPlayground() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [output, setOutput] = useState<string>("");
  const [running, setRunning] = useState(false);

  async function runPreset(idx: number) {
    setSelectedIdx(idx);
    setRunning(true);
    setOutput("");
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(PRESET_CALLS[idx].payload),
      });
      const json = await res.json();
      setOutput(JSON.stringify(json, null, 2));
    } catch (err) {
      setOutput(err instanceof Error ? err.message : "Request failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent-cobalt)]">
          Model Context Protocol · Streamable HTTP
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Connect Gemini, Hermes &amp; Coding Agents to Keyline
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Endpoint:{" "}
          <code className="rounded bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-xs text-[var(--ink-primary)]">
            https://ux.ibars.com/api/mcp
          </code>{" "}
          — Zero OAuth friction. Exposes 5 executable UX tools over standard JSON-RPC 2.0.
        </p>
      </div>

      {/* Agent Connection Cards */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Hermes CLI</h2>
            <CopyButton text={HERMES_CMD} label="Copy" />
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--bg-code)] p-3 font-mono text-xs text-[oklch(0.92_0.008_255)]">
            <code>{HERMES_CMD}</code>
          </pre>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Claude Code / CLI Agents</h2>
            <CopyButton text={CLAUDE_CMD} label="Copy" />
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--bg-code)] p-3 font-mono text-xs text-[oklch(0.92_0.008_255)]">
            <code>{CLAUDE_CMD}</code>
          </pre>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Antigravity / Cursor JSON</h2>
            <CopyButton text={CURSOR_JSON} label="Copy" />
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--bg-code)] p-3 font-mono text-xs text-[oklch(0.92_0.008_255)]">
            <code>{CURSOR_JSON}</code>
          </pre>
        </div>
      </div>

      {/* Live Interactive RPC Tester */}
      <div className="mt-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[var(--accent-cobalt)]" />
            <h2 className="text-lg font-bold">Live MCP Playground</h2>
          </div>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            POST /api/mcp · Real Neon Postgres response
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PRESET_CALLS.map((preset, idx) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => runPreset(idx)}
              disabled={running}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs font-medium ${
                selectedIdx === idx && output
                  ? "border-[var(--accent-cobalt)] bg-[var(--accent-cobalt-soft)] text-[var(--accent-cobalt)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              }`}
            >
              {running && selectedIdx === idx ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              JSON-RPC Request
            </p>
            <pre className="mt-2 max-h-80 overflow-auto rounded-lg bg-[var(--bg-code)] p-4 font-mono text-xs text-[oklch(0.92_0.008_255)]">
              <code>{JSON.stringify(PRESET_CALLS[selectedIdx].payload, null, 2)}</code>
            </pre>
          </div>
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Live Response
            </p>
            <pre className="mt-2 max-h-80 overflow-auto rounded-lg bg-[var(--bg-code)] p-4 font-mono text-xs text-[oklch(0.86_0.08_152)]">
              <code>
                {output || "Click any preset button above to execute a live MCP call."}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
