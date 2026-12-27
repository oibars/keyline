import {
  addBlueprintToCollection,
  createCollection,
  getBlueprintById,
  getBlueprintsByIds,
  getCatalogStats,
  getFlowById,
  getStateMatrixEntries,
  listCollections,
  listFlows,
  queryBlueprints,
} from "./db";
import { ingestLiveUrl } from "./ingest";
import { runUiCritique } from "./critique";
import {
  exportCollectionBundleMd,
  exportShadcnCss,
  exportTailwindV4Css,
  exportW3cTokensJson,
} from "./token-export";
import type { BlueprintCategory, UiStateKey } from "./types";

const PROTOCOL_VERSION = "2025-03-26";

export const MCP_TOOLS = [
  {
    name: "search_patterns",
    description:
      "Full-text & multi-faceted search across Keyline's 1,800+ executable UX blueprint library. Filter by natural-language intent, category, UI state, theme_mode (light/dark), industry, density, or live captures.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query (e.g., 'agent tool stream', 'pricing slider', 'wire approval')." },
        category: {
          type: "string",
          enum: [
            "ai-agentic",
            "saas-dashboard",
            "pricing-conversion",
            "onboarding-flow",
            "navigation-command",
            "booking-intake",
            "developer-docs",
            "fintech-billing",
            "data-tables",
            "forms-settings",
            "mobile-patterns",
            "editorial-landing",
          ],
        },
        state: { type: "string", enum: ["default", "empty", "loading", "error", "dialog", "mobile_overflow"] },
        theme: { type: "string", enum: ["light", "dark"] },
        industry: { type: "string", description: "Optional industry filter (e.g. 'AI & Agents', 'Fintech & Payments', 'Developer Tools')." },
        capture_type: { type: "string", enum: ["all", "live", "blueprint"] },
        limit: { type: "number", description: "Max results (default 8, max 30)." },
        offset: { type: "number", description: "Pagination offset (default 0)." },
      },
    },
  },
  {
    name: "get_blueprint",
    description:
      "Fetch the complete executable UX blueprint packet for a blueprint ID: dual-viewport capture/archetype, OKLCH design tokens, DOM anatomy, full 6-state matrix, layout skeleton, DESIGN.md, and Tailwind v4 / Shadcn / W3C token exports.",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: { type: "string", description: "Blueprint ID from search_patterns." },
        include_exports: { type: "boolean", description: "Include Tailwind v4 CSS, Shadcn CSS, and W3C JSON exports (default true)." },
      },
    },
  },
  {
    name: "get_state_matrix",
    description:
      "Compare how multiple production apps handle a specific tricky UI state (empty, loading, error, dialog, mobile_overflow) side-by-side with copy rules and drop-in code snippets.",
    inputSchema: {
      type: "object",
      required: ["state"],
      properties: {
        state: { type: "string", enum: ["default", "empty", "loading", "error", "dialog", "mobile_overflow"] },
        category: { type: "string" },
        limit: { type: "number", description: "Max apps to compare (default 8)." },
      },
    },
  },
  {
    name: "search_flows",
    description:
      "Search Keyline's multi-screen end-to-end UX User Flows (onboarding, AI approval loops, billing upgrades, booking/reschedule, dunning recovery, enterprise SSO, express checkout).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        category: { type: "string" },
        limit: { type: "number" },
      },
    },
  },
  {
    name: "get_flow",
    description:
      "Retrieve a complete step-by-step multi-screen user flow with per-step user goals, system responses, UI elements, and drop-off friction mitigations.",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: { type: "string", description: "Flow ID from search_flows." },
      },
    },
  },
  {
    name: "compare_blueprints",
    description:
      "Compare 2 to 3 blueprints head-to-head across OKLCH color palettes, typography, density, UX tradeoffs, and 6-state coverage to guide an AI design decision.",
    inputSchema: {
      type: "object",
      required: ["ids"],
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "2 to 3 blueprint IDs to compare." },
      },
    },
  },
  {
    name: "list_collections",
    description:
      "List curated and user-saved Keyline pattern collections along with their blueprint IDs.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "save_to_collection",
    description:
      "Create or append a blueprint to a named Keyline collection and optionally return the combined multi-blueprint DESIGN_BUNDLE.md.",
    inputSchema: {
      type: "object",
      required: ["collection_id", "blueprint_id"],
      properties: {
        collection_id: { type: "string", description: "Slug ID of collection (created automatically if new)." },
        collection_name: { type: "string", description: "Display name when creating a new collection." },
        blueprint_id: { type: "string", description: "Blueprint ID to bookmark into the collection." },
        note: { type: "string", description: "Optional design note explaining why this pattern was chosen." },
      },
    },
  },
  {
    name: "ingest_url",
    description:
      "Capture any live public URL on demand, extract DOM anatomy, OKLCH tokens, 6-state matrix, and DESIGN.md, save it to Keyline, and return the executable blueprint immediately.",
    inputSchema: {
      type: "object",
      required: ["url"],
      properties: {
        url: { type: "string", description: "Public https:// URL to ingest." },
        category: { type: "string" },
        note: { type: "string" },
      },
    },
  },
  {
    name: "audit_my_ui",
    description:
      "Closed-loop visual and structural critique: compare a live URL or screenshot data URL against Keyline reference blueprints and receive prioritized CSS/Tailwind/UX fixes plus a shareable critique permalink.",
    inputSchema: {
      type: "object",
      properties: {
        target_url: { type: "string" },
        image_data_url: { type: "string" },
        reference_ids: { type: "array", items: { type: "string" } },
        intent: { type: "string" },
      },
    },
  },
];

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

export async function handleMcpRpc(body: JsonRpcRequest) {
  const id = body.id ?? null;
  const method = body.method ?? "";
  const params = body.params ?? {};

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "keyline-ux-mcp", version: "2.0.0" },
        instructions:
          "Keyline v2 MCP: search_patterns or search_flows -> compare_blueprints / get_blueprint -> build with 6 states + OKLCH tokens -> audit_my_ui.",
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const toolName = String(params.name ?? "");
    const args = (params.arguments as Record<string, unknown>) ?? {};

    try {
      let data: unknown;

      if (toolName === "search_patterns") {
        const [{ blueprints, total, limit, offset }, stats] = await Promise.all([
          queryBlueprints({
            q: typeof args.query === "string" ? args.query : "",
            category: typeof args.category === "string" ? args.category : "",
            state: typeof args.state === "string" ? args.state : "",
            theme: typeof args.theme === "string" ? args.theme : "",
            industry: typeof args.industry === "string" ? args.industry : "",
            captureType:
              args.capture_type === "live" || args.capture_type === "blueprint"
                ? args.capture_type
                : "all",
            limit: typeof args.limit === "number" ? Math.min(args.limit, 30) : 8,
            offset: typeof args.offset === "number" ? args.offset : 0,
          }),
          getCatalogStats(),
        ]);
        data = {
          catalog_total: stats.totalBlueprints,
          matched_total: total,
          limit,
          offset,
          blueprints: blueprints.map((bp) => ({
            id: bp.id,
            title: bp.title,
            source_name: bp.source_name,
            category: bp.category,
            industry: bp.industry,
            theme_mode: bp.theme_mode,
            density: bp.dom_anatomy.density_score,
            has_live_capture: bp.has_live_capture,
            summary: bp.summary,
            ux_tradeoffs: bp.ux_tradeoffs,
            state_count: bp.states.length,
            inspect_url: `https://ux.ibars.com/blueprint/${bp.id}`,
            tags: bp.tags,
          })),
        };
      } else if (toolName === "get_blueprint") {
        const bpId = String(args.id ?? "").trim();
        const bp = await getBlueprintById(bpId);
        if (!bp) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: `Blueprint not found: ${bpId}` }],
            },
          };
        }
        const includeExports = args.include_exports !== false;
        data = includeExports
          ? {
              ...bp,
              exports: {
                tailwind_v4_css: exportTailwindV4Css(bp),
                shadcn_css: exportShadcnCss(bp),
                w3c_tokens_json: exportW3cTokensJson(bp),
              },
            }
          : bp;
      } else if (toolName === "get_state_matrix") {
        const stateKey = String(args.state ?? "empty") as UiStateKey;
        const entries = await getStateMatrixEntries(
          stateKey,
          typeof args.category === "string" ? args.category : undefined,
          typeof args.limit === "number" ? args.limit : 8
        );
        data = { state: stateKey, count: entries.length, entries };
      } else if (toolName === "search_flows") {
        const flows = await listFlows({
          q: typeof args.query === "string" ? args.query : "",
          category: typeof args.category === "string" ? args.category : "",
          limit: typeof args.limit === "number" ? args.limit : 12,
        });
        data = {
          count: flows.length,
          flows: flows.map((f) => ({
            id: f.id,
            title: f.title,
            source_name: f.source_name,
            category: f.category,
            industry: f.industry,
            step_count: f.step_count,
            summary: f.summary,
            inspect_url: `https://ux.ibars.com/flows/${f.id}`,
          })),
        };
      } else if (toolName === "get_flow") {
        const flowId = String(args.id ?? "").trim();
        const flow = await getFlowById(flowId);
        if (!flow) {
          return {
            jsonrpc: "2.0",
            id,
            result: { isError: true, content: [{ type: "text", text: `Flow not found: ${flowId}` }] },
          };
        }
        data = flow;
      } else if (toolName === "compare_blueprints") {
        const ids = Array.isArray(args.ids) ? (args.ids as string[]).slice(0, 3) : [];
        const bps = await getBlueprintsByIds(ids);
        if (bps.length < 2) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: "Provide at least 2 valid blueprint IDs to compare." }],
            },
          };
        }
        data = {
          compare_url: `https://ux.ibars.com/compare?ids=${bps.map((b) => b.id).join(",")}`,
          blueprints: bps.map((b) => ({
            id: b.id,
            title: b.title,
            source_name: b.source_name,
            category: b.category,
            theme_mode: b.theme_mode,
            density: b.dom_anatomy.density_score,
            palette_oklch: b.design_tokens.palette_oklch,
            typography: b.design_tokens.typography,
            ux_tradeoffs: b.ux_tradeoffs,
            states: b.states.map((s) => ({ state: s.state, behavior: s.behavior, copy_rule: s.copy_rule })),
          })),
        };
      } else if (toolName === "list_collections") {
        const collections = await listCollections();
        data = { count: collections.length, collections };
      } else if (toolName === "save_to_collection") {
        const colId = String(args.collection_id ?? "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
        const bpId = String(args.blueprint_id ?? "").trim();
        const bp = await getBlueprintById(bpId);
        if (!bp) {
          return {
            jsonrpc: "2.0",
            id,
            result: { isError: true, content: [{ type: "text", text: `Blueprint not found: ${bpId}` }] },
          };
        }
        const existingCols = await listCollections();
        if (!existingCols.some((c) => c.id === colId)) {
          await createCollection({
            id: colId,
            name: typeof args.collection_name === "string" && args.collection_name.trim() ? args.collection_name.trim() : colId,
            description: "Created via Keyline MCP",
          });
        }
        await addBlueprintToCollection(colId, bpId, typeof args.note === "string" ? args.note : "");
        const updated = (await listCollections()).find((c) => c.id === colId);
        const items = updated ? await getBlueprintsByIds(updated.blueprint_ids) : [bp];
        data = {
          saved: true,
          collection: updated,
          bundle_design_md: exportCollectionBundleMd(
            updated?.name ?? colId,
            updated?.description ?? "",
            items
          ),
        };
      } else if (toolName === "ingest_url") {
        const url = String(args.url ?? "").trim();
        const created = await ingestLiveUrl({
          url,
          category: typeof args.category === "string" ? (args.category as BlueprintCategory) : undefined,
          note: typeof args.note === "string" ? args.note : undefined,
        });
        data = {
          ingested: true,
          inspect_url: `https://ux.ibars.com/blueprint/${created.id}`,
          blueprint: created,
        };
      } else if (toolName === "audit_my_ui") {
        const critique = await runUiCritique({
          targetUrl: typeof args.target_url === "string" ? args.target_url : undefined,
          imageDataUrl: typeof args.image_data_url === "string" ? args.image_data_url : undefined,
          referenceIds: Array.isArray(args.reference_ids) ? (args.reference_ids as string[]) : undefined,
          intent: typeof args.intent === "string" ? args.intent : undefined,
        });
        data = {
          ...critique,
          permalink: `https://ux.ibars.com/critique/${critique.id}`,
        };
      } else {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` },
        };
      }

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : "Tool execution failed." }],
        },
      };
    }
  }

  return {
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}
