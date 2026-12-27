# Keyline v2

**1,800+ executable UX blueprints, 25 multi-screen user flows, live wireframe sandboxes, and closed-loop visual critique over MCP for AI coding agents.**

- **Live App:** [https://ux.ibars.com](https://ux.ibars.com)
- **Remote MCP Endpoint:** `https://ux.ibars.com/api/mcp`
- **Public Roadmap:** [GitHub Project #16](https://github.com/users/oibars/projects/16)

---

## Highlights

- **1,831 Executable Blueprints & 10,986 Documented UI States:** 49 live dual-viewport headless Chrome captures (`1440px` + `390px`) plus 1,782 behind-login product UX blueprints across 12 categories and 112 shipped products, indexed with Postgres full-text search (`tsvector` + GIN).
- **Multi-Screen User Flows (`/flows`):** 25 end-to-end ordered user journeys with drop-off friction risks and mitigations.
- **Side-by-Side Compare Workbench (`/compare`):** Diff 2–3 blueprints across OKLCH palettes, typography, UX tradeoffs, and 6-state coverage.
- **Live Interactive Wireframe Sandbox & Multi-Format Token Exporters:** Resize live Tailwind wireframes (`1440px` / `768px` / `390px`) and export tokens to Tailwind v4 `@theme` OKLCH CSS, Shadcn CSS, W3C Design Tokens JSON, or `DESIGN.md`.
- **Collections & Bundled Specs (`/collections`):** Save pattern boards in Neon and export a combined `DESIGN_BUNDLE.md`.
- **On-Demand Live Ingest (`/ingest`) & Chrome Flow Recorder (`extensions/keyline-recorder/`):** Capture any live or authenticated app screen straight into Keyline + MCP.
- **Closed-Loop Visual Critique (`/critique` & `/critique/[id]`):** Score any URL or screenshot `0–100` against Keyline benchmarks with shareable permalinks and PR-ready Markdown.
- **Calibrated OKLCH Light Drafting Paper / Dark Loupe Theme** + Global **`⌘K` Command Palette**.

---

## 10-Tool Remote MCP Server (`https://ux.ibars.com/api/mcp`)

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

| Tool | Purpose |
| :--- | :--- |
| `search_patterns` | Full-text & faceted search across 1,800+ blueprints (`theme`, `industry`, `capture_type`, `state`) |
| `get_blueprint` | Full UX packet + Tailwind v4 CSS, Shadcn CSS, W3C JSON, and `DESIGN.md` |
| `get_state_matrix` | Compare `empty`, `loading`, `error`, `dialog`, or `mobile_overflow` across products |
| `search_flows` | Search 25 multi-screen user journeys |
| `get_flow` | Fetch ordered steps + drop-off friction mitigations |
| `compare_blueprints` | Head-to-head structured diff of 2–3 blueprints |
| `list_collections` | Browse saved pattern collections |
| `save_to_collection` | Create/append to a collection and return bundled `DESIGN_BUNDLE.md` |
| `ingest_url` | Capture any live public URL on demand into Neon + MCP |
| `audit_my_ui` | Closed-loop visual & structural audit with shareable permalink |

---

## Development & Verification

```bash
pnpm install
pnpm run dev
```

Run migrations, capture/seed, or automated E2E verification:
```bash
node scripts/migrate-v2.mjs
node scripts/capture-flagship-batch.mjs
node scripts/seed-500-references.mjs
KEYLINE_BASE_URL=https://ux.ibars.com node scripts/verify-e2e.mjs
```
