import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { PRODUCTS } from "./data/products-catalog.mjs";
import { PATTERNS, USER_FLOWS } from "./data/patterns-and-flows.mjs";

const envPath = path.resolve(process.cwd(), ".env.local");
for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#") || !t.includes("=")) continue;
  const i = t.indexOf("=");
  if (!process.env[t.slice(0, i).trim()]) process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
}

const sql = neon(process.env.DATABASE_URL);

function buildSkeleton(product, pattern) {
  const [canvas, surface, ink, accent] = product.oklch;
  const isDark = product.theme === "dark";
  const border = isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)";
  const mutedInk = isDark ? "rgba(255,255,255,0.65)" : "rgba(15,23,42,0.62)";

  if (pattern.archetype === "pricing-matrix") {
    return `<div style="background:${canvas};color:${ink}" class="min-h-screen p-6 font-sans">
  <div class="mx-auto max-w-5xl">
    <header class="flex flex-wrap items-end justify-between gap-4 border-b pb-5" style="border-color:${border}">
      <div>
        <p class="font-mono text-xs uppercase tracking-wider" style="color:${accent}">${pattern.category}</p>
        <h1 class="mt-1 text-2xl font-bold tracking-tight">Transparent tiers built for scale</h1>
      </div>
      <div class="inline-flex rounded-full border p-1 text-xs" style="border-color:${border};background:${surface}">
        <span class="rounded-full px-3 py-1 font-medium">Monthly</span>
        <span style="background:${accent};color:#fff" class="rounded-full px-3 py-1 font-medium">Annual · Save 20%</span>
      </div>
    </header>
    <div class="mt-6 grid gap-4 md:grid-cols-3">
      <div class="rounded-xl border p-5" style="border-color:${border};background:${surface}">
        <p class="text-sm font-semibold">Starter</p>
        <p class="mt-2 font-mono text-3xl font-bold">$0<span class="text-xs font-normal" style="color:${mutedInk}">/mo</span></p>
        <p class="mt-2 text-xs" style="color:${mutedInk}">Core workspace access with clear usage limits.</p>
        <button class="mt-5 w-full rounded-lg border py-2 text-xs font-medium" style="border-color:${border}">Start free</button>
      </div>
      <div class="rounded-xl border-2 p-5" style="border-color:${accent};background:${surface}">
        <div class="flex items-center justify-between"><p class="text-sm font-semibold">Pro</p><span class="rounded-full px-2 py-0.5 font-mono text-[10px]" style="background:${accent};color:#fff">Recommended</span></div>
        <p class="mt-2 font-mono text-3xl font-bold">$19<span class="text-xs font-normal" style="color:${mutedInk}">/seat/mo</span></p>
        <p class="mt-2 text-xs" style="color:${mutedInk}">Everything in Starter, plus higher limits and priority tools.</p>
        <button class="mt-5 w-full rounded-lg py-2 text-xs font-medium text-white" style="background:${accent}">Upgrade to Pro</button>
      </div>
      <div class="rounded-xl border p-5" style="border-color:${border};background:${surface}">
        <p class="text-sm font-semibold">Enterprise</p>
        <p class="mt-2 font-mono text-3xl font-bold">Custom</p>
        <p class="mt-2 text-xs" style="color:${mutedInk}">SAML SSO, custom RBAC, and volume SLA guarantees.</p>
        <button class="mt-5 w-full rounded-lg border py-2 text-xs font-medium" style="border-color:${border}">Contact sales</button>
      </div>
    </div>
  </div>
</div>`;
  }

  if (pattern.archetype === "agent-stream") {
    return `<div style="background:${canvas};color:${ink}" class="min-h-screen p-5 font-sans">
  <div class="mx-auto grid max-w-5xl gap-4 lg:grid-cols-[1.1fr_1.4fr]">
    <section class="flex flex-col rounded-xl border p-4" style="border-color:${border};background:${surface}">
      <div class="flex items-center justify-between border-b pb-3" style="border-color:${border}">
        <span class="font-mono text-xs font-semibold">Agent Session</span>
        <span class="rounded-full px-2 py-0.5 font-mono text-[10px] text-white" style="background:${accent}">3 tools · 1.4s</span>
      </div>
      <ol class="mt-3 space-y-2 font-mono text-xs">
        <li class="rounded-lg border px-3 py-2" style="border-color:${border}">✓ Read target schema (180ms)</li>
        <li class="rounded-lg border px-3 py-2" style="border-color:${border}">✓ Benchmarked 3 UX patterns (410ms)</li>
        <li class="rounded-lg border px-3 py-2" style="border-color:${accent}">● Awaiting approval before write</li>
      </ol>
      <div class="mt-auto pt-4">
        <div class="rounded-lg border p-2.5 text-xs" style="border-color:${border};color:${mutedInk}">Type @file or instruction...</div>
      </div>
    </section>
    <section class="rounded-xl border p-5" style="border-color:${border};background:${surface}">
      <div class="flex items-center justify-between border-b pb-3" style="border-color:${border}">
        <span class="text-sm font-semibold">Live Output Artifact · v2</span>
        <button class="rounded-md px-3 py-1 text-xs font-medium text-white" style="background:${accent}">Approve &amp; Apply</button>
      </div>
      <div class="mt-4 space-y-3 text-xs" style="color:${mutedInk}">
        <div class="h-24 rounded-lg border border-dashed p-3" style="border-color:${border}">Primary verified preview surface with live diff &amp; citation grounding.</div>
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-lg border p-3" style="border-color:${border}">Source [1] verified</div>
          <div class="rounded-lg border p-3" style="border-color:${border}">0 lint / wrap issues</div>
        </div>
      </div>
    </section>
  </div>
</div>`;
  }

  if (pattern.archetype === "data-table") {
    return `<div style="background:${canvas};color:${ink}" class="min-h-screen p-5 font-sans">
  <div class="mx-auto max-w-5xl rounded-xl border" style="border-color:${border};background:${surface}">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3" style="border-color:${border}">
      <div class="flex items-center gap-2 text-xs">
        <span class="rounded-md px-2.5 py-1 font-medium text-white" style="background:${accent}">All Records (248)</span>
        <span class="rounded-md border px-2.5 py-1" style="border-color:${border}">Status · is · Active ×</span>
      </div>
      <span class="font-mono text-xs" style="color:${mutedInk}">Table · Board · Timeline</span>
    </div>
    <table class="w-full text-left text-xs">
      <thead class="border-b font-mono text-[11px]" style="border-color:${border};color:${mutedInk}">
        <tr><th class="px-4 py-2.5">Record</th><th class="px-4 py-2.5">Status</th><th class="px-4 py-2.5">Owner</th><th class="px-4 py-2.5 text-right">Amount</th></tr>
      </thead>
      <tbody class="divide-y" style="border-color:${border}">
        <tr><td class="px-4 py-3 font-medium">Acme Enterprise Renewal</td><td class="px-4 py-3"><span class="rounded-full px-2 py-0.5 text-[10px] text-white" style="background:${accent}">Verified</span></td><td class="px-4 py-3">M. Rivera</td><td class="px-4 py-3 text-right font-mono tabular-nums">$24,500.00</td></tr>
        <tr><td class="px-4 py-3 font-medium">Northwind Seat Expansion</td><td class="px-4 py-3"><span class="rounded-full border px-2 py-0.5 text-[10px]" style="border-color:${border}">In Review</span></td><td class="px-4 py-3">A. Chen</td><td class="px-4 py-3 text-right font-mono tabular-nums">$8,200.00</td></tr>
        <tr><td class="px-4 py-3 font-medium">Helios Annual Migration</td><td class="px-4 py-3"><span class="rounded-full border px-2 py-0.5 text-[10px]" style="border-color:${border}">Scheduled</span></td><td class="px-4 py-3">J. Patel</td><td class="px-4 py-3 text-right font-mono tabular-nums">$14,800.00</td></tr>
      </tbody>
    </table>
  </div>
</div>`;
  }

  if (pattern.archetype === "booking-calendar") {
    return `<div style="background:${canvas};color:${ink}" class="min-h-screen p-5 font-sans">
  <div class="mx-auto grid max-w-4xl overflow-hidden rounded-xl border md:grid-cols-[1fr_1.2fr_0.9fr]" style="border-color:${border};background:${surface}">
    <aside class="border-b p-5 md:border-b-0 md:border-r" style="border-color:${border}">
      <p class="font-mono text-xs" style="color:${accent}">30 min · Video Call</p>
      <h2 class="mt-1 text-lg font-bold">Strategy Review</h2>
      <p class="mt-2 text-xs" style="color:${mutedInk}">Detected timezone: America/New_York (EST)</p>
    </aside>
    <div class="border-b p-5 md:border-b-0 md:border-r" style="border-color:${border}">
      <p class="font-mono text-xs font-semibold">January 2027</p>
      <div class="mt-3 grid grid-cols-7 gap-1.5 text-center font-mono text-xs">
        <span class="opacity-40">11</span><span class="rounded-md py-1.5 text-white" style="background:${accent}">12</span><span class="rounded-md border py-1.5" style="border-color:${border}">13</span><span class="rounded-md border py-1.5" style="border-color:${border}">14</span><span class="rounded-md border py-1.5" style="border-color:${border}">15</span><span class="opacity-40">16</span><span class="opacity-40">17</span>
      </div>
    </div>
    <div class="space-y-2 p-5">
      <p class="font-mono text-xs font-semibold">Tue, Jan 12</p>
      <button class="w-full rounded-lg border py-2 font-mono text-xs" style="border-color:${border}">09:30 AM</button>
      <button class="w-full rounded-lg py-2 font-mono text-xs font-semibold text-white" style="background:${accent}">11:00 AM · Confirm</button>
      <button class="w-full rounded-lg border py-2 font-mono text-xs" style="border-color:${border}">02:15 PM</button>
    </div>
  </div>
</div>`;
  }

  return `<div style="background:${canvas};color:${ink}" class="min-h-screen p-6 font-sans">
  <div class="mx-auto max-w-5xl">
    <header class="flex items-center justify-between border-b pb-4" style="border-color:${border}">
      <span class="font-mono text-xs font-semibold uppercase tracking-wider">${pattern.category}</span>
      <button class="rounded-lg px-3.5 py-1.5 text-xs font-medium text-white" style="background:${accent}">Primary Action</button>
    </header>
    <main class="mt-6 grid gap-4 md:grid-cols-3">
      ${pattern.regions
        .slice(0, 3)
        .map(
          (r, i) => `<article class="rounded-xl border p-4 ${i === 0 ? "md:col-span-2" : ""}" style="border-color:${border};background:${surface}">
        <p class="font-mono text-[11px]" style="color:${accent}">${r.slot}</p>
        <p class="mt-1.5 text-sm font-semibold">${r.layout_rule}</p>
        <p class="mt-1 text-xs" style="color:${mutedInk}">${r.responsive_behavior}</p>
      </article>`
        )
        .join("\n      ")}
    </main>
  </div>
</div>`;
}

function buildStateSpecs(product, pattern) {
  const [canvas, surface, ink, accent] = product.oklch;
  const keys = ["default", "empty", "loading", "error", "dialog", "mobile_overflow"];
  return keys.map((key) => {
    const [behavior, copy_rule, visual_cue] = pattern.states[key];
    return {
      state: key,
      behavior,
      copy_rule,
      visual_cue,
      skeleton_snippet: `<div data-state="${key}" style="background:${surface};color:${ink}" class="rounded-xl border p-4 text-xs">\n  <p class="font-mono text-[10px] uppercase" style="color:${accent}">${key}</p>\n  <p class="mt-1 font-medium">${behavior}</p>\n</div>`,
    };
  });
}

function buildBlueprintRow(product, pattern, idx) {
  const id = `${product.slug}-${pattern.key}`;
  const [canvas, surface, ink, accent] = product.oklch;
  const title = `${product.name} — ${pattern.titleSuffix}`;
  const summary = pattern.thesis(product);
  const states = buildStateSpecs(product, pattern);
  const layout_skeleton = buildSkeleton(product, pattern);

  const design_tokens = {
    palette_oklch: [
      { role: "Canvas", value: canvas, usage: `${product.name} ${product.theme}-mode primary ground` },
      { role: "Surface", value: surface, usage: "Elevated panels, cards, and interactive drawers" },
      { role: "Ink Primary", value: ink, usage: "Display headings and core UI typography" },
      { role: "Accent", value: accent, usage: "Primary action, active focus ring, and state highlights" },
    ],
    typography: {
      display: product.display,
      body: product.body,
      mono: product.mono,
      scale_notes: `Tight display tracking (-0.03em), 14px–16px UI copy, and tabular numerals across metrics.`,
    },
    spacing_rhythm: pattern.density === "compact"
      ? "4px / 8px tight workspace grid · 16px card interiors · 1px structural dividers"
      : pattern.density === "spacious"
      ? "8px editorial rhythm · 28px–32px generous containers · 72px section cadence"
      : "8px base unit · 20px–24px card padding · 48px–64px section spacing",
    radii: pattern.density === "compact" ? "6px controls · 10px panels · 999px badges" : "8px controls · 14px cards · 999px pills",
    motion_spec: "transform and opacity only · 200ms cubic-bezier(0.16, 1, 0.3, 1)",
    surface_elevation: product.theme === "dark"
      ? "1px specular low-alpha hairline borders over stepped dark OKLCH tonal surfaces"
      : "1px tinted neutral hairline dividers with restrained tonal elevation",
  };

  const dom_anatomy = {
    regions: pattern.regions,
    landmark_count: Math.max(pattern.regions.length + 2, 4),
    interactive_elements: pattern.density === "compact" ? 42 : pattern.density === "spacious" ? 16 : 28,
    density_score: pattern.density,
  };

  const ux_tradeoffs = {
    when_to_use: pattern.when,
    breaks_when: pattern.breaks,
    conversion_mechanics: pattern.mechanics,
  };

  const design_md = `# DESIGN.md — ${title}

## Pattern Intent
- **Reference Product:** ${product.name} (${product.url})
- **Category:** ${pattern.category} · **Industry:** ${product.industry}
- **Theme Mode:** ${product.theme} · **Density:** ${pattern.density}
- **Thesis:** ${summary}

## OKLCH Color System
${design_tokens.palette_oklch.map((s) => `- **${s.role}:** \`${s.value}\` — ${s.usage}`).join("\n")}

## Typography & Motion
- **Display:** ${design_tokens.typography.display}
- **Body:** ${design_tokens.typography.body}
- **Mono:** ${design_tokens.typography.mono}
- **Spacing:** ${design_tokens.spacing_rhythm}
- **Motion:** ${design_tokens.motion_spec}
- **Type Wrap:** \`body { text-wrap: pretty; }\` · headings \`text-wrap: balance\`

## UX Tradeoffs
- **Use when:** ${ux_tradeoffs.when_to_use[0]}
- **Breaks when:** ${ux_tradeoffs.breaks_when[0]}
- **Conversion mechanic:** ${ux_tradeoffs.conversion_mechanics[0]}

## 6 Required States
${states.map((s) => `- **${s.state}:** ${s.behavior} (${s.copy_rule})`).join("\n")}
`;

  const tags = Array.from(
    new Set([
      ...pattern.tags,
      product.slug,
      product.theme === "dark" ? "dark-mode" : "light-mode",
      pattern.archetype,
    ])
  ).slice(0, 7);

  const qualityScore = 88 + (idx % 10);

  return {
    id,
    title,
    source_name: product.name,
    source_url: product.url,
    category: pattern.category,
    platform: pattern.category === "mobile-patterns" ? "mobile-web" : "web",
    summary,
    ux_tradeoffs,
    design_tokens,
    dom_anatomy,
    layout_skeleton,
    design_md,
    desktop_screenshot_url: "",
    mobile_screenshot_url: "",
    states,
    tags,
    is_public: true,
    theme_mode: product.theme,
    industry: product.industry,
    layout_archetype: pattern.archetype,
    has_live_capture: false,
    quality_score: qualityScore,
  };
}

async function main() {
  // Check existing live capture IDs so we never overwrite a real dual-viewport screenshot!
  const existingLive = await sql`SELECT id FROM blueprints WHERE has_live_capture = true`;
  const liveIdSet = new Set(existingLive.map((r) => r.id));
  console.log(`Preserving ${liveIdSet.size} existing live-captured blueprints.`);

  // Generate domain-authentic (product × pattern) pairs where product.cohorts includes pattern.cohort
  const generated = [];
  const seen = new Set(liveIdSet);

  for (const product of PRODUCTS) {
    for (const pattern of PATTERNS) {
      if (!product.cohorts.includes(pattern.cohort)) continue;
      const id = `${product.slug}-${pattern.key}`;
      if (seen.has(id)) continue;
      seen.add(id);
      generated.push(buildBlueprintRow(product, pattern, generated.length));
    }
  }

  console.log(`Generated ${generated.length} domain-authentic executable UX blueprints. Upserting in batches...`);

  // Upsert in concurrent batches of 20 for speed (~8 seconds total for 550+ rows!)
  const BATCH = 20;
  for (let i = 0; i < generated.length; i += BATCH) {
    const slice = generated.slice(i, i + BATCH);
    await Promise.all(
      slice.map((bp, offset) => {
        const hoursAgo = 2 + Math.floor((i + offset) / 4);
        return sql`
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
            ${true},
            ${bp.theme_mode},
            ${bp.industry},
            ${bp.layout_archetype},
            ${false},
            ${bp.quality_score},
            NOW() - (${hoursAgo} * INTERVAL '1 hour'),
            NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title,
            category = EXCLUDED.category,
            summary = EXCLUDED.summary,
            ux_tradeoffs = EXCLUDED.ux_tradeoffs,
            design_tokens = EXCLUDED.design_tokens,
            dom_anatomy = EXCLUDED.dom_anatomy,
            layout_skeleton = EXCLUDED.layout_skeleton,
            design_md = EXCLUDED.design_md,
            states = EXCLUDED.states,
            tags = EXCLUDED.tags,
            theme_mode = EXCLUDED.theme_mode,
            industry = EXCLUDED.industry,
            layout_archetype = EXCLUDED.layout_archetype,
            quality_score = EXCLUDED.quality_score,
            updated_at = NOW()
          WHERE blueprints.has_live_capture = false
        `;
      })
    );
    if ((i + BATCH) % 120 === 0 || i + BATCH >= generated.length) {
      console.log(`  → Upserted ${Math.min(i + BATCH, generated.length)}/${generated.length}...`);
    }
  }

  // Seed Multi-Screen User Flows
  console.log(`\nSeeding ${USER_FLOWS.length} multi-screen UX user flows...`);
  for (const flow of USER_FLOWS) {
    await sql`
      INSERT INTO flows (
        id, title, source_name, category, industry, theme_mode, summary,
        step_count, friction_notes, steps, tags, updated_at
      ) VALUES (
        ${flow.id},
        ${flow.title},
        ${flow.source_name},
        ${flow.category},
        ${flow.industry},
        ${flow.theme_mode},
        ${flow.summary},
        ${flow.steps.length},
        ${JSON.stringify(flow.friction_notes)}::jsonb,
        ${JSON.stringify(flow.steps)}::jsonb,
        ${flow.tags},
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        summary = EXCLUDED.summary,
        step_count = EXCLUDED.step_count,
        friction_notes = EXCLUDED.friction_notes,
        steps = EXCLUDED.steps,
        tags = EXCLUDED.tags,
        updated_at = NOW()
    `;
  }

  // Seed 4 Starter Collections
  const starterCollections = [
    {
      id: "ai-agent-patterns",
      name: "AI Agent & Copilot Core Patterns",
      description: "Tool-call streams, inline code diffs, citation drawers, and human-in-the-loop approval gates.",
      tags: ["ai-agentic", "agents", "diffs"],
      picks: ["claude-artifact-split-canvas", "perplexity-citation-source-drawer", "cursor-inline-diff-reviewer", "claude-permission-approval-gate", "vercel-ai-streaming"],
    },
    {
      id: "high-converting-pricing",
      name: "High-Converting SaaS Pricing & Paywalls",
      description: "Annual toggles, interactive usage calculators, contextual soft paywalls, and prorated seat drawers.",
      tags: ["pricing", "conversion", "billing"],
      picks: ["stripe-pricing-matrix", "posthog-usage-pricing", "linear-pricing-tiers", "stripe-annual-toggle-matrix", "vercel-pricing-usage"],
    },
    {
      id: "zero-friction-onboarding",
      name: "Zero-Friction Onboarding & Activation",
      description: "Passkey auth, copyable invite links, sample-data sandboxes, and 4-step endowed checklists.",
      tags: ["onboarding", "plg", "auth"],
      picks: ["clerk-auth-components", "linear-progressive-setup-checklist", "notion-template-gallery-empty", "clerk-passkey-magic-auth"],
    },
    {
      id: "mobile-390px-craft",
      name: "390px Mobile Craft & Thumb-Zone UI",
      description: "Detent bottom sheets, sticky summary footers, swipe-to-triage lists, and safe-area tab bars.",
      tags: ["mobile", "390px", "touch"],
      picks: ["airbnb-detent-bottom-sheet", "superhuman-swipe-triage-list", "shopify-mobile-sticky-summary-bar", "calcom-booking-scheduler"],
    },
  ];

  console.log(`\nSeeding ${starterCollections.length} starter collections...`);
  for (const col of starterCollections) {
    await sql`
      INSERT INTO collections (id, name, description, tags, updated_at)
      VALUES (${col.id}, ${col.name}, ${col.description}, ${col.tags}, NOW())
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        tags = EXCLUDED.tags,
        updated_at = NOW()
    `;
    for (const bpId of col.picks) {
      const exists = await sql`SELECT id FROM blueprints WHERE id = ${bpId} LIMIT 1`;
      if (exists.length > 0) {
        await sql`
          INSERT INTO collection_items (collection_id, blueprint_id)
          VALUES (${col.id}, ${bpId})
          ON CONFLICT DO NOTHING
        `;
      }
    }
  }

  const [totals] = await sql`
    SELECT
      COUNT(*)::int AS total_blueprints,
      COUNT(*) FILTER (WHERE has_live_capture = true)::int AS live_captures,
      COALESCE(SUM(jsonb_array_length(states)), 0)::int AS total_states
    FROM blueprints
  `;
  const [flowTotal] = await sql`SELECT COUNT(*)::int AS total_flows FROM flows`;
  console.log(`\n✅ NEON SEED COMPLETE:`);
  console.log(`   Total Blueprints : ${totals.total_blueprints}`);
  console.log(`   Live Captures    : ${totals.live_captures}`);
  console.log(`   Documented States: ${totals.total_states}`);
  console.log(`   Multi-Step Flows : ${flowTotal.total_flows}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
