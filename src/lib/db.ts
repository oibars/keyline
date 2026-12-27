import { neon } from "@neondatabase/serverless";
import type {
  Blueprint,
  BlueprintCategory,
  CatalogQueryFilters,
  CollectionRecord,
  CritiqueRecord,
  LayoutArchetype,
  StateSpec,
  UiStateKey,
  UserFlow,
} from "./types";

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(url);
}

export function normalizeBlueprint(row: Record<string, unknown>): Blueprint {
  const rawTokens = (row.design_tokens as Record<string, unknown>) ?? {};
  const palette = Array.isArray(rawTokens.palette_oklch)
    ? (rawTokens.palette_oklch as Blueprint["design_tokens"]["palette_oklch"])
    : [];

  const rawDom = (row.dom_anatomy as Record<string, unknown>) ?? {};
  const regions = Array.isArray(rawDom.regions)
    ? (rawDom.regions as Blueprint["dom_anatomy"]["regions"])
    : [];

  return {
    id: String(row.id),
    title: String(row.title),
    source_name: String(row.source_name),
    source_url: String(row.source_url),
    category: String(row.category) as BlueprintCategory,
    platform: row.platform === "mobile-web" ? "mobile-web" : "web",
    summary: String(row.summary),
    ux_tradeoffs: (row.ux_tradeoffs as Blueprint["ux_tradeoffs"]) ?? {
      when_to_use: [],
      breaks_when: [],
      conversion_mechanics: [],
    },
    design_tokens: {
      palette_oklch: palette,
      typography: (rawTokens.typography as Blueprint["design_tokens"]["typography"]) ?? {
        display: "Space Grotesk",
        body: "Geist",
        mono: "Geist Mono",
        scale_notes: "",
      },
      spacing_rhythm: String(rawTokens.spacing_rhythm ?? ""),
      radii: String(rawTokens.radii ?? ""),
      motion_spec: String(rawTokens.motion_spec ?? ""),
      surface_elevation: String(rawTokens.surface_elevation ?? ""),
    },
    dom_anatomy: {
      regions,
      landmark_count: Number(rawDom.landmark_count ?? regions.length),
      interactive_elements: Number(rawDom.interactive_elements ?? 24),
      density_score:
        rawDom.density_score === "compact" || rawDom.density_score === "spacious"
          ? rawDom.density_score
          : "balanced",
    },
    layout_skeleton: String(row.layout_skeleton ?? ""),
    design_md: String(row.design_md ?? ""),
    desktop_screenshot_url: String(row.desktop_screenshot_url ?? ""),
    mobile_screenshot_url: String(row.mobile_screenshot_url ?? ""),
    states: Array.isArray(row.states) ? (row.states as StateSpec[]) : [],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    is_public: Boolean(row.is_public ?? true),
    theme_mode: row.theme_mode === "light" ? "light" : "dark",
    industry: String(row.industry ?? "Developer Tools"),
    layout_archetype: (String(row.layout_archetype ?? "split-hero") as LayoutArchetype),
    has_live_capture: Boolean(row.has_live_capture ?? false),
    quality_score: Number(row.quality_score ?? 90),
    captured_at: String(row.captured_at ?? new Date().toISOString()),
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

export async function queryBlueprints(filters?: CatalogQueryFilters): Promise<{
  blueprints: Blueprint[];
  total: number;
  limit: number;
  offset: number;
}> {
  const sql = getSql();
  const limit = Math.min(Math.max(Number(filters?.limit ?? 24), 1), 100);
  const offset = Math.max(Number(filters?.offset ?? 0), 0);
  const q = filters?.q?.trim() ?? "";
  const category = filters?.category && filters.category !== "all" ? filters.category.trim() : "";
  const state = filters?.state && filters.state !== "all" ? filters.state.trim() : "";
  const theme = filters?.theme && filters.theme !== "all" ? filters.theme.trim() : "";
  const industry = filters?.industry && filters.industry !== "all" ? filters.industry.trim() : "";
  const density = filters?.density && filters.density !== "all" ? filters.density.trim() : "";
  const captureType = filters?.captureType ?? "all";
  const sort = filters?.sort ?? "featured";

  const [rows, countRows] = await Promise.all([
    sql`
      SELECT *
      FROM blueprints
      WHERE is_public = true
        AND (${category} = '' OR category = ${category})
        AND (${theme} = '' OR theme_mode = ${theme})
        AND (${industry} = '' OR industry = ${industry})
        AND (${density} = '' OR dom_anatomy->>'density_score' = ${density})
        AND (
          ${captureType} = 'all'
          OR (${captureType} = 'live' AND has_live_capture = true)
          OR (${captureType} = 'blueprint' AND has_live_capture = false)
        )
        AND (
          ${q} = ''
          OR search_vector @@ websearch_to_tsquery('english', ${q})
          OR title ILIKE ${"%" + q + "%"}
          OR source_name ILIKE ${"%" + q + "%"}
          OR industry ILIKE ${"%" + q + "%"}
          OR EXISTS (SELECT 1 FROM unnest(tags) AS t WHERE t ILIKE ${"%" + q + "%"})
        )
        AND (
          ${state} = ''
          OR EXISTS (
            SELECT 1 FROM jsonb_array_elements(states) AS s WHERE s->>'state' = ${state}
          )
        )
      ORDER BY
        CASE WHEN ${sort} = 'featured' THEN (CASE WHEN has_live_capture THEN 0 ELSE 1 END) ELSE 0 END ASC,
        CASE WHEN ${sort} = 'alpha' THEN title ELSE '' END ASC,
        CASE WHEN ${sort} = 'quality' THEN quality_score ELSE 0 END DESC,
        CASE WHEN ${q} <> '' THEN ts_rank(search_vector, websearch_to_tsquery('english', ${q})) ELSE 0 END DESC,
        captured_at DESC,
        quality_score DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `,
    sql`
      SELECT COUNT(*)::int AS total
      FROM blueprints
      WHERE is_public = true
        AND (${category} = '' OR category = ${category})
        AND (${theme} = '' OR theme_mode = ${theme})
        AND (${industry} = '' OR industry = ${industry})
        AND (${density} = '' OR dom_anatomy->>'density_score' = ${density})
        AND (
          ${captureType} = 'all'
          OR (${captureType} = 'live' AND has_live_capture = true)
          OR (${captureType} = 'blueprint' AND has_live_capture = false)
        )
        AND (
          ${q} = ''
          OR search_vector @@ websearch_to_tsquery('english', ${q})
          OR title ILIKE ${"%" + q + "%"}
          OR source_name ILIKE ${"%" + q + "%"}
          OR industry ILIKE ${"%" + q + "%"}
          OR EXISTS (SELECT 1 FROM unnest(tags) AS t WHERE t ILIKE ${"%" + q + "%"})
        )
        AND (
          ${state} = ''
          OR EXISTS (
            SELECT 1 FROM jsonb_array_elements(states) AS s WHERE s->>'state' = ${state}
          )
        )
    `,
  ]);

  return {
    blueprints: rows.map((r) => normalizeBlueprint(r as Record<string, unknown>)),
    total: Number(countRows[0]?.total ?? 0),
    limit,
    offset,
  };
}

export async function listBlueprints(filters?: CatalogQueryFilters): Promise<Blueprint[]> {
  const res = await queryBlueprints(filters);
  return res.blueprints;
}

export async function getBlueprintById(id: string): Promise<Blueprint | null> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM blueprints WHERE id = ${id} LIMIT 1`;
  if (!rows.length) return null;
  return normalizeBlueprint(rows[0] as Record<string, unknown>);
}

export async function getBlueprintsByIds(ids: string[]): Promise<Blueprint[]> {
  if (!ids.length) return [];
  const sql = getSql();
  const rows = await sql`SELECT * FROM blueprints WHERE id = ANY(${ids})`;
  const map = new Map(rows.map((r) => [String(r.id), normalizeBlueprint(r as Record<string, unknown>)]));
  return ids.map((id) => map.get(id)).filter((b): b is Blueprint => Boolean(b));
}

export async function upsertBlueprint(
  bp: Omit<Blueprint, "created_at" | "updated_at">
): Promise<Blueprint> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO blueprints (
      id, title, source_name, source_url, category, platform, summary,
      ux_tradeoffs, design_tokens, dom_anatomy, layout_skeleton, design_md,
      desktop_screenshot_url, mobile_screenshot_url, states, tags, is_public,
      theme_mode, industry, layout_archetype, has_live_capture, quality_score,
      captured_at, updated_at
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
      ${bp.theme_mode},
      ${bp.industry},
      ${bp.layout_archetype},
      ${bp.has_live_capture},
      ${bp.quality_score},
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
      theme_mode = EXCLUDED.theme_mode,
      industry = EXCLUDED.industry,
      layout_archetype = EXCLUDED.layout_archetype,
      has_live_capture = EXCLUDED.has_live_capture,
      quality_score = EXCLUDED.quality_score,
      captured_at = EXCLUDED.captured_at,
      updated_at = NOW()
    RETURNING *
  `;
  return normalizeBlueprint(rows[0] as Record<string, unknown>);
}

export async function getStateMatrixEntries(
  stateKey: UiStateKey,
  category?: string,
  limit = 24
): Promise<
  Array<{
    blueprint_id: string;
    title: string;
    source_name: string;
    category: BlueprintCategory;
    industry: string;
    theme_mode: "light" | "dark";
    has_live_capture: boolean;
    desktop_screenshot_url: string;
    mobile_screenshot_url: string;
    spec: StateSpec;
  }>
> {
  const blueprints = await listBlueprints({ category, state: stateKey, limit });
  const results = [];
  for (const bp of blueprints) {
    const spec = bp.states.find((s) => s.state === stateKey);
    if (spec) {
      results.push({
        blueprint_id: bp.id,
        title: bp.title,
        source_name: bp.source_name,
        category: bp.category,
        industry: bp.industry,
        theme_mode: bp.theme_mode,
        has_live_capture: bp.has_live_capture,
        desktop_screenshot_url: bp.desktop_screenshot_url,
        mobile_screenshot_url: bp.mobile_screenshot_url,
        spec,
      });
    }
  }
  return results;
}

// === FLOWS ===
function normalizeFlow(row: Record<string, unknown>): UserFlow {
  return {
    id: String(row.id),
    title: String(row.title),
    source_name: String(row.source_name),
    category: String(row.category) as BlueprintCategory,
    industry: String(row.industry),
    theme_mode: row.theme_mode === "light" ? "light" : "dark",
    summary: String(row.summary),
    step_count: Number(row.step_count ?? 0),
    friction_notes: Array.isArray(row.friction_notes)
      ? (row.friction_notes as UserFlow["friction_notes"])
      : [],
    steps: Array.isArray(row.steps) ? (row.steps as UserFlow["steps"]) : [],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function listFlows(filters?: {
  q?: string;
  category?: string;
  limit?: number;
}): Promise<UserFlow[]> {
  const sql = getSql();
  const q = filters?.q?.trim() ?? "";
  const category = filters?.category && filters.category !== "all" ? filters.category.trim() : "";
  const limit = Math.min(Math.max(filters?.limit ?? 40, 1), 60);

  const rows = await sql`
    SELECT * FROM flows
    WHERE (${category} = '' OR category = ${category})
      AND (
        ${q} = ''
        OR title ILIKE ${"%" + q + "%"}
        OR source_name ILIKE ${"%" + q + "%"}
        OR summary ILIKE ${"%" + q + "%"}
        OR EXISTS (SELECT 1 FROM unnest(tags) AS t WHERE t ILIKE ${"%" + q + "%"})
      )
    ORDER BY step_count DESC, created_at DESC
    LIMIT ${limit}
  `;
  return rows.map((r) => normalizeFlow(r as Record<string, unknown>));
}

export async function getFlowById(id: string): Promise<UserFlow | null> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM flows WHERE id = ${id} LIMIT 1`;
  if (!rows.length) return null;
  return normalizeFlow(rows[0] as Record<string, unknown>);
}

// === COLLECTIONS ===
export async function listCollections(): Promise<CollectionRecord[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT
      c.id,
      c.name,
      c.description,
      c.tags,
      c.created_at,
      c.updated_at,
      COUNT(ci.blueprint_id)::int AS item_count,
      COALESCE(ARRAY_AGG(ci.blueprint_id ORDER BY ci.added_at DESC) FILTER (WHERE ci.blueprint_id IS NOT NULL), '{}') AS blueprint_ids
    FROM collections c
    LEFT JOIN collection_items ci ON ci.collection_id = c.id
    GROUP BY c.id
    ORDER BY c.updated_at DESC
  `;
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    description: String(r.description ?? ""),
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
    item_count: Number(r.item_count ?? 0),
    blueprint_ids: Array.isArray(r.blueprint_ids) ? (r.blueprint_ids as string[]) : [],
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  }));
}

export async function createCollection(input: {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
}): Promise<CollectionRecord> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO collections (id, name, description, tags, updated_at)
    VALUES (${input.id}, ${input.name}, ${input.description ?? ""}, ${input.tags ?? []}, NOW())
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      description = EXCLUDED.description,
      tags = EXCLUDED.tags,
      updated_at = NOW()
    RETURNING *
  `;
  const r = rows[0] as Record<string, unknown>;
  return {
    id: String(r.id),
    name: String(r.name),
    description: String(r.description ?? ""),
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
    item_count: 0,
    blueprint_ids: [],
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  };
}

export async function addBlueprintToCollection(
  collectionId: string,
  blueprintId: string,
  note = ""
): Promise<void> {
  const sql = getSql();
  await sql`
    INSERT INTO collection_items (collection_id, blueprint_id, note)
    VALUES (${collectionId}, ${blueprintId}, ${note})
    ON CONFLICT (collection_id, blueprint_id) DO UPDATE SET note = EXCLUDED.note
  `;
  await sql`UPDATE collections SET updated_at = NOW() WHERE id = ${collectionId}`;
}

export async function removeBlueprintFromCollection(
  collectionId: string,
  blueprintId: string
): Promise<void> {
  const sql = getSql();
  await sql`
    DELETE FROM collection_items
    WHERE collection_id = ${collectionId} AND blueprint_id = ${blueprintId}
  `;
  await sql`UPDATE collections SET updated_at = NOW() WHERE id = ${collectionId}`;
}

// === CRITIQUES ===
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

export async function getCritiqueById(id: string): Promise<CritiqueRecord | null> {
  const sql = getSql();
  const rows = await sql`SELECT * FROM critiques WHERE id = ${id} LIMIT 1`;
  if (!rows.length) return null;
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
  const rows = await sql`SELECT * FROM critiques ORDER BY created_at DESC LIMIT ${limit}`;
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
  liveCaptures: number;
  totalStates: number;
  totalFlows: number;
  totalCollections: number;
  totalCritiques: number;
  categoryCounts: Record<string, number>;
  industryCounts: Record<string, number>;
}> {
  const sql = getSql();
  const [bpRows, flowRows, colRows, critRows, catRows, indRows] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS count,
        COUNT(*) FILTER (WHERE has_live_capture = true)::int AS live_count,
        COALESCE(SUM(jsonb_array_length(states)), 0)::int AS states
      FROM blueprints
      WHERE is_public = true
    `,
    sql`SELECT COUNT(*)::int AS count FROM flows`,
    sql`SELECT COUNT(*)::int AS count FROM collections`,
    sql`SELECT COUNT(*)::int AS count FROM critiques`,
    sql`SELECT category, COUNT(*)::int AS count FROM blueprints WHERE is_public = true GROUP BY category`,
    sql`SELECT industry, COUNT(*)::int AS count FROM blueprints WHERE is_public = true GROUP BY industry ORDER BY count DESC`,
  ]);

  const categoryCounts: Record<string, number> = {};
  for (const row of catRows) {
    categoryCounts[String(row.category)] = Number(row.count);
  }
  const industryCounts: Record<string, number> = {};
  for (const row of indRows) {
    industryCounts[String(row.industry)] = Number(row.count);
  }

  return {
    totalBlueprints: Number(bpRows[0]?.count ?? 0),
    liveCaptures: Number(bpRows[0]?.live_count ?? 0),
    totalStates: Number(bpRows[0]?.states ?? 0),
    totalFlows: Number(flowRows[0]?.count ?? 0),
    totalCollections: Number(colRows[0]?.count ?? 0),
    totalCritiques: Number(critRows[0]?.count ?? 0),
    categoryCounts,
    industryCounts,
  };
}
