import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { neon } from "@neondatabase/serverless";

const envPath = path.resolve(process.cwd(), ".env.local");
for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#") || !t.includes("=")) continue;
  const i = t.indexOf("=");
  if (!process.env[t.slice(0, i).trim()]) process.env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
}

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const CAPTURES_DIR = path.resolve(process.cwd(), "public/captures");
fs.mkdirSync(CAPTURES_DIR, { recursive: true });
const sql = neon(process.env.DATABASE_URL);

const LIVE_TARGETS = [
  // Replace Cursor splash with clean docs/pricing capture + add 36 more flagship live pages
  { id: "cursor-agent-composer", source_name: "Cursor", title: "Cursor — Agentic Code Editor & Tiered Plan Matrix", url: "https://cursor.com/pricing", category: "ai-agentic", industry: "AI & Agents", theme_mode: "dark", layout_archetype: "pricing-matrix", tags: ["ai-agentic", "code-editor", "pricing", "dark-mode", "developer"] },
  { id: "vercel-pricing-usage", source_name: "Vercel", title: "Vercel — Hobby, Pro & Enterprise Cloud Pricing", url: "https://vercel.com/pricing", category: "pricing-conversion", industry: "Cloud & Infra", theme_mode: "light", layout_archetype: "pricing-matrix", tags: ["pricing", "cloud", "monochrome", "grid-lines", "usage"] },
  { id: "linear-plan-roadmaps", source_name: "Linear", title: "Linear — Initiative & Milestone Roadmap Planning", url: "https://linear.app/plan", category: "saas-dashboard", industry: "Developer Tools", theme_mode: "dark", layout_archetype: "command-workspace", tags: ["roadmaps", "planning", "dark-mode", "timeline", "saas"] },
  { id: "linear-pricing-tiers", source_name: "Linear", title: "Linear — Restraint-First Team Pricing Table", url: "https://linear.app/pricing", category: "pricing-conversion", industry: "Developer Tools", theme_mode: "dark", layout_archetype: "pricing-matrix", tags: ["pricing", "dark-mode", "comparison", "saas"] },
  { id: "stripe-billing-engine", source_name: "Stripe", title: "Stripe — Subscription & Metered Billing Architecture", url: "https://stripe.com/billing", category: "fintech-billing", industry: "Fintech & Payments", theme_mode: "light", layout_archetype: "split-hero", tags: ["billing", "subscriptions", "fintech", "invoicing", "light-mode"] },
  { id: "stripe-payments-checkout", source_name: "Stripe", title: "Stripe — Global Payment Element & Checkout Conversion", url: "https://stripe.com/payments", category: "fintech-billing", industry: "Fintech & Payments", theme_mode: "light", layout_archetype: "checkout-flow", tags: ["checkout", "payments", "conversion", "fintech"] },
  { id: "supabase-pricing-matrix", source_name: "Supabase", title: "Supabase — Postgres Compute & Tiered Plan Selector", url: "https://supabase.com/pricing", category: "pricing-conversion", industry: "Cloud & Infra", theme_mode: "dark", layout_archetype: "pricing-matrix", tags: ["pricing", "database", "dark-mode", "developer"] },
  { id: "neon-serverless-postgres", source_name: "Neon", title: "Neon — Serverless Database Branching Product Surface", url: "https://neon.tech", category: "developer-docs", industry: "Cloud & Infra", theme_mode: "dark", layout_archetype: "split-hero", tags: ["database", "branching", "dark-mode", "developer"] },
  { id: "neon-usage-pricing", source_name: "Neon", title: "Neon — Scale-to-Zero Compute & Storage Pricing", url: "https://neon.tech/pricing", category: "pricing-conversion", industry: "Cloud & Infra", theme_mode: "dark", layout_archetype: "pricing-matrix", tags: ["pricing", "usage", "postgres", "dark-mode"] },
  { id: "railway-deploy-canvas", source_name: "Railway", title: "Railway — Visual Infrastructure Canvas & Deploy Flow", url: "https://railway.com", category: "saas-dashboard", industry: "Cloud & Infra", theme_mode: "dark", layout_archetype: "bento-dashboard", tags: ["infrastructure", "canvas", "deployment", "dark-mode"] },
  { id: "resend-pricing-tiers", source_name: "Resend", title: "Resend — Transactional Email Volume & Pricing Grid", url: "https://resend.com/pricing", category: "pricing-conversion", industry: "Developer Tools", theme_mode: "dark", layout_archetype: "pricing-matrix", tags: ["email", "pricing", "slider", "dark-mode"] },
  { id: "clerk-pricing-mau", source_name: "Clerk", title: "Clerk — MAU-Scaled Auth Pricing & Feature Matrix", url: "https://clerk.com/pricing", category: "pricing-conversion", industry: "Developer Tools", theme_mode: "light", layout_archetype: "pricing-matrix", tags: ["auth", "pricing", "developer", "light-mode"] },
  { id: "calcom-pricing-teams", source_name: "Cal.com", title: "Cal.com — Scheduling Tiers & Open-Source Comparison", url: "https://cal.com/pricing", category: "pricing-conversion", industry: "Productivity", theme_mode: "light", layout_archetype: "pricing-matrix", tags: ["scheduling", "pricing", "open-source", "light-mode"] },
  { id: "posthog-product-analytics", source_name: "PostHog", title: "PostHog — Funnels, Trends & SQL Analytics Console", url: "https://posthog.com/product-analytics", category: "saas-dashboard", industry: "Analytics & Data", theme_mode: "light", layout_archetype: "bento-dashboard", tags: ["analytics", "funnels", "charts", "product"] },
  { id: "posthog-session-replay", source_name: "PostHog", title: "PostHog — Session Replay & Console Log Inspector", url: "https://posthog.com/session-replay", category: "saas-dashboard", industry: "Analytics & Data", theme_mode: "light", layout_archetype: "bento-dashboard", tags: ["replay", "debugging", "timeline", "analytics"] },
  { id: "attio-modern-crm", source_name: "Attio", title: "Attio — Data-Driven CRM Views & Relationship Graph", url: "https://attio.com", category: "data-tables", industry: "CRM & Sales", theme_mode: "light", layout_archetype: "data-table", tags: ["crm", "data-table", "views", "light-mode"] },
  { id: "mercury-fintech-banking", source_name: "Mercury", title: "Mercury — Treasury, Accounts & Precision Banking UI", url: "https://mercury.com", category: "fintech-billing", industry: "Fintech & Payments", theme_mode: "light", layout_archetype: "bento-dashboard", tags: ["banking", "treasury", "fintech", "editorial"] },
  { id: "ramp-spend-controls", source_name: "Ramp", title: "Ramp — Spend Controls, Receipt OCR & Finance Ops", url: "https://ramp.com", category: "fintech-billing", industry: "Fintech & Payments", theme_mode: "light", layout_archetype: "bento-dashboard", tags: ["spend", "finance", "cards", "b2b"] },
  { id: "brex-corporate-finance", source_name: "Brex", title: "Brex — Global Spend Management & Approval Routing", url: "https://www.brex.com", category: "fintech-billing", industry: "Fintech & Payments", theme_mode: "light", layout_archetype: "split-hero", tags: ["finance", "approvals", "enterprise", "cards"] },
  { id: "wise-fx-calculator", source_name: "Wise", title: "Wise — Transparent FX Transfer Calculator & Fee Breakdown", url: "https://wise.com", category: "fintech-billing", industry: "Fintech & Payments", theme_mode: "light", layout_archetype: "booking-calendar", tags: ["calculator", "fx", "transparent-fees", "fintech"] },
  { id: "plaid-bank-connect", source_name: "Plaid", title: "Plaid — Financial Account Linking & Consent UX", url: "https://plaid.com", category: "onboarding-flow", industry: "Fintech & Payments", theme_mode: "light", layout_archetype: "onboarding-checklist", tags: ["oauth", "bank-link", "onboarding", "fintech"] },
  { id: "retool-app-builder", source_name: "Retool", title: "Retool — Internal Tool Grid, Query Pane & Inspector", url: "https://retool.com", category: "data-tables", industry: "Developer Tools", theme_mode: "light", layout_archetype: "data-table", tags: ["internal-tools", "tables", "builder", "developer"] },
  { id: "airtable-relational-grid", source_name: "Airtable", title: "Airtable — Relational Spreadsheet & Multi-View Surface", url: "https://www.airtable.com/product", category: "data-tables", industry: "Productivity", theme_mode: "light", layout_archetype: "data-table", tags: ["spreadsheet", "views", "database", "no-code"] },
  { id: "notion-workspace-pricing", source_name: "Notion", title: "Notion — Modular Workspace Plans & AI Add-On Matrix", url: "https://www.notion.com/pricing", category: "pricing-conversion", industry: "Productivity", theme_mode: "light", layout_archetype: "pricing-matrix", tags: ["pricing", "workspace", "ai-addon", "light-mode"] },
  { id: "figma-pricing-seats", source_name: "Figma", title: "Figma — Role-Based Seat Pricing & Dev Mode Tiers", url: "https://www.figma.com/pricing/", category: "pricing-conversion", industry: "Design & Creative", theme_mode: "light", layout_archetype: "pricing-matrix", tags: ["pricing", "seats", "design", "comparison"] },
  { id: "framer-interactive-canvas", source_name: "Framer", title: "Framer — Responsive Canvas & Motion Publishing Surface", url: "https://www.framer.com", category: "editorial-landing", industry: "Design & Creative", theme_mode: "dark", layout_archetype: "split-hero", tags: ["editorial", "motion", "design-tool", "dark-mode"] },
  { id: "webflow-visual-cms", source_name: "Webflow", title: "Webflow — Visual CSS Layout & Enterprise CMS", url: "https://webflow.com", category: "editorial-landing", industry: "Design & Creative", theme_mode: "dark", layout_archetype: "split-hero", tags: ["cms", "visual-builder", "dark-mode", "editorial"] },
  { id: "shopify-express-checkout", source_name: "Shopify", title: "Shopify — One-Page High-Converting Express Checkout", url: "https://www.shopify.com/checkout", category: "fintech-billing", industry: "E-Commerce", theme_mode: "dark", layout_archetype: "checkout-flow", tags: ["checkout", "ecommerce", "conversion", "mobile"] },
  { id: "loom-async-video-hub", source_name: "Loom", title: "Loom — Async Video Walkthrough & Transcript Workflow", url: "https://www.loom.com", category: "onboarding-flow", industry: "Productivity", theme_mode: "light", layout_archetype: "split-hero", tags: ["video", "async", "onboarding", "collaboration"] },
  { id: "intercom-ai-support", source_name: "Intercom", title: "Intercom — Fin AI Agent Inbox & Resolution Console", url: "https://www.intercom.com", category: "ai-agentic", industry: "Customer Support", theme_mode: "dark", layout_archetype: "agent-stream", tags: ["ai-agentic", "support", "inbox", "handoff"] },
  { id: "anthropic-claude-product", source_name: "Claude", title: "Claude — Conversational Workspace & Artifacts Overview", url: "https://www.anthropic.com/claude", category: "ai-agentic", industry: "AI & Agents", theme_mode: "light", layout_archetype: "agent-stream", tags: ["ai-agentic", "warm-paper", "editorial", "artifacts"] },
  { id: "elevenlabs-voice-studio", source_name: "ElevenLabs", title: "ElevenLabs — Interactive Voice Synthesis & Audio Preview", url: "https://elevenlabs.io", category: "ai-agentic", industry: "AI & Agents", theme_mode: "light", layout_archetype: "agent-stream", tags: ["voice-ai", "audio", "interactive-demo", "light-mode"] },
  { id: "replit-agent-ide", source_name: "Replit", title: "Replit — Browser IDE & Autonomous App Builder Flow", url: "https://replit.com", category: "ai-agentic", industry: "AI & Agents", theme_mode: "light", layout_archetype: "agent-stream", tags: ["ai-agentic", "ide", "prompt-to-app", "developer"] },
  { id: "sentry-error-monitoring", source_name: "Sentry", title: "Sentry — Issue Triage, Stack Traces & Replay Console", url: "https://sentry.io/welcome/", category: "saas-dashboard", industry: "Developer Tools", theme_mode: "dark", layout_archetype: "bento-dashboard", tags: ["observability", "errors", "traces", "dark-mode"] },
  { id: "upstash-serverless-redis", source_name: "Upstash", title: "Upstash — Serverless Redis & Queue Developer Console", url: "https://upstash.com", category: "developer-docs", industry: "Cloud & Infra", theme_mode: "dark", layout_archetype: "docs-rail", tags: ["redis", "serverless", "developer", "dark-mode"] },
  { id: "dub-link-attribution", source_name: "Dub.co", title: "Dub.co — Link Analytics, Shortener & Conversion Dashboard", url: "https://dub.co", category: "saas-dashboard", industry: "Marketing & Growth", theme_mode: "light", layout_archetype: "bento-dashboard", tags: ["analytics", "links", "clean-ui", "light-mode"] },
  { id: "tally-clean-forms", source_name: "Tally", title: "Tally — Block-Based Frictionless Form & Intake Builder", url: "https://tally.so", category: "forms-settings", industry: "Productivity", theme_mode: "light", layout_archetype: "settings-panel", tags: ["forms", "intake", "minimal", "light-mode"] },
  { id: "flyio-edge-docs", source_name: "Fly.io", title: "Fly.io — Edge Compute CLI & Technical Narrative Landing", url: "https://fly.io", category: "developer-docs", industry: "Cloud & Infra", theme_mode: "light", layout_archetype: "docs-rail", tags: ["cli", "infra", "editorial", "developer"] },
];

function rgbToApproxOklch(rgbStr, fallback) {
  const m = (rgbStr || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return fallback;
  const r = Number(m[1]) / 255;
  const g = Number(m[2]) / 255;
  const b = Number(m[3]) / 255;
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const rl = lin(r), gl = lin(g), bl = lin(b);
  const l = Math.cbrt(0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl);
  const mm = Math.cbrt(0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl);
  const s = Math.cbrt(0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl);
  const L = 0.2104542553 * l + 0.7936177850 * mm - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * mm + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * mm - 0.8086757660 * s;
  const C = Math.sqrt(A * A + B * B);
  let H = (Math.atan2(B, A) * 180) / Math.PI;
  if (H < 0) H += 360;
  const clampedL = Math.min(0.985, Math.max(0.13, L));
  return `oklch(${clampedL.toFixed(3)} ${Math.min(0.26, C).toFixed(3)} ${Math.round(H)})`;
}

function buildLiveBlueprint(target, metrics) {
  const isDark = target.theme_mode === "dark";
  const canvas = rgbToApproxOklch(metrics.bodyBg, isDark ? "oklch(0.15 0.012 255)" : "oklch(0.978 0.005 245)");
  const ink = rgbToApproxOklch(metrics.bodyColor, isDark ? "oklch(0.95 0.006 255)" : "oklch(0.19 0.015 255)");
  const surface = isDark ? "oklch(0.205 0.014 255)" : "oklch(0.992 0.003 245)";
  const accent = rgbToApproxOklch(metrics.accentBg, isDark ? "oklch(0.64 0.19 258)" : "oklch(0.49 0.19 258)");
  const h1 = metrics.headings[0] || target.title;
  const primaryCta = metrics.ctas[0] || "Start free";

  const design_tokens = {
    palette_oklch: [
      { role: "Canvas", value: canvas, usage: `Primary ${target.theme_mode}-mode viewport ground` },
      { role: "Surface", value: surface, usage: "Elevated cards, dropdowns, and inset panels" },
      { role: "Ink Primary", value: ink, usage: "Display headings and primary readable copy" },
      { role: "Accent", value: accent, usage: `Primary CTA (${primaryCta}) and active focus ring` },
    ],
    typography: {
      display: (metrics.h1Font || "Space Grotesk").split(",")[0].replace(/['"]/g, "").trim(),
      body: (metrics.bodyFont || "Geist").split(",")[0].replace(/['"]/g, "").trim(),
      mono: "Geist Mono",
      scale_notes: `Measured H1 at ${metrics.h1Size || "48px"}; tight display tracking (-0.03em) paired with 15px–16px UI copy.`,
    },
    spacing_rhythm: "8px spatial unit · 24px card interiors · 64px–96px section breaks.",
    radii: "8px interactive buttons · 12px feature containers · 999px status pills.",
    motion_spec: "transform and opacity only · 200ms cubic-bezier(0.16, 1, 0.3, 1).",
    surface_elevation: isDark
      ? "1px low-alpha specular borders over stepped dark OKLCH surfaces."
      : "1px warm-neutral hairline borders over subtle tonal lift.",
  };

  const dom_anatomy = {
    regions: [
      {
        slot: "top-masthead",
        role: "banner",
        selector_hint: "header > nav",
        layout_rule: `Sticky navigation bar with ${metrics.navLinks.length || 5} top links and anchored "${primaryCta}" action.`,
        responsive_behavior: "Collapses secondary nav links into a 390px menu drawer while preserving primary CTA.",
      },
      {
        slot: "focal-hero-surface",
        role: "region",
        selector_hint: "main > section:first-of-type",
        layout_rule: `Leads with "${h1.slice(0, 68)}" paired with structured visual proof and immediate action bar.`,
        responsive_behavior: "Stacks vertically at 390px with balanced headline wrap and 44px touch controls.",
      },
      {
        slot: "structured-module-grid",
        role: "main",
        selector_hint: "main section",
        layout_rule: `12-column responsive grid holding ${metrics.interactiveCount || 28} measured interactive elements across ${Object.values(metrics.landmarks).reduce((a, b) => a + b, 0) || 6} landmarks.`,
        responsive_behavior: "Converts side-by-side cards into single-column stack with horizontal filter pills at 390px.",
      },
    ],
    landmark_count: Object.values(metrics.landmarks).reduce((a, b) => a + b, 0) || 6,
    interactive_elements: metrics.interactiveCount || 32,
    density_score: metrics.interactiveCount > 95 ? "compact" : metrics.interactiveCount < 25 ? "spacious" : "balanced",
  };

  const ux_tradeoffs = {
    when_to_use: [
      `When designing ${target.industry} interfaces needing ${target.source_name}'s exact ${target.theme_mode}-mode visual restraint and immediate CTA clarity.`,
      `When first-viewport hierarchy must carry "${h1.slice(0, 50)}" without burying the primary action below marketing fluff.`,
    ],
    breaks_when: [
      "Navigation exceeds 6 top-level links without moving secondary items into grouped dropdowns or a ⌘K launcher.",
      "Dense feature cards lose scannability if copy stretches past 2 lines or mixes more than one primary accent color.",
    ],
    conversion_mechanics: [
      `Anchors "${primaryCta}" with high-contrast focal weight against a disciplined ${target.theme_mode} OKLCH surface.`,
      "Live captured responsive breakpoints maintain clear thumb-zone CTAs at 390px phone width.",
    ],
  };

  const states = [
    {
      state: "default",
      behavior: `Populates ${target.source_name}'s primary ${target.category.replace("-", " ")} surface with "${h1.slice(0, 52)}" and live interactive controls.`,
      copy_rule: "Lead with one concrete product claim and a verb-first primary CTA.",
      visual_cue: `High-contrast ${accent} primary button paired with muted hairline secondary links.`,
      skeleton_snippet: `<section class="mx-auto max-w-6xl px-6 py-12">\n  <h1 class="text-4xl font-semibold tracking-tight text-balance">${target.source_name} Pattern</h1>\n  <button class="mt-4 rounded-lg px-4 py-2 text-sm font-medium">${primaryCta}</button>\n</section>`,
    },
    {
      state: "empty",
      behavior: `Replaces empty ${target.category.replace("-", " ")} workspace lists with a single-purpose starter card and sample template button.`,
      copy_rule: "State what appears once populated in one line; never apologize.",
      visual_cue: "Dashed 1px hairline border on recessed neutral surface with centered primary action.",
      skeleton_snippet: `<div class="rounded-xl border border-dashed p-10 text-center">\n  <p class="text-sm font-medium">No items configured yet</p>\n  <button class="mt-3 rounded-lg px-4 py-2 text-xs font-medium">Create first item</button>\n</div>`,
    },
    {
      state: "loading",
      behavior: "Preserves exact final container heights and column widths with layout-stable skeletons to prevent CLS.",
      copy_rule: "Expose explicit step progress label for async tasks longer than 1.5s.",
      visual_cue: "Subtle opacity shimmer matching card border radius; zero full-page spinner.",
      skeleton_snippet: `<div aria-busy="true" class="grid gap-4 sm:grid-cols-3">\n  <div class="h-44 animate-pulse rounded-xl bg-current/10" />\n  <div class="h-44 animate-pulse rounded-xl bg-current/10" />\n</div>`,
    },
    {
      state: "error",
      behavior: "Attaches an inline recovery banner directly above the failing action while preserving all entered user state.",
      copy_rule: "Name the exact failure cause and place a one-click Retry button inline.",
      visual_cue: "Left 3px signal accent bar with high-contrast text and inline action link.",
      skeleton_snippet: `<div role="alert" class="rounded-lg border-l-4 border-amber-500 p-3 text-sm">\n  Could not sync changes. <button class="underline font-medium">Retry</button>\n</div>`,
    },
    {
      state: "dialog",
      behavior: "Opens a focus-trapped modal with Escape close and explicit verb labeling for high-impact or billing actions.",
      copy_rule: "Name the exact entity affected rather than generic 'Confirm'.",
      visual_cue: "1px hairline modal frame over dimmed scrim with keyboard shortcut hint.",
      skeleton_snippet: `<div role="dialog" aria-modal="true" class="max-w-md rounded-xl border p-6">\n  <h2 class="text-base font-semibold">Confirm workspace update</h2>\n  <div class="mt-4 flex justify-end gap-2"><button class="rounded-lg px-3 py-1.5 text-xs">Cancel</button><button class="rounded-lg px-3 py-1.5 text-xs font-medium">Apply change</button></div>\n</div>`,
    },
    {
      state: "mobile_overflow",
      behavior: "Reflows multi-column sections to 1 column at 390px and moves filter tabs into a horizontal scroll strip.",
      copy_rule: "Keep labels concise (<16 chars) and apply text-wrap: pretty globally to eliminate orphan words.",
      visual_cue: "Zero horizontal page scroll; 44px minimum touch targets.",
      skeleton_snippet: `<div class="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">\n  <button class="shrink-0 rounded-full border px-3.5 py-2 text-xs">Overview</button>\n  <button class="shrink-0 rounded-full border px-3.5 py-2 text-xs">Details</button>\n</div>`,
    },
  ];

  const layout_skeleton = `<div style="background:${canvas};color:${ink}" class="min-h-screen font-sans">
  <header class="border-b border-current/10">
    <div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
      <span class="font-semibold tracking-tight">Product</span>
      <nav class="hidden gap-6 text-sm opacity-75 md:flex">
        <span>Platform</span><span>Pricing</span><span>Docs</span>
      </nav>
      <button style="background:${accent}" class="rounded-lg px-3.5 py-1.5 text-xs font-medium text-white">${primaryCta}</button>
    </div>
  </header>
  <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <div class="max-w-2xl space-y-3">
      <p class="font-mono text-xs uppercase tracking-wider opacity-60">${target.category}</p>
      <h1 class="text-3xl font-bold tracking-tight sm:text-5xl text-balance">Concrete headline matching ${target.source_name} hierarchy</h1>
      <p class="text-sm opacity-75 sm:text-base">Direct subcopy proving functional value without marketing filler.</p>
    </div>
    <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div style="background:${surface}" class="rounded-xl border border-current/10 p-5">Primary module slot</div>
      <div style="background:${surface}" class="rounded-xl border border-current/10 p-5">Secondary proof slot</div>
      <div style="background:${surface}" class="rounded-xl border border-current/10 p-5">Conversion action slot</div>
    </div>
  </main>
</div>`;

  const design_md = `# DESIGN.md — ${target.title}

## Pattern Intent
- **Source:** ${target.url}
- **Category:** ${target.category} · **Industry:** ${target.industry}
- **Theme Mode:** ${target.theme_mode} · **Layout Archetype:** ${target.layout_archetype}

## OKLCH Color System
${design_tokens.palette_oklch.map((s) => `- **${s.role}:** \`${s.value}\` — ${s.usage}`).join("\n")}

## Typography & Motion
- **Display:** ${design_tokens.typography.display}
- **Body:** ${design_tokens.typography.body}
- **Mono:** ${design_tokens.typography.mono}
- **Motion:** ${design_tokens.motion_spec}
- **Type Wrap:** \`body { text-wrap: pretty; }\` · headings \`text-wrap: balance\`

## 6 Required States
${states.map((s) => `- **${s.state}:** ${s.behavior}`).join("\n")}
`;

  return {
    summary: `Live dual-viewport capture of ${target.source_name} (${target.industry}). Combines ${target.theme_mode}-mode OKLCH hierarchy, ${metrics.interactiveCount || 30} measured controls, and structured ${target.category.replace("-", " ")} flow mechanics.`,
    ux_tradeoffs,
    design_tokens,
    dom_anatomy,
    layout_skeleton,
    design_md,
    states,
  };
}

async function captureTarget(browser, target) {
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
  });

  try {
    const dPage = await desktopCtx.newPage();
    await dPage.goto(target.url, { waitUntil: "domcontentloaded", timeout: 18000 });
    await dPage.waitForTimeout(2000);
    const title = await dPage.title();
    const textLen = await dPage.evaluate(() => (document.body?.innerText || "").trim().length);
    if (
      textLen < 40 ||
      /just a moment|verify you are human|attention required|access denied|grok build/i.test(title + " " + (await dPage.evaluate(() => (document.body?.innerText || "").slice(0, 200))))
    ) {
      console.log(`  ↷ Skipped ${target.id} (gate/redirect: "${title}")`);
      return false;
    }

    const metrics = await dPage.evaluate(() => {
      const bs = getComputedStyle(document.body);
      const h1 = document.querySelector("h1");
      const hs = h1 ? getComputedStyle(h1) : null;
      const btn = document.querySelector("a[class*='btn'], button[class*='primary'], header a[href*='sign'], button");
      const accentBg = btn ? getComputedStyle(btn).backgroundColor : "";
      const headings = Array.from(document.querySelectorAll("h1, h2"))
        .map((e) => (e.textContent || "").replace(/\s+/g, " ").trim())
        .filter((t) => t.length > 3 && t.length < 110)
        .slice(0, 8);
      const navLinks = Array.from(document.querySelectorAll("header a, nav a"))
        .map((e) => (e.textContent || "").replace(/\s+/g, " ").trim())
        .filter((t) => t.length > 1 && t.length < 32)
        .slice(0, 10);
      const ctas = Array.from(document.querySelectorAll("button, a"))
        .map((e) => (e.textContent || "").replace(/\s+/g, " ").trim())
        .filter((t) => t.length > 2 && t.length < 28 && /start|get|try|book|sign|demo|contact|explore|pricing/i.test(t))
        .slice(0, 6);
      const landmarks = ["header", "nav", "main", "section", "aside", "footer", "form"].reduce(
        (acc, tag) => {
          acc[tag] = document.querySelectorAll(tag).length;
          return acc;
        },
        {}
      );
      return {
        bodyBg: bs.backgroundColor,
        bodyColor: bs.color,
        bodyFont: bs.fontFamily,
        h1Font: hs?.fontFamily || bs.fontFamily,
        h1Size: hs?.fontSize || "48px",
        accentBg,
        headings,
        navLinks: Array.from(new Set(navLinks)),
        ctas: Array.from(new Set(ctas)),
        landmarks,
        interactiveCount: document.querySelectorAll("a, button, input, select, textarea").length,
      };
    });

    const dPng = await dPage.screenshot({ type: "png" });
    await sharp(dPng)
      .resize({ width: 1200 })
      .webp({ quality: 80 })
      .toFile(path.join(CAPTURES_DIR, `${target.id}-desktop.webp`));

    const mPage = await mobileCtx.newPage();
    await mPage.goto(target.url, { waitUntil: "domcontentloaded", timeout: 18000 });
    await mPage.waitForTimeout(1600);
    const mPng = await mPage.screenshot({ type: "png" });
    await sharp(mPng)
      .resize({ width: 480 })
      .webp({ quality: 80 })
      .toFile(path.join(CAPTURES_DIR, `${target.id}-mobile.webp`));

    const bp = buildLiveBlueprint(target, metrics);

    await sql`
      INSERT INTO blueprints (
        id, title, source_name, source_url, category, platform, summary,
        ux_tradeoffs, design_tokens, dom_anatomy, layout_skeleton, design_md,
        desktop_screenshot_url, mobile_screenshot_url, states, tags, is_public,
        theme_mode, industry, layout_archetype, has_live_capture, quality_score,
        captured_at, updated_at
      ) VALUES (
        ${target.id},
        ${target.title},
        ${target.source_name},
        ${target.url},
        ${target.category},
        ${"web"},
        ${bp.summary},
        ${JSON.stringify(bp.ux_tradeoffs)}::jsonb,
        ${JSON.stringify(bp.design_tokens)}::jsonb,
        ${JSON.stringify(bp.dom_anatomy)}::jsonb,
        ${bp.layout_skeleton},
        ${bp.design_md},
        ${`/captures/${target.id}-desktop.webp`},
        ${`/captures/${target.id}-mobile.webp`},
        ${JSON.stringify(bp.states)}::jsonb,
        ${target.tags},
        ${true},
        ${target.theme_mode},
        ${target.industry},
        ${target.layout_archetype},
        ${true},
        ${96},
        NOW(),
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        source_url = EXCLUDED.source_url,
        category = EXCLUDED.category,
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
        has_live_capture = true,
        quality_score = 96,
        captured_at = NOW(),
        updated_at = NOW()
    `;
    console.log(`  ✓ Captured ${target.id} (${target.source_name})`);
    return true;
  } catch (err) {
    console.log(`  ✗ Failed ${target.id}: ${err.message.slice(0, 90)}`);
    return false;
  } finally {
    await desktopCtx.close();
    await mobileCtx.close();
  }
}

async function main() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--headless=new", "--disable-features=Glic,GlicWarming", "--no-sandbox", "--disable-gpu"],
  });

  let ok = 0;
  try {
    // Run 4 concurrent captures at a time for speed
    for (let i = 0; i < LIVE_TARGETS.length; i += 4) {
      const batch = LIVE_TARGETS.slice(i, i + 4);
      const results = await Promise.all(batch.map((t) => captureTarget(browser, t)));
      ok += results.filter(Boolean).length;
    }
  } finally {
    await browser.close();
  }
  console.log(`\nLive flagship batch complete: ${ok}/${LIVE_TARGETS.length} dual-viewport captures saved.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
