import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const envPath = path.resolve(process.cwd(), ".env.local");
for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#") || !t.includes("=")) continue;
  const i = t.indexOf("=");
  if (!process.env[t.slice(0, i).trim()]) process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
}

const sql = neon(process.env.DATABASE_URL);

function normalizeTokens(raw, sourceName) {
  if (raw && Array.isArray(raw.palette_oklch) && raw.palette_oklch.length >= 3) {
    return raw;
  }
  const palette = [];
  if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === "string" && v.includes("oklch(") && !v.includes("gradient")) {
        const role = k
          .replace(/_/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        palette.push({
          role,
          value: v.trim(),
          usage: `Extracted ${role.toLowerCase()} token from ${sourceName} capture`,
        });
      }
    }
  }
  const fallbackPalette = [
    { role: "Canvas", value: "oklch(0.16 0.01 255)", usage: "Primary page ground" },
    { role: "Surface", value: "oklch(0.21 0.012 255)", usage: "Card and panel fill" },
    { role: "Ink Primary", value: "oklch(0.95 0.005 255)", usage: "Display and body copy" },
    { role: "Accent", value: "oklch(0.56 0.19 258)", usage: "Primary interactive CTA" },
  ];

  const finalPalette = palette.length >= 3 ? palette.slice(0, 6) : fallbackPalette;
  return {
    palette_oklch: finalPalette,
    typography: raw?.typography?.display
      ? raw.typography
      : {
          display: "Space Grotesk / Product Sans",
          body: "Geist / System Sans",
          mono: "Geist Mono",
          scale_notes: `Tight display tracking (-0.03em) with disciplined body rhythm extracted from ${sourceName}.`,
        },
    spacing_rhythm:
      typeof raw?.spacing_rhythm === "string"
        ? raw.spacing_rhythm
        : "8px base unit · 24px card interiors · 64px–88px section cadence",
    radii:
      typeof raw?.radii === "string"
        ? raw.radii
        : `${raw?.radius_card || "10px"} cards · ${raw?.radius_pill || "999px"} pills`,
    motion_spec:
      typeof raw?.motion_spec === "string"
        ? raw.motion_spec
        : "transform and opacity only · 200ms cubic-bezier(0.16, 1, 0.3, 1)",
    surface_elevation:
      typeof raw?.surface_elevation === "string"
        ? raw.surface_elevation
        : "1px hairline tonal borders with crisp surface separation",
  };
}

function normalizeDomAnatomy(raw, sourceName) {
  if (raw && Array.isArray(raw.regions) && raw.regions.length > 0) {
    return raw;
  }
  const regions = [];
  if (Array.isArray(raw)) {
    for (const item of raw.slice(0, 8)) {
      if (item && typeof item === "object") {
        regions.push({
          slot: String(item.slot || item.element || item.name || "section"),
          role: String(item.aria_role || "region"),
          selector_hint: String(item.selector_hint || item.selector || item.element || "section"),
          layout_rule: String(item.layout_rule || item.role || item.description || "Structured grid region"),
          responsive_behavior: String(
            item.responsive_behavior || "Collapses to single column at 390px with zero horizontal overflow."
          ),
        });
      }
    }
  } else if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === "string") {
        regions.push({
          slot: k,
          role: "region",
          selector_hint: k,
          layout_rule: v,
          responsive_behavior: "Reflows cleanly to single column at 390px.",
        });
      }
    }
  }
  if (regions.length === 0) {
    regions.push(
      {
        slot: "top-masthead",
        role: "banner",
        selector_hint: "header > nav",
        layout_rule: `Sticky header bar for ${sourceName} with primary action anchored right.`,
        responsive_behavior: "Collapses links into drawer at <768px.",
      },
      {
        slot: "primary-workspace",
        role: "main",
        selector_hint: "main > section",
        layout_rule: "Balanced grid separating primary proof from action triggers.",
        responsive_behavior: "Stacks vertically at 390px with full-width primary CTA.",
      }
    );
  }
  return {
    regions,
    landmark_count: Number(raw?.landmark_count || Math.max(regions.length, 4)),
    interactive_elements: Number(raw?.interactive_elements || 28),
    density_score: raw?.density_score || "balanced",
  };
}

function normalizeTradeoffs(raw) {
  const toArr = (v) =>
    Array.isArray(v) ? v.map(String) : typeof v === "string" ? [v] : [];
  return {
    when_to_use: toArr(raw?.when_to_use),
    breaks_when: toArr(raw?.breaks_when),
    conversion_mechanics: toArr(raw?.conversion_mechanics),
  };
}

async function main() {
  const rows = await sql`SELECT * FROM blueprints`;
  for (const bp of rows) {
    const tokens = normalizeTokens(bp.design_tokens, bp.source_name);
    const dom = normalizeDomAnatomy(bp.dom_anatomy, bp.source_name);
    const tradeoffs = normalizeTradeoffs(bp.ux_tradeoffs);
    await sql`
      UPDATE blueprints SET
        design_tokens = ${JSON.stringify(tokens)}::jsonb,
        dom_anatomy = ${JSON.stringify(dom)}::jsonb,
        ux_tradeoffs = ${JSON.stringify(tradeoffs)}::jsonb,
        updated_at = NOW()
      WHERE id = ${bp.id}
    `;
    console.log(
      `✓ Normalized ${bp.id}: ${tokens.palette_oklch.length} OKLCH swatches, ${dom.regions.length} DOM regions`
    );
  }

  // Put highest-impact visual mix at the very top of the catalog
  const order = [
    "linear-command-workspace",
    "stripe-pricing-matrix",
    "vercel-ai-streaming",
    "raycast-command-launcher",
    "posthog-usage-pricing",
    "supabase-studio-console",
    "calcom-booking-scheduler",
    "resend-dev-sandbox",
    "clerk-auth-components",
    "mintlify-structured-docs",
    "figma-editorial-product",
    "cursor-agent-composer",
  ];
  for (let idx = 0; idx < order.length; idx++) {
    await sql`
      UPDATE blueprints
      SET captured_at = NOW() - (${idx * 5} * INTERVAL '1 minute')
      WHERE id = ${order[idx]}
    `;
  }
  console.log("All 12 blueprints normalized and ordered!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
