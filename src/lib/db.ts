import { neon } from "@neondatabase/serverless";
import type {
  Blueprint,
  BlueprintCategory,
  CritiqueRecord,
  StateSpec,
  UiStateKey,
} from "./types";

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(url);
}

function normalizeBlueprint(row: Record<string, unknown>): Blueprint {
  return {
    id: String(row.id),
    title: String(row.title),
    source_name: String(row.source_name),
    source_url: String(row.source_url),
    category: String(row.category) as BlueprintCategory,
    platform: (row.platform === "mobile-web" ? "mobile-web" : "web"),
    summary: String(row.summary),
    ux_tradeoffs: (row.ux_tradeoffs as Blueprint["ux_tradeoffs"]) ?? {
      when_to_use: [],
      breaks_when: [],
      conversion_mechanics: [],
    },
    design_tokens: (row.design_tokens as Blueprint["design_tokens"]) ?? {
      palette_oklch: [],
      typography: { display: "", body: "", mono: "", scale_notes: "" },
      spacing_rhythm: "",
      radii: "",
      motion_spec: "",
      surface_elevation: "",
    },
    dom_anatomy: (row.dom_anatomy as Blueprint["dom_anatomy"]) ?? {
      regions: [],
      landmark_count: 0,
      interactive_elements: 0,
      density_score: "balanced",
    },
    layout_skeleton: String(row.layout_skeleton ?? ""),
    design_md: String(row.design_md ?? ""),
    desktop_screenshot_url: String(row.desktop_screenshot_url ?? ""),
    mobile_screenshot_url: String(row.mobile_screenshot_url ?? ""),
    states: Array.isArray(row.states) ? (row.states as StateSpec[]) : [],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    is_public: Boolean(row.is_public ?? true),
    captured_at: String(row.captured_at ?? new Date().toISOString()),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

export async function listBlueprints(filters?: {
  q?: string;
  category?: string;
  state?: string;
  limit?: number;
}): Promise<Blueprint[]> {
  const sql = getSql();
  const limit = Math.min(Math.max(filters?.limit ?? 50, 1), 100);
  const q = filters?.q?.trim() ?? "";
  const category = filters?.category?.trim() ?? "";
  const state = filters?.state?.trim() ?? "";

  const rows = await sql`
    SELECT *
    FROM blueprints
    WHERE is_public = true
      AND (${category} = '' OR category = ${category})
      AND (
        ${q} = ''
        OR title ILIKE ${"%" + q + "%"}
        OR source_name ILIKE ${"%" + q + "%"}
        OR summary ILIKE ${"%" + q + "%"}
        OR EXISTS (
          SELECT 1 FROM unnest(tags) AS t WHERE t ILIKE ${"%" + q + "%"}
        )
      )
      AND (
        ${state} = ''
        OR EXISTS (
          SELECT 1 FROM jsonb_array_elements(states) AS s WHERE s->>'state' = ${state}
        )
      )
    ORDER BY captured_at DESC, created_at DESC
    LIMIT ${limit}
  `;

  return rows.map((r) => normalizeBlueprint(r as Record<string, unknown>));
}

export async function getBlueprintById(id: string): Promise<Blueprint | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM blueprints WHERE id = ${id} LIMIT 1
  `;
  if (!rows.length) return null;
  return normalizeBlueprint(rows[0] as Record<string, unknown>);
}

export async function getBlueprintsByIds(ids: string[]): Promise<Blueprint[]> {
  if (!ids.length) return [];
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM blueprints WHERE id = ANY(${ids})
  `;
  return rows.map((r) => normalizeBlueprint(r as Record<string, unknown>));
}

export async function upsertBlueprint(bp: Omit<Blueprint, "created_at" | "updated_at">): Promise<Blueprint> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO blueprints (
      id, title, source_name, source_url, category, platform, summary,
      ux_tradeoffs, design_tokens, dom_anatomy, layout_skeleton, design_md,
      desktop_screenshot_url, mobile_screenshot_url, states, tags, is_public, captured_at, updated_at
    ) VALUES (
      ${bp.id},
      ${bp.title},
      ${bp.source_name},
      ${bp.source_url},
      ${bp.category},
      ${bp.platform},
      ${bp.summary},
      ${JSON.stringify(bp.ux_tradeoffs)}::jsonb,
      ${JSON.stringify(bp.design_tokens)}::jsonb,
      ${JSON.stringify(bp.dom_anatomy)}::jsonb,
      ${bp.layout_skeleton},
      ${bp.design_md},
      ${bp.desktop_screenshot_url},
      ${bp.mobile_screenshot_url},
      ${JSON.stringify(bp.states)}::jsonb,
      ${bp.tags},
      ${bp.is_public},
      ${bp.captured_at}::timestamptz,
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      source_name = EXCLUDED.source_name,
      source_url = EXCLUDED.source_url,
      category = EXCLUDED.category,
      platform = EXCLUDED.platform,
      summary = EXCLUDED.summary,
      ux_tradeoffs = EXCLUDED.ux_tradeoffs,
      design_tokens = EXCLUDED.design_tokens,
      dom_anatomy = EXCLUDED.dom_anatomy,
      layout_skeleton = EXCLUDED.layout_skeleton,
      design_md = EXCLUDED.design_md,
      desktop_screenshot_url = EXCLUDED.desktop_screenshot_url,
      mobile_screenshot_url = EXCLUDED.mobile_screenshot_url,
      states = EXCLUDED.states,
      tags = EXCLUDED.tags,
      is_public = EXCLUDED.is_public,
      captured_at = EXCLUDED.captured_at,
      updated_at = NOW()
    RETURNING *
  `;
  return normalizeBlueprint(rows[0] as Record<string, unknown>);
}

export async function getStateMatrixEntries(
  stateKey: UiStateKey,
  category?: string,
  limit = 20
): Promise<Array<{
  blueprint_id: string;
  title: string;
  source_name: string;
  category: BlueprintCategory;
  desktop_screenshot_url: string;
  mobile_screenshot_url: string;
  spec: StateSpec;
}>> {
  const blueprints = await listBlueprints({ category, state: stateKey, limit });
  const results: Array<{
    blueprint_id: string;
    title: string;
    source_name: string;
    category: BlueprintCategory;
    desktop_screenshot_url: string;
    mobile_screenshot_url: string;
    spec: StateSpec;
  }> = [];

  for (const bp of blueprints) {
    const spec = bp.states.find((s) => s.state === stateKey);
    if (spec) {
      results.push({
        blueprint_id: bp.id,
        title: bp.title,
        source_name: bp.source_name,
        category: bp.category,
        desktop_screenshot_url: bp.desktop_screenshot_url,
        mobile_screenshot_url: bp.mobile_screenshot_url,
        spec,
      });
    }
  }
  return results;
}

export async function createCritique(
  record: Omit<CritiqueRecord, "created_at">
): Promise<CritiqueRecord> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO critiques (
      id, target_url, target_label, reference_ids, score, summary, findings
    ) VALUES (
      ${record.id},
      ${record.target_url},
      ${record.target_label},
      ${record.reference_ids},
      ${record.score},
      ${record.summary},
      ${JSON.stringify(record.findings)}::jsonb
    )
    RETURNING *
  `;
  const row = rows[0] as Record<string, unknown>;
  return {
    id: String(row.id),
    target_url: row.target_url ? String(row.target_url) : null,
    target_label: String(row.target_label),
    reference_ids: Array.isArray(row.reference_ids) ? (row.reference_ids as string[]) : [],
    score: Number(row.score),
    summary: String(row.summary),
    findings: Array.isArray(row.findings) ? (row.findings as CritiqueRecord["findings"]) : [],
    created_at: String(row.created_at),
  };
}

export async function listCritiques(limit = 12): Promise<CritiqueRecord[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM critiques ORDER BY created_at DESC LIMIT ${limit}
  `;
  return rows.map((row) => ({
    id: String(row.id),
    target_url: row.target_url ? String(row.target_url) : null,
    target_label: String(row.target_label),
    reference_ids: Array.isArray(row.reference_ids) ? (row.reference_ids as string[]) : [],
    score: Number(row.score),
    summary: String(row.summary),
    findings: Array.isArray(row.findings) ? (row.findings as CritiqueRecord["findings"]) : [],
    created_at: String(row.created_at),
  }));
}

export async function getCatalogStats(): Promise<{
  totalBlueprints: number;
  totalStates: number;
  totalCritiques: number;
  categoryCounts: Record<string, number>;
}> {
  const sql = getSql();
  const [bpRows, critRows, catRows] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count, COALESCE(SUM(jsonb_array_length(states)), 0)::int AS states FROM blueprints WHERE is_public = true`,
    sql`SELECT COUNT(*)::int AS count FROM critiques`,
    sql`SELECT category, COUNT(*)::int AS count FROM blueprints WHERE is_public = true GROUP BY category`,
  ]);

  const categoryCounts: Record<string, number> = {};
  for (const row of catRows) {
    categoryCounts[String(row.category)] = Number(row.count);
  }

  return {
    totalBlueprints: Number(bpRows[0]?.count ?? 0),
    totalStates: Number(bpRows[0]?.states ?? 0),
    totalCritiques: Number(critRows[0]?.count ?? 0),
    categoryCounts,
  };
}
