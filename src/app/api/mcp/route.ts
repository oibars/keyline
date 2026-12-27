import { NextRequest, NextResponse } from "next/server";
import { handleMcpRpc, MCP_TOOLS } from "@/lib/mcp";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      name: "keyline-ux-mcp",
      version: "2.0.0",
      transport: "streamable-http",
      endpoint: "https://ux.ibars.com/api/mcp",
      tool_count: MCP_TOOLS.length,
      tools: MCP_TOOLS.map((t) => ({ name: t.name, description: t.description })),
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (Array.isArray(body)) {
      const results = await Promise.all(body.map((item) => handleMcpRpc(item)));
      return NextResponse.json(results, { headers: CORS_HEADERS });
    }
    const result = await handleMcpRpc(body);
    return NextResponse.json(result, { headers: CORS_HEADERS });
  } catch (err) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32700,
          message: err instanceof Error ? err.message : "Invalid JSON-RPC payload",
        },
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
