import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const envPath = path.resolve(process.cwd(), ".env.local");
for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
  const idx = trimmed.indexOf("=");
  const k = trimmed.slice(0, idx).trim();
  const v = trimmed.slice(idx + 1).trim();
  if (!process.env[k]) process.env[k] = v;
}

const sql = neon(process.env.DATABASE_URL);
const apiKey = process.env.OPENROUTER_API_KEY;

async function enrichOne(bp) {
  const imgPath = path.resolve(process.cwd(), "public", bp.desktop_screenshot_url.replace(/^\//, ""));
  const base64 = fs.existsSync(imgPath)
    ? `data:image/webp;base64,${fs.readFileSync(imgPath).toString("base64")}`
    : null;

  const content = [
    {
      type: "text",
      text: `You are a Principal UX Systems Architect analyzing a REAL captured desktop screenshot of ${bp.source_name} (${bp.source_url}).
Blueprint title: ${bp.title}
Category: ${bp.category}

Inspect the screenshot carefully and produce a specific, deeply accurate executable UX blueprint JSON.
Strict Rules:
- Zero AI-slop buzzwords (never use: seamless, elevate, vibrant, stunning, effortless, unlock, world-class, charming).
- Extract the REAL visual OKLCH color palette directly from the screenshot (Canvas, Surface, Ink, Accent — accurate light/dark lightness!).
- Write a crisp 2-sentence summary grounded in what is actually visible on screen.
- Write concrete, opinionated ux_tradeoffs (when_to_use, breaks_when, conversion_mechanics) specific to ${bp.source_name}.
- Write a specific 6-state matrix (default, empty, loading, error, dialog, mobile_overflow) with tailored behavior, copy_rule, visual_cue, and clean Tailwind skeleton_snippet.
- Write a clean de-branded Tailwind HTML layout_skeleton (15-28 lines) mirroring the real layout geometry visible in the screenshot without proprietary logos or copy.
- Write a crisp ready-to-paste DESIGN.md for coding agents.

Return STRICT JSON only with keys:
summary, ux_tradeoffs, design_tokens, dom_anatomy, layout_skeleton, design_md, states.`,
    },
  ];

  if (base64) {
    content.push({ type: "image_url", image_url: { url: base64 } });
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://ux.ibars.com",
      "X-Title": "Keyline Vision Enricher",
    },
    body: JSON.stringify({
      model: "google/gemini-3.8-flash",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content }],
    }),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }

  const json = await res.json();
  const raw = json.choices?.[0]?.message?.content?.trim() || "";
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleaned);

  await sql`
    UPDATE blueprints SET
      summary = ${parsed.summary || bp.summary},
      ux_tradeoffs = ${JSON.stringify(parsed.ux_tradeoffs || bp.ux_tradeoffs)}::jsonb,
      design_tokens = ${JSON.stringify(parsed.design_tokens || bp.design_tokens)}::jsonb,
      dom_anatomy = ${JSON.stringify(parsed.dom_anatomy || bp.dom_anatomy)}::jsonb,
      layout_skeleton = ${parsed.layout_skeleton || bp.layout_skeleton},
      design_md = ${parsed.design_md || bp.design_md},
      states = ${JSON.stringify(Array.isArray(parsed.states) && parsed.states.length >= 6 ? parsed.states : bp.states)}::jsonb,
      updated_at = NOW()
    WHERE id = ${bp.id}
  `;

  console.log(`✓ Vision-enriched ${bp.id} -> "${(parsed.summary || "").slice(0, 72)}..."`);
}

async function main() {
  const rows = await sql`SELECT * FROM blueprints ORDER BY id ASC`;
  console.log(`Enriching ${rows.length} blueprints in parallel batches of 4...`);
  for (let i = 0; i < rows.length; i += 4) {
    const batch = rows.slice(i, i + 4);
    await Promise.all(
      batch.map((bp) =>
        enrichOne(bp).catch((err) => console.error(`✗ ${bp.id}:`, err.message))
      )
    );
  }
  // Set curated display order via captured_at so flagship AI/SaaS mix appears first
  const order = [
    "cursor-agent-composer",
    "stripe-pricing-matrix",
    "linear-command-workspace",
    "vercel-ai-streaming",
    "calcom-booking-scheduler",
    "supabase-studio-console",
    "posthog-usage-pricing",
    "raycast-command-launcher",
    "resend-dev-sandbox",
    "clerk-auth-components",
    "mintlify-structured-docs",
    "figma-editorial-product",
  ];
  for (let idx = 0; idx < order.length; idx++) {
    const minutesAgo = idx * 5;
    await sql`
      UPDATE blueprints
      SET captured_at = NOW() - (${minutesAgo} * INTERVAL '1 minute')
      WHERE id = ${order[idx]}
    `;
  }
  console.log("Done enriching all blueprints!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
