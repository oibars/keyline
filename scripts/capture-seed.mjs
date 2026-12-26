import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { neon } from "@neondatabase/serverless";

// Load .env.local
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const idx = trimmed.indexOf("=");
    const k = trimmed.slice(0, idx).trim();
    const v = trimmed.slice(idx + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const CAPTURES_DIR = path.resolve(process.cwd(), "public/captures");
fs.mkdirSync(CAPTURES_DIR, { recursive: true });

const TARGETS = [
  {
    id: "cursor-agent-composer",
    source_name: "Cursor",
    title: "Cursor — Agentic Code Diff & Composer Workflow",
    url: "https://cursor.com/features",
    category: "ai-agentic",
    tags: ["ai-agentic", "diffs", "composer", "developer-ux", "dark-mode"],
    focus: "Inline code diffs, agent tool execution feedback, and multi-file edit approvals.",
  },
  {
    id: "vercel-ai-streaming",
    source_name: "Vercel",
    title: "Vercel — AI Agent Infrastructure & Stream Cards",
    url: "https://vercel.com/ai",
    category: "ai-agentic",
    tags: ["ai-agentic", "streaming", "grid-lines", "monochrome", "developer"],
    focus: "Architectural hairline grid framing, streaming UI demos, and high-contrast typographic hierarchy.",
  },
  {
    id: "linear-command-workspace",
    source_name: "Linear",
    title: "Linear — Keyboard-First Issue & Command Surface",
    url: "https://linear.app/features",
    category: "navigation-command",
    tags: ["command-palette", "keyboard", "dark-surface", "saas", "high-density"],
    focus: "Low-glare dark tonal layering, keyboard shortcut badges, and dense list hierarchy.",
  },
  {
    id: "raycast-command-launcher",
    source_name: "Raycast",
    title: "Raycast — Quick-Action Palette & Pro Tier Switch",
    url: "https://www.raycast.com/pro",
    category: "navigation-command",
    tags: ["command-bar", "shortcuts", "extensions", "pricing", "dark-mode"],
    focus: "Command-bar focus states, compact action rows, and Pro tier feature comparison.",
  },
  {
    id: "stripe-pricing-matrix",
    source_name: "Stripe",
    title: "Stripe — Transparent Usage & Tiered Pricing",
    url: "https://stripe.com/pricing",
    category: "pricing-conversion",
    tags: ["pricing", "conversion", "fintech", "trust", "light-mode"],
    focus: "Two-column standard vs custom pricing hierarchy, transparent fee math, and expandable comparison grid.",
  },
  {
    id: "posthog-usage-pricing",
    source_name: "PostHog",
    title: "PostHog — Interactive Usage Calculator & Pricing",
    url: "https://posthog.com/pricing",
    category: "pricing-conversion",
    tags: ["pricing", "calculator", "transparent", "developer", "light-mode"],
    focus: "Self-serve volume estimator, clear free-tier threshold callouts, and honest technical copy.",
  },
  {
    id: "supabase-studio-console",
    source_name: "Supabase",
    title: "Supabase — Postgres Studio & Feature Architecture",
    url: "https://supabase.com/features",
    category: "saas-dashboard",
    tags: ["dashboard", "database", "developer-console", "bento", "dark-mode"],
    focus: "Modular bento feature grid, filterable developer capability cards, and clean code previews.",
  },
  {
    id: "resend-dev-sandbox",
    source_name: "Resend",
    title: "Resend — Split Code Preview & API Experience",
    url: "https://resend.com/features",
    category: "developer-docs",
    tags: ["developer-docs", "code-preview", "api", "tabs", "dark-mode"],
    focus: "Language-tabbed code blocks, live webhook/delivery status anatomy, and restrained monochrome contrast.",
  },
  {
    id: "calcom-booking-scheduler",
    source_name: "Cal.com",
    title: "Cal.com — Zero-Friction Slot Picker & Intake",
    url: "https://cal.com/scheduling",
    category: "booking-intake",
    tags: ["booking", "calendar", "scheduling", "intake", "light-mode"],
    focus: "Three-pane meeting summary, calendar month grid, and timezone-aware time slot picker.",
  },
  {
    id: "clerk-auth-components",
    source_name: "Clerk",
    title: "Clerk — Passkey Auth, Org Switcher & Setup States",
    url: "https://clerk.com/docs",
    category: "onboarding-flow",
    tags: ["onboarding", "auth", "passkeys", "org-switcher", "components"],
    focus: "Drop-in authentication state handling, multi-tenant org switching, and progressive onboarding.",
  },
  {
    id: "mintlify-structured-docs",
    source_name: "Mintlify",
    title: "Mintlify — Structured API Docs & AI Search Bar",
    url: "https://mintlify.com",
    category: "developer-docs",
    tags: ["documentation", "search", "ai-assistant", "sidebar", "light-mode"],
    focus: "Three-column docs rail, instant Cmd+K search, and contextual AI answer drawer.",
  },
  {
    id: "figma-editorial-product",
    source_name: "Figma",
    title: "Figma — Interactive Canvas & Editorial Product Story",
    url: "https://www.figma.com/design/",
    category: "editorial-landing",
    tags: ["editorial", "canvas", "collaboration", "design-system", "light-mode"],
    focus: "High-contrast editorial typography paired with direct interactive canvas framing and structured CTAs.",
  },
];

async function extractPageMetrics(page) {
  return page.evaluate(() => {
    const bodyStyle = getComputedStyle(document.body);
    const h1 = document.querySelector("h1");
    const h1Style = h1 ? getComputedStyle(h1) : null;
    const headings = Array.from(document.querySelectorAll("h1, h2, h3"))
      .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 2 && t.length < 110)
      .slice(0, 10);
    const navLinks = Array.from(document.querySelectorAll("header a, nav a"))
      .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 1 && t.length < 36)
      .slice(0, 10);
    const ctas = Array.from(document.querySelectorAll("button, a"))
      .map((el) => (el.textContent || "").replace(/\s+/g, " ").trim())
      .filter((t) => t.length > 2 && t.length < 32)
      .slice(0, 10);
    const landmarks = ["header", "nav", "main", "section", "aside", "footer", "form"].reduce(
      (acc, tag) => {
        acc[tag] = document.querySelectorAll(tag).length;
        return acc;
      },
      {}
    );
    return {
      title: document.title,
      bodyBg: bodyStyle.backgroundColor,
      bodyColor: bodyStyle.color,
      bodyFont: bodyStyle.fontFamily,
      h1Font: h1Style?.fontFamily || bodyStyle.fontFamily,
      h1Size: h1Style?.fontSize || "48px",
      headings,
      navLinks: Array.from(new Set(navLinks)),
      ctas: Array.from(new Set(ctas)),
      landmarks,
      interactiveCount: document.querySelectorAll("a, button, input, select, textarea").length,
    };
  });
}

async function synthesizeBlueprint(target, metrics) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const fallback = {
    summary: `${target.source_name}'s ${target.category.replace("-", " ")} pattern demonstrates disciplined hierarchy for ${target.focus.toLowerCase()}`,
    ux_tradeoffs: {
      when_to_use: [
        `When building a ${target.category.replace("-", " ")} experience focused on ${target.focus.toLowerCase()}`,
        "When users evaluate credibility within the first viewport and need explicit interactive affordances.",
      ],
      breaks_when: [
        "Information density climbs without clear visual grouping or keyboard shortcuts.",
        "Mobile 390px viewports inherit multi-column desktop grids without collapsing secondary controls.",
      ],
      conversion_mechanics: [
        "Single primary CTA above the fold paired with concrete visual proof.",
        "Predictable hairline borders and disciplined spacing reduce cognitive load.",
      ],
    },
    design_tokens: {
      palette_oklch: [
        { role: "Canvas", value: "oklch(0.15 0.01 255)", usage: "Primary page background" },
        { role: "Surface", value: "oklch(0.20 0.012 255)", usage: "Elevated cards and panels" },
        { role: "Ink", value: "oklch(0.95 0.006 255)", usage: "Primary headlines and body text" },
        { role: "Accent", value: "oklch(0.62 0.19 258)", usage: "Primary action and active tab state" },
      ],
      typography: {
        display: metrics.h1Font?.split(",")[0]?.replace(/['"]/g, "") || "Space Grotesk",
        body: metrics.bodyFont?.split(",")[0]?.replace(/['"]/g, "") || "Geist",
        mono: "Geist Mono",
        scale_notes: `Display H1 at ${metrics.h1Size || "48px"} with tight tracking (-0.03em); 15px body copy.`,
      },
      spacing_rhythm: "8px base grid, 24px card interiors, 64px–96px section breaks.",
      radii: "8px controls, 12px cards, 999px status badges.",
      motion_spec: "transform and opacity only, 200ms cubic-bezier(0.16, 1, 0.3, 1).",
      surface_elevation: "1px hairline borders with subtle tonal steps rather than drop shadows.",
    },
    dom_anatomy: {
      regions: [
        {
          slot: "masthead",
          role: "banner",
          selector_hint: "header > nav",
          layout_rule: `Sticky 56px navigation with ${metrics.navLinks.length || 5} top-level destinations.`,
          responsive_behavior: "Collapses links into mobile drawer at <768px while preserving primary CTA.",
        },
        {
          slot: "focal-header",
          role: "region",
          selector_hint: "main > section:first-of-type",
          layout_rule: "Constrained headline column paired with live interactive product framing.",
          responsive_behavior: "Stacks vertically at 390px with balanced headline wrapping.",
        },
        {
          slot: "pattern-grid",
          role: "main",
          selector_hint: "main section",
          layout_rule: "Responsive 12-column CSS grid with hairline dividers.",
          responsive_behavior: "Single-column cards with horizontal chip filter rail at 390px.",
        },
      ],
      landmark_count: Object.values(metrics.landmarks || {}).reduce((a, b) => a + b, 0) || 6,
      interactive_elements: metrics.interactiveCount || 32,
      density_score: metrics.interactiveCount > 90 ? "compact" : "balanced",
    },
    layout_skeleton: `<section class="mx-auto max-w-6xl px-4 py-14 sm:px-6">
  <header class="max-w-2xl space-y-3">
    <p class="font-mono text-xs uppercase tracking-wider opacity-60">${target.category}</p>
    <h1 class="text-4xl font-semibold tracking-tight text-balance">${target.title}</h1>
    <p class="text-base opacity-75">${target.focus}</p>
  </header>
  <div class="mt-10 grid gap-4 md:grid-cols-3">
    <div class="rounded-xl border border-current/10 p-5">Primary module</div>
    <div class="rounded-xl border border-current/10 p-5">Secondary module</div>
    <div class="rounded-xl border border-current/10 p-5">Action rail</div>
  </div>
</section>`,
    design_md: `# DESIGN.md — ${target.title}\n\n- **Source:** ${target.url}\n- **Category:** ${target.category}\n- **Focus:** ${target.focus}\n- **Motion:** transform + opacity only, expo-out (cubic-bezier(0.16, 1, 0.3, 1))\n- **Type Wrap:** \`body { text-wrap: pretty; }\`, headings \`text-wrap: balance\``,
    states: [
      {
        state: "default",
        behavior: `Renders core ${target.source_name} pattern with primary action visible above the fold.`,
        copy_rule: "Lead with concrete capability statement and crisp verb-first CTA.",
        visual_cue: "Clear primary button hierarchy separated from muted secondary links.",
        skeleton_snippet: `<div class="rounded-xl border p-6">\n  <h2 class="text-lg font-semibold">Active workspace view</h2>\n</div>`,
      },
      {
        state: "empty",
        behavior: "Displays a focused zero-state card with 1 sentence explaining the first step and a single CTA.",
        copy_rule: "Avoid apologetic copy; name the exact artifact the user creates next.",
        visual_cue: "Dashed 1px hairline frame with muted icon mark.",
        skeleton_snippet: `<div class="rounded-xl border border-dashed p-10 text-center">\n  <p class="text-sm font-medium">No records yet</p>\n  <button class="mt-3 rounded-lg px-4 py-2 text-sm">Create first item</button>\n</div>`,
      },
      {
        state: "loading",
        behavior: "Locks exact card dimensions with subtle neutral skeleton blocks to maintain zero CLS.",
        copy_rule: "Show explicit phase label when async work exceeds 1.5 seconds.",
        visual_cue: "Low-contrast tonal pulse matching card border radius.",
        skeleton_snippet: `<div aria-busy="true" class="grid gap-4 sm:grid-cols-3">\n  <div class="h-40 animate-pulse rounded-xl bg-current/10" />\n</div>`,
      },
      {
        state: "error",
        behavior: "Shows inline recovery banner attached to the failing module without wiping form inputs.",
        copy_rule: "State what failed and provide an immediate one-click Retry button.",
        visual_cue: "3px left amber/red signal bar + crisp error summary.",
        skeleton_snippet: `<div role="alert" class="rounded-lg border-l-4 border-amber-600 p-3 text-sm">\n  Request timed out. <button class="underline">Retry now</button>\n</div>`,
      },
      {
        state: "dialog",
        behavior: "Focus-trapped confirmation modal with Escape close and verb-specific destructive button.",
        copy_rule: "Name the exact consequence and item being modified.",
        visual_cue: "Hairline bordered surface over subtle dimmed backdrop.",
        skeleton_snippet: `<div role="dialog" aria-modal="true" class="max-w-md rounded-xl border p-6">\n  <h3 class="text-base font-semibold">Confirm destructive change</h3>\n</div>`,
      },
      {
        state: "mobile_overflow",
        behavior: "Collapses multi-column grids to single column at 390px and converts dense controls to horizontal scroll chips.",
        copy_rule: "Keep chip labels concise (<16 chars) and prevent orphan trailing words.",
        visual_cue: "Zero horizontal document scroll; 44px touch target height.",
        skeleton_snippet: `<div class="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">\n  <button class="shrink-0 rounded-full border px-3.5 py-2 text-xs">Filter</button>\n</div>`,
      },
    ],
  };

  if (!apiKey) return fallback;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://ux.ibars.com",
        "X-Title": "Keyline Seed Pipeline",
      },
      body: JSON.stringify({
        model: "google/gemini-3.8-flash",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "user",
            content: `Generate a high-craft, specific, zero-fluff executable UX blueprint JSON for ${target.source_name} (${target.url}).
Focus area: ${target.focus}
Category: ${target.category}
Real extracted DOM metrics from live Chrome capture:
${JSON.stringify(metrics, null, 2)}

Rules:
- Zero AI-slop words (no "seamless", "elevate", "vibrant", "stunning", "effortless", "unlock").
- Colors MUST be valid OKLCH strings matching whether the real page bodyBg (${metrics.bodyBg}) is dark or light.
- Provide specific, opinionated UX tradeoffs and concrete, realistic 6-state matrix entries (default, empty, loading, error, dialog, mobile_overflow) tailored to ${target.source_name}'s exact pattern.
- Provide a clean de-branded Tailwind HTML layout_skeleton (12-25 lines) and a crisp ready-to-paste DESIGN.md.
Return STRICT JSON with keys: summary, ux_tradeoffs, design_tokens, dom_anatomy, layout_skeleton, design_md, states.`,
          },
        ],
      }),
    });

    if (res.ok) {
      const json = await res.json();
      const raw = json.choices?.[0]?.message?.content?.trim() || "";
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleaned);
      return {
        summary: parsed.summary || fallback.summary,
        ux_tradeoffs: parsed.ux_tradeoffs || fallback.ux_tradeoffs,
        design_tokens: parsed.design_tokens || fallback.design_tokens,
        dom_anatomy: parsed.dom_anatomy || fallback.dom_anatomy,
        layout_skeleton: parsed.layout_skeleton || fallback.layout_skeleton,
        design_md: parsed.design_md || fallback.design_md,
        states: Array.isArray(parsed.states) && parsed.states.length === 6 ? parsed.states : fallback.states,
      };
    }
  } catch (err) {
    console.warn(`[LLM fallback] ${target.id}:`, err.message);
  }
  return fallback;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL missing in .env.local");
  }
  const sql = neon(process.env.DATABASE_URL);
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      "--headless=new",
      "--disable-features=Glic,GlicWarming",
      "--no-sandbox",
      "--disable-gpu",
    ],
  });

  let successCount = 0;
  try {
    for (const target of TARGETS) {
      console.log(`\n→ Capturing ${target.source_name} (${target.url})...`);
      const desktopContext = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      });
      const mobileContext = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
      });

      try {
        const dPage = await desktopContext.newPage();
        await dPage.goto(target.url, { waitUntil: "domcontentloaded", timeout: 20000 });
        await dPage.waitForTimeout(2200);
        const bodyTextLen = await dPage.evaluate(() => (document.body?.innerText || "").trim().length);
        const pageTitle = await dPage.title();
        if (
          bodyTextLen < 40 ||
          /just a moment|verify you are human|attention required/i.test(pageTitle)
        ) {
          console.warn(`  Skipping ${target.source_name} (blocked or challenge page: "${pageTitle}")`);
          continue;
        }

        const metrics = await extractPageMetrics(dPage);
        const desktopPng = await dPage.screenshot({ type: "png" });
        const desktopWebpPath = path.join(CAPTURES_DIR, `${target.id}-desktop.webp`);
        await sharp(desktopPng).resize({ width: 1280 }).webp({ quality: 82 }).toFile(desktopWebpPath);

        const mPage = await mobileContext.newPage();
        await mPage.goto(target.url, { waitUntil: "domcontentloaded", timeout: 20000 });
        await mPage.waitForTimeout(1800);
        const mobilePng = await mPage.screenshot({ type: "png" });
        const mobileWebpPath = path.join(CAPTURES_DIR, `${target.id}-mobile.webp`);
        await sharp(mobilePng).resize({ width: 520 }).webp({ quality: 82 }).toFile(mobileWebpPath);

        const enriched = await synthesizeBlueprint(target, metrics);

        await sql`
          INSERT INTO blueprints (
            id, title, source_name, source_url, category, platform, summary,
            ux_tradeoffs, design_tokens, dom_anatomy, layout_skeleton, design_md,
            desktop_screenshot_url, mobile_screenshot_url, states, tags, is_public, captured_at, updated_at
          ) VALUES (
            ${target.id},
            ${target.title},
            ${target.source_name},
            ${target.url},
            ${target.category},
            ${"web"},
            ${enriched.summary},
            ${JSON.stringify(enriched.ux_tradeoffs)}::jsonb,
            ${JSON.stringify(enriched.design_tokens)}::jsonb,
            ${JSON.stringify(enriched.dom_anatomy)}::jsonb,
            ${enriched.layout_skeleton},
            ${enriched.design_md},
            ${`/captures/${target.id}-desktop.webp`},
            ${`/captures/${target.id}-mobile.webp`},
            ${JSON.stringify(enriched.states)}::jsonb,
            ${target.tags},
            ${true},
            NOW(),
            NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title,
            source_name = EXCLUDED.source_name,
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
            captured_at = NOW(),
            updated_at = NOW()
        `;

        successCount += 1;
        console.log(`  ✓ Captured & seeded ${target.id} (desktop + mobile WebP + Neon row)`);
      } catch (err) {
        console.warn(`  ✗ Failed ${target.id}:`, err.message);
      } finally {
        await desktopContext.close();
        await mobileContext.close();
      }
    }
  } finally {
    await browser.close();
  }

  console.log(`\nDone! Successfully captured & seeded ${successCount}/${TARGETS.length} blueprints.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
