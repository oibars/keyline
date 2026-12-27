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

async function run() {
  console.log("Running Keyline v2 Neon migrations...");

  await sql`ALTER TABLE blueprints ADD COLUMN IF NOT EXISTS theme_mode TEXT NOT NULL DEFAULT 'dark'`;
  await sql`ALTER TABLE blueprints ADD COLUMN IF NOT EXISTS industry TEXT NOT NULL DEFAULT 'Developer Tools'`;
  await sql`ALTER TABLE blueprints ADD COLUMN IF NOT EXISTS layout_archetype TEXT NOT NULL DEFAULT 'split-hero'`;
  await sql`ALTER TABLE blueprints ADD COLUMN IF NOT EXISTS has_live_capture BOOLEAN NOT NULL DEFAULT false`;
  await sql`ALTER TABLE blueprints ADD COLUMN IF NOT EXISTS quality_score INTEGER NOT NULL DEFAULT 90`;

  // Mark existing real /captures/ entries as has_live_capture = true
  await sql`UPDATE blueprints SET has_live_capture = true WHERE desktop_screenshot_url LIKE '/captures/%'`;

  // Generated full-text search column (check existence first for idempotency)
  const colCheck = await sql`
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'blueprints' AND column_name = 'search_vector'
  `;
  if (colCheck.length === 0) {
    await sql`
      ALTER TABLE blueprints
      ADD COLUMN search_vector TSVECTOR GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(source_name, '') || ' ' || coalesce(industry, '') || ' ' || coalesce(category, '')), 'B') ||
        setweight(to_tsvector('english', coalesce(summary, '')), 'C')
      ) STORED
    `;
  }

  await sql`CREATE INDEX IF NOT EXISTS idx_blueprints_search_vector ON blueprints USING GIN (search_vector)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_blueprints_theme_mode ON blueprints (theme_mode)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_blueprints_industry ON blueprints (industry)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_blueprints_has_live_capture ON blueprints (has_live_capture)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_blueprints_quality_score ON blueprints (quality_score DESC)`;

  await sql`
    CREATE TABLE IF NOT EXISTS flows (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      source_name TEXT NOT NULL,
      category TEXT NOT NULL,
      industry TEXT NOT NULL,
      theme_mode TEXT NOT NULL DEFAULT 'dark',
      summary TEXT NOT NULL,
      step_count INTEGER NOT NULL DEFAULT 4,
      friction_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
      steps JSONB NOT NULL DEFAULT '[]'::jsonb,
      tags TEXT[] NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_flows_category ON flows (category)`;

  await sql`
    CREATE TABLE IF NOT EXISTS collections (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      tags TEXT[] NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS collection_items (
      collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
      blueprint_id TEXT NOT NULL REFERENCES blueprints(id) ON DELETE CASCADE,
      note TEXT NOT NULL DEFAULT '',
      added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (collection_id, blueprint_id)
    )
  `;

  console.log("✓ Neon v2 migration complete!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
