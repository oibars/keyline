# Keyline

**Executable UX blueprints, 6-state matrices, and closed-loop visual critique over MCP for AI coding agents.**

Live app & MCP server: [https://ux.ibars.com](https://ux.ibars.com)

---

## Why Keyline Exists

Static screenshot galleries leave coding agents guessing spacing, DOM hierarchy, responsive behavior, OKLCH token values, and non-happy-path UI states. Keyline pairs dual-viewport captures (`1440px` desktop + `390px` mobile) with structured UX packets directly queryable over Model Context Protocol (MCP):

- **6-State Matrices:** Explicit `default`, `empty`, `loading`, `error`, `dialog`, and `mobile_overflow` specs with copy rules and drop-in snippets.
- **OKLCH Design Tokens & DOM Anatomy:** Tinted neutral palettes, typography scales, motion specs, landmark maps, and de-branded Tailwind skeletons.
- **On-Demand Live Ingest (`ingest_url`):** Capture any live public URL into Neon Postgres as a searchable blueprint and `DESIGN.md`.
- **Closed-Loop Visual Critique (`audit_my_ui`):** Benchmark a staging URL or UI screenshot against Keyline references and get severity-ranked fixes.

---

## Connect Your AI Agent

**Remote Streamable HTTP MCP Endpoint:** `https://ux.ibars.com/api/mcp`

### Hermes CLI
```bash
hermes mcp add keyline https://ux.ibars.com/api/mcp
```

### Claude Code
```bash
claude mcp add --transport http keyline https://ux.ibars.com/api/mcp
```

### Antigravity / Cursor JSON
```json
{
  "mcpServers": {
    "keyline": {
      "url": "https://ux.ibars.com/api/mcp"
    }
  }
}
```

### Exposed MCP Tools
1. `search_patterns` — Search blueprints by intent, category, or UI state.
2. `get_blueprint` — Fetch full tokens, DOM anatomy, 6-state matrix, layout skeleton, and `DESIGN.md`.
3. `get_state_matrix` — Compare how multiple shipped products handle one specific state (`empty`, `loading`, `error`, `dialog`, `mobile_overflow`).
4. `ingest_url` — Live capture of any public URL into the Keyline catalog.
5. `audit_my_ui` — Closed-loop visual & structural audit against Keyline references.

---

## Local Development

```bash
pnpm install
pnpm run dev
```

To re-run the headless Chrome dual-viewport seed capture pipeline:
```bash
node scripts/capture-seed.mjs
```

Environment variables (`.env.local`):
- `DATABASE_URL` — Neon Postgres connection string
- `OPENROUTER_API_KEY` — Vision & UX blueprint synthesis for `ingest_url` and `audit_my_ui`
- `NEXT_PUBLIC_SITE_URL` — Public base URL (`https://ux.ibars.com`)
