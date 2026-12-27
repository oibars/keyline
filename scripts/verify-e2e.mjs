import { chromium } from "playwright-core";

const BASE = process.env.KEYLINE_BASE_URL || "https://ux.ibars.com";
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function rpc(method, params = {}) {
  const res = await fetch(`${BASE}/api/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  assert(res.ok, `MCP ${method} HTTP ${res.status}`);
  return res.json();
}

async function main() {
  console.log(`\nRunning Keyline v2 E2E Verification against ${BASE}...\n`);

  // 1. All Web & API Routes return HTTP 200
  const routes = [
    "/",
    "/flows",
    "/flows/flow-ai-agent-approval-loop",
    "/states",
    "/compare",
    "/collections",
    "/ingest",
    "/critique",
    "/mcp",
    "/blueprint/stripe-pricing-matrix",
    "/blueprint/claude-artifact-split-canvas",
    "/api/blueprints?limit=12&stats=1",
    "/api/flows",
    "/api/collections",
    "/api/mcp",
  ];
  for (const r of routes) {
    const res = await fetch(`${BASE}${r}`);
    assert(res.status === 200, `Route ${r} returned ${res.status}`);
    console.log(`  ✓ GET ${r} -> 200`);
  }

  // 2. Verify 500+ Scale & FTS Faceted Filtering
  const bpRes = await (await fetch(`${BASE}/api/blueprints?limit=24&stats=1`)).json();
  assert(bpRes.total >= 500, `Expected >=500 blueprints, got ${bpRes.total}`);
  assert(bpRes.blueprints.length === 24, `Expected 24 paginated items, got ${bpRes.blueprints.length}`);
  console.log(`  ✓ Catalog Scale: ${bpRes.total} blueprints (${bpRes.stats.liveCaptures} live captures, ${bpRes.stats.totalStates} states, ${bpRes.stats.totalFlows} flows)`);

  const ftsRes = await (await fetch(`${BASE}/api/blueprints?q=pricing&theme=dark&limit=10`)).json();
  assert(ftsRes.blueprints.length > 0, "FTS pricing+dark search returned 0 rows");
  assert(ftsRes.blueprints.every((b) => b.theme_mode === "dark"), "Theme filter returned non-dark row");
  console.log(`  ✓ FTS + Facet Filter: pricing+dark -> ${ftsRes.total} matched`);

  // 3. Verify all 10 MCP Tools
  const listRes = await rpc("tools/list");
  const tools = listRes.result.tools.map((t) => t.name);
  assert(tools.length === 10, `Expected 10 MCP tools, got ${tools.length}`);
  console.log(`  ✓ MCP tools/list: ${tools.length} tools (${tools.join(", ")})`);

  const sp = await rpc("tools/call", { name: "search_patterns", arguments: { query: "citation", limit: 3 } });
  assert(sp.result.structuredContent.matched_total >= 1, "MCP search_patterns returned 0");

  const gb = await rpc("tools/call", { name: "get_blueprint", arguments: { id: "claude-artifact-split-canvas", include_exports: true } });
  assert(gb.result.structuredContent.exports.tailwind_v4_css.includes("@theme"), "Missing Tailwind v4 export");

  const sf = await rpc("tools/call", { name: "search_flows", arguments: { query: "onboarding", limit: 3 } });
  assert(sf.result.structuredContent.count >= 1, "MCP search_flows returned 0");

  const gf = await rpc("tools/call", { name: "get_flow", arguments: { id: "flow-ai-agent-approval-loop" } });
  assert(gf.result.structuredContent.steps.length >= 4, "MCP get_flow steps missing");

  const cmp = await rpc("tools/call", { name: "compare_blueprints", arguments: { ids: ["stripe-pricing-matrix", "linear-pricing-tiers"] } });
  assert(cmp.result.structuredContent.blueprints.length === 2, "MCP compare_blueprints failed");

  const cols = await rpc("tools/call", { name: "list_collections", arguments: {} });
  assert(cols.result.structuredContent.count >= 4, "MCP list_collections missing starter collections");

  const sm = await rpc("tools/call", { name: "get_state_matrix", arguments: { state: "empty", limit: 4 } });
  assert(sm.result.structuredContent.count === 4, "MCP get_state_matrix failed");
  console.log(`  ✓ MCP live tool calls verified (search_patterns, get_blueprint, search_flows, get_flow, compare_blueprints, list_collections, get_state_matrix)`);

  // 4. Desktop (1440px) & Phone (390px) Browser QA
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--headless=new", "--disable-features=Glic,GlicWarming", "--no-sandbox"],
  });
  try {
    for (const [label, vp] of [
      ["desktop-1440", { width: 1440, height: 900 }],
      ["mobile-390", { width: 390, height: 844 }],
    ]) {
      const page = await browser.newPage({ viewport: vp });
      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
      const check = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        textWrap: getComputedStyle(document.body).textWrap,
      }));
      assert(check.scrollW <= check.innerW, `${label} horizontal overflow: ${check.scrollW} > ${check.innerW}`);
      assert(check.textWrap === "pretty", `${label} textWrap is ${check.textWrap}`);
      console.log(`  ✓ Browser QA ${label}: scrollW=${check.scrollW}/${check.innerW}, textWrap=${check.textWrap}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }

  console.log("\n✅ ALL KEYLINE V2 E2E CHECKS PASSED!\n");
}

main().catch((err) => {
  console.error("\n❌ E2E FAILED:", err.message);
  process.exit(1);
});
