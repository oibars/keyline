import {
  getBlueprintById,
  getCatalogStats,
  getStateMatrixEntries,
  listBlueprints,
} from "./db";
import { ingestLiveUrl } from "./ingest";
import { runUiCritique } from "./critique";
import type { BlueprintCategory, UiStateKey } from "./types";

const PROTOCOL_VERSION = "2025-03-26";

export const MCP_TOOLS = [
  {
    name: "search_patterns",
    description:
      "Search Keyline's executable UX blueprint library by intent, category, or UI state. Returns ranked production references with UX tradeoffs, OKLCH token summaries, and screenshot URLs.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Natural-language search query (e.g., 'agent tool call stream', 'saas pricing toggle', 'booking calendar').",
        },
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
            "editorial-landing",
          ],
          description: "Optional category filter.",
        },
        state: {
          type: "string",
          enum: ["default", "empty", "loading", "error", "dialog", "mobile_overflow"],
          description: "Optional UI state filter.",
        },
        limit: {
          type: "number",
          description: "Max results to return (default 6, max 20).",
        },
      },
    },
  },
  {
    name: "get_blueprint",
    description:
      "Fetch the complete executable UX blueprint packet for a specific ID: desktop/mobile screenshots, OKLCH design tokens, DOM/ARIA anatomy, full 6-state matrix, de-branded Tailwind layout skeleton, and ready-to-paste DESIGN.md.",
    inputSchema: {
      type: "object",
      required: ["id"],
      properties: {
        id: {
          type: "string",
          description: "Blueprint slug ID from search_patterns.",
        },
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
        state: {
          type: "string",
          enum: ["default", "empty", "loading", "error", "dialog", "mobile_overflow"],
          description: "The UI state to inspect across products.",
        },
        category: {
          type: "string",
          description: "Optional category filter.",
        },
        limit: {
          type: "number",
          description: "Max apps to compare (default 8).",
        },
      },
    },
  },
  {
    name: "ingest_url",
    description:
      "Capture any live public URL on demand, extract its DOM anatomy, OKLCH tokens, 6-state matrix, and DESIGN.md, save it to Keyline, and return the new executable blueprint immediately.",
    inputSchema: {
      type: "object",
      required: ["url"],
      properties: {
        url: {
          type: "string",
          description: "Public https:// URL to ingest.",
        },
        category: {
          type: "string",
          description: "Optional UX category hint.",
        },
        note: {
          type: "string",
          description: "Optional focus note (e.g. 'focus on pricing table and mobile nav').",
        },
      },
    },
  },
  {
    name: "audit_my_ui",
    description:
      "Closed-loop visual and structural critique: compare a live URL or screenshot data URL against Keyline reference blueprints and receive prioritized CSS/Tailwind/UX fixes across hierarchy, spacing, contrast, type wrap, states, and mobile.",
    inputSchema: {
      type: "object",
      properties: {
        target_url: {
          type: "string",
          description: "Live public URL of the UI to audit.",
        },
        image_data_url: {
          type: "string",
          description: "Optional base64 data:image/... screenshot to critique visually.",
        },
        reference_ids: {
          type: "array",
          items: { type: "string" },
          description: "Optional Keyline blueprint IDs to benchmark against.",
        },
        intent: {
          type: "string",
          description: "What this screen is trying to accomplish.",
        },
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
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: {
          name: "keyline-ux-mcp",
          version: "1.0.0",
        },
        instructions:
          "Use Keyline before building or redesigning any UI: search_patterns -> get_blueprint -> build -> audit_my_ui.",
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return {
      jsonrpc: "2.0",
      id,
      result: { tools: MCP_TOOLS },
    };
  }

  if (method === "tools/call") {
    const toolName = String(params.name ?? "");
    const args = (params.arguments as Record<string, unknown>) ?? {};

    try {
      let data: unknown;

      if (toolName === "search_patterns") {
        const blueprints = await listBlueprints({
          q: typeof args.query === "string" ? args.query : "",
          category: typeof args.category === "string" ? args.category : "",
          state: typeof args.state === "string" ? args.state : "",
          limit: typeof args.limit === "number" ? args.limit : 6,
        });
        const stats = await getCatalogStats();
        data = {
          catalog_total: stats.totalBlueprints,
          returned: blueprints.length,
          blueprints: blueprints.map((bp) => ({
            id: bp.id,
            title: bp.title,
            source_name: bp.source_name,
            source_url: bp.source_url,
            category: bp.category,
            summary: bp.summary,
            ux_tradeoffs: bp.ux_tradeoffs,
            state_count: bp.states.length,
            desktop_screenshot_url: bp.desktop_screenshot_url,
            mobile_screenshot_url: bp.mobile_screenshot_url,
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
        data = bp;
      } else if (toolName === "get_state_matrix") {
        const stateKey = String(args.state ?? "empty") as UiStateKey;
        const entries = await getStateMatrixEntries(
          stateKey,
          typeof args.category === "string" ? args.category : undefined,
          typeof args.limit === "number" ? args.limit : 8
        );
        data = { state: stateKey, count: entries.length, entries };
      } else if (toolName === "ingest_url") {
        const url = String(args.url ?? "").trim();
        const created = await ingestLiveUrl({
          url,
          category:
            typeof args.category === "string"
              ? (args.category as BlueprintCategory)
              : undefined,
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
          imageDataUrl:
            typeof args.image_data_url === "string" ? args.image_data_url : undefined,
          referenceIds: Array.isArray(args.reference_ids)
            ? (args.reference_ids as string[])
            : undefined,
          intent: typeof args.intent === "string" ? args.intent : undefined,
        });
        data = critique;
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
          content: [
            {
              type: "text",
              text: err instanceof Error ? err.message : "Tool execution failed.",
            },
          ],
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
