import * as cheerio from "cheerio";
import type {
  Blueprint,
  BlueprintCategory,
  DesignTokens,
  DomAnatomy,
  LayoutArchetype,
  StateSpec,
  UxTradeoffs,
} from "./types";
import { upsertBlueprint } from "./db";

const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\.0\.0\.0$/,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^\[?::1\]?$/,
  /^\[?fc/i,
  /^\[?fd/i,
  /^\[?fe80/i,
  /\.local$/i,
  /\.internal$/i,
];

export function validatePublicHttpUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error("Invalid URL format. Include https://");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Only http and https URLs are allowed.");
  }
  const host = parsed.hostname.toLowerCase();
  if (BLOCKED_HOST_PATTERNS.some((pattern) => pattern.test(host))) {
    throw new Error("Private, local, or metadata network URLs are blocked.");
  }
  return parsed;
}

export interface ExtractedDomSignals {
  url: string;
  hostname: string;
  title: string;
  description: string;
  ogImage: string | null;
  headings: string[];
  navLinks: string[];
  ctas: string[];
  formCount: number;
  landmarkCounts: Record<string, number>;
  cssVars: string[];
  fontHints: string[];
  themeColor: string | null;
  interactiveCount: number;
}

export async function extractDomSignalsFromUrl(rawUrl: string): Promise<ExtractedDomSignals> {
  const url = validatePublicHttpUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  let html = "";
  try {
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) {
      throw new Error(`Target responded with HTTP ${res.status}`);
    }
    html = (await res.text()).slice(0, 350_000);
  } finally {
    clearTimeout(timer);
  }

  const $ = cheerio.load(html);
  const title = ($("title").first().text() || url.hostname).trim().slice(0, 120);
  const description = (
    $('meta[name="description"]').attr("content") ||
    $('meta[property="og:description"]').attr("content") ||
    ""
  )
    .trim()
    .slice(0, 320);

  const rawOg = $('meta[property="og:image"]').attr("content")?.trim() || null;
  let ogImage: string | null = null;
  if (rawOg) {
    try {
      ogImage = new URL(rawOg, url).toString();
    } catch {
      ogImage = null;
    }
  }

  const headings = $("h1, h2, h3")
    .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
    .get()
    .filter((t) => t.length > 2 && t.length < 120)
    .slice(0, 14);

  const navLinks = $("header a, nav a")
    .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
    .get()
    .filter((t) => t.length > 1 && t.length < 40)
    .slice(0, 14);

  const ctas = $("button, a[class*='btn'], a[class*='button'], a[href*='signup'], a[href*='start'], a[href*='pricing']")
    .map((_, el) => $(el).text().replace(/\s+/g, " ").trim())
    .get()
    .filter((t) => t.length > 1 && t.length < 48)
    .slice(0, 12);

  const landmarkTags = ["header", "nav", "main", "section", "aside", "footer", "form"];
  const landmarkCounts: Record<string, number> = {};
  for (const tag of landmarkTags) {
    landmarkCounts[tag] = $(tag).length;
  }

  const inlineCss = $("style")
    .map((_, el) => $(el).text())
    .get()
    .join("\n")
    .slice(0, 80_000);

  const cssVars = Array.from(
    new Set((inlineCss.match(/--[a-zA-Z0-9-_]+\s*:\s*[^;}{]{1,60}/g) ?? []).slice(0, 30))
  );

  const fontHints = Array.from(
    new Set(
      [
        ...(inlineCss.match(/font-family\s*:\s*([^;}{]+)/gi) ?? []).map((m) =>
          m.replace(/font-family\s*:\s*/i, "").trim()
        ),
        ...$('link[href*="fonts.googleapis.com"]')
          .map((_, el) => $(el).attr("href") || "")
          .get(),
      ].slice(0, 10)
    )
  );

  const themeColor = $('meta[name="theme-color"]').attr("content")?.trim() || null;
  const interactiveCount = $("a, button, input, select, textarea, [role='button']").length;

  return {
    url: url.toString(),
    hostname: url.hostname.replace(/^www\./, ""),
    title,
    description,
    ogImage,
    headings,
    navLinks: Array.from(new Set(navLinks)),
    ctas: Array.from(new Set(ctas)),
    formCount: $("form").length,
    landmarkCounts,
    cssVars,
    fontHints,
    themeColor,
    interactiveCount,
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function normalizeParsedTokens(raw: unknown, fallback: DesignTokens): DesignTokens {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Record<string, unknown>;
  if (Array.isArray(obj.palette_oklch) && obj.palette_oklch.length >= 3) {
    return {
      ...fallback,
      ...(obj as Partial<DesignTokens>),
    };
  }
  const palette: DesignTokens["palette_oklch"] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string" && v.includes("oklch(") && !v.includes("gradient")) {
      palette.push({
        role: k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        value: v.trim(),
        usage: `Extracted ${k.replace(/_/g, " ")} token`,
      });
    }
  }
  return {
    ...fallback,
    palette_oklch: palette.length >= 3 ? palette.slice(0, 6) : fallback.palette_oklch,
  };
}

function normalizeParsedDom(raw: unknown, fallback: DomAnatomy): DomAnatomy {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Record<string, unknown>;
  if (Array.isArray(obj.regions) && obj.regions.length > 0) {
    return {
      ...fallback,
      ...(obj as Partial<DomAnatomy>),
    };
  }
  return fallback;
}

function buildFallbackBlueprint(
  signals: ExtractedDomSignals,
  category: BlueprintCategory
): Omit<Blueprint, "created_at" | "updated_at"> {
  const brand = signals.hostname.split(".")[0] || "product";
  const sourceName = brand.charAt(0).toUpperCase() + brand.slice(1);
  const id = `${slugify(signals.hostname)}-${slugify(category.split("-")[0] || "web")}`;
  const headline = signals.headings[0] || signals.title;

  const designTokens: DesignTokens = {
    palette_oklch: [
      { role: "Canvas", value: "oklch(0.975 0.005 250)", usage: "Primary page ground" },
      { role: "Surface", value: "oklch(0.955 0.007 250)", usage: "Elevated cards and side panels" },
      { role: "Ink Primary", value: "oklch(0.19 0.014 255)", usage: "Primary copy and display headlines" },
      { role: "Accent", value: "oklch(0.52 0.18 258)", usage: "Primary CTA and active focus indicators" },
    ],
    typography: {
      display: signals.fontHints[0] || "Space Grotesk",
      body: "Geist",
      mono: "Geist Mono",
      scale_notes: "Tight display tracking (-0.03em) paired with 15px–16px body copy and tabular numerals.",
    },
    spacing_rhythm: "8px base unit with 24px card padding and 64px–96px section cadence.",
    radii: "8px interactive controls, 12px cards, 999px status pills.",
    motion_spec: "transform and opacity only, 180ms–260ms cubic-bezier(0.16, 1, 0.3, 1).",
    surface_elevation: "1px hairline borders over subtle tonal step shifts instead of heavy drop shadows.",
  };

  const domAnatomy: DomAnatomy = {
    regions: [
      {
        slot: "top-masthead",
        role: "banner",
        selector_hint: "header > nav",
        layout_rule: `Sticky 60px bar with ${signals.navLinks.length || 4} links and primary CTA`,
        responsive_behavior: "Collapses links into slide-over drawer at <768px while keeping primary CTA visible.",
      },
      {
        slot: "hero-or-workspace-header",
        role: "region",
        selector_hint: "main > section:first-of-type",
        layout_rule: "Single-column focal header or 2-column split with live preview surface.",
        responsive_behavior: "Stacks vertically at 390px with CTA above secondary preview.",
      },
      {
        slot: "primary-content-grid",
        role: "main",
        selector_hint: "main",
        layout_rule: "12-column CSS grid snapping to 2 columns on tablet and 1 column on mobile.",
        responsive_behavior: "Converts side-by-side comparison matrices into segmented tabs at 390px.",
      },
    ],
    landmark_count: Object.values(signals.landmarkCounts).reduce((a, b) => a + b, 0) || 4,
    interactive_elements: signals.interactiveCount || 18,
    density_score: signals.interactiveCount > 80 ? "compact" : "balanced",
  };

  const states: StateSpec[] = [
    {
      state: "default",
      behavior: `Displays "${headline}" with immediate primary action (${signals.ctas[0] || "Get started"}) above the fold.`,
      copy_rule: "Lead with concrete product action and measurable proof.",
      visual_cue: "High-contrast primary button paired with muted hairline secondary controls.",
      skeleton_snippet: `<section class="mx-auto max-w-6xl px-6 py-16">\n  <h1 class="text-4xl font-semibold tracking-tight">${headline}</h1>\n</section>`,
    },
    {
      state: "empty",
      behavior: "Replaces blank lists with a centered single-action card explaining what appears after first item creation.",
      copy_rule: "State what is missing in 1 sentence + verb-first CTA button.",
      visual_cue: "Dashed 1px hairline border on tinted neutral surface.",
      skeleton_snippet: `<div class="rounded-xl border border-dashed p-10 text-center">\n  <p class="text-sm font-medium">No items captured yet</p>\n  <button class="mt-4 rounded-lg px-4 py-2 text-sm">Create first entry</button>\n</div>`,
    },
    {
      state: "loading",
      behavior: "Preserves exact final card heights and column widths while streaming content.",
      copy_rule: "Expose step progress text for operations exceeding 1.5s.",
      visual_cue: "Subtle opacity pulse on neutral blocks; zero layout shift (CLS = 0).",
      skeleton_snippet: `<div class="grid gap-4 sm:grid-cols-3" aria-busy="true">\n  <div class="h-44 animate-pulse rounded-xl bg-black/5" />\n</div>`,
    },
    {
      state: "error",
      behavior: "Renders inline alert near the triggering form or panel while preserving user input.",
      copy_rule: "Explain what failed, why, and the immediate retry or fix action.",
      visual_cue: "Left 3px signal accent bar with high-contrast text and inline retry button.",
      skeleton_snippet: `<div role="alert" class="rounded-lg border-l-4 border-amber-600 bg-amber-50 p-3 text-sm">\n  Could not load data. <button class="underline">Retry</button>\n</div>`,
    },
    {
      state: "dialog",
      behavior: "Focus-trapped modal with Escape dismissal and explicit consequence copy on destructive actions.",
      copy_rule: "Button label names the exact verb (e.g., 'Delete workspace'), never vague 'Confirm'.",
      visual_cue: "Subtle scrim backdrop with crisp 1px border surface and top-right close control.",
      skeleton_snippet: `<dialog class="w-full max-w-md rounded-xl border p-6 shadow-xl">\n  <h2 class="text-lg font-semibold">Confirm action</h2>\n</dialog>`,
    },
    {
      state: "mobile_overflow",
      behavior: "Reflows multi-column controls into sticky top search + horizontal scrollable filter strip at 390px.",
      copy_rule: "Keep labels under 14 characters so pills and headings never leave orphan words.",
      visual_cue: "Zero horizontal page overflow; 44px minimum touch targets.",
      skeleton_snippet: `<div class="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">\n  <button class="shrink-0 rounded-full px-3.5 py-2 text-xs">Filter</button>\n</div>`,
    },
  ];

  const uxTradeoffs: UxTradeoffs = {
    when_to_use: [
      `When building a ${category.replace("-", " ")} surface that prioritizes immediate clarity and structured hierarchy.`,
      "When users need predictable navigation landmarks across both desktop and 390px mobile viewports.",
    ],
    breaks_when: [
      "Navigation exceeds 6 top-level links without grouping into a command palette or drawer.",
      "Unconstrained copy lengths cause mid-phrase wrapping or orphan words inside narrow cards.",
    ],
    conversion_mechanics: [
      `Primary CTA (${signals.ctas[0] || "Start free"}) anchored visually without competing accents.`,
      "Hairline structural separation keeps dense information scannable without visual noise.",
    ],
  };

  const layoutSkeleton = `<div class="min-h-screen bg-[oklch(0.975_0.005_250)] text-[oklch(0.19_0.014_255)]">
  <header class="sticky top-0 z-30 border-b border-black/10 backdrop-blur">
    <div class="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
      <span class="font-semibold tracking-tight">${sourceName} Pattern</span>
      <button class="rounded-lg bg-[oklch(0.52_0.18_258)] px-3.5 py-1.5 text-sm font-medium text-white">${signals.ctas[0] || "Primary CTA"}</button>
    </div>
  </header>
  <main class="mx-auto max-w-6xl px-4 py-12 sm:px-6">
    <h1 class="text-3xl font-semibold tracking-tight text-balance">${headline}</h1>
    <div class="mt-8 grid gap-4 sm:grid-cols-3">
      <div class="rounded-xl border border-black/10 p-5">Primary region</div>
      <div class="rounded-xl border border-black/10 p-5">Supporting region</div>
      <div class="rounded-xl border border-black/10 p-5">Action region</div>
    </div>
  </main>
</div>`;

  const designMd = `# DESIGN.md — ${sourceName} Pattern Reference

## Pattern Intent
- **Source:** ${signals.url}
- **Category:** ${category}
- **Summary:** ${signals.description || headline}

## OKLCH Color System
${designTokens.palette_oklch.map((s) => `- **${s.role}:** \`${s.value}\` — ${s.usage}`).join("\n")}

## Typography & Motion
- **Display:** ${designTokens.typography.display}
- **Body:** ${designTokens.typography.body}
- **Mono:** ${designTokens.typography.mono}
- **Motion:** ${designTokens.motion_spec}

## Required States
${states.map((s) => `- **${s.state}:** ${s.behavior}`).join("\n")}
`;

  const screenshotUrl = signals.ogImage || "";

  return {
    id,
    title: `${sourceName} — ${headline.slice(0, 56)}`,
    source_name: sourceName,
    source_url: signals.url,
    category,
    platform: "web",
    summary:
      signals.description ||
      `Live DOM-extracted UX blueprint from ${signals.hostname}, covering layout anatomy, OKLCH tokens, and all 6 required UI states.`,
    ux_tradeoffs: uxTradeoffs,
    design_tokens: designTokens,
    dom_anatomy: domAnatomy,
    layout_skeleton: layoutSkeleton,
    design_md: designMd,
    desktop_screenshot_url: screenshotUrl,
    mobile_screenshot_url: screenshotUrl,
    states,
    tags: [
      category,
      slugify(sourceName),
      signals.formCount > 0 ? "forms" : "layout",
      "live-ingest",
    ],
    is_public: true,
    theme_mode: "light",
    industry: "SaaS & Web",
    layout_archetype: "split-hero",
    has_live_capture: Boolean(screenshotUrl),
    quality_score: 91,
    captured_at: new Date().toISOString(),
  };
}

export async function ingestLiveUrl(input: {
  url: string;
  category?: BlueprintCategory;
  note?: string;
  screenshotDataUrl?: string;
}): Promise<Blueprint> {
  const signals = await extractDomSignalsFromUrl(input.url);
  const requestedCategory: BlueprintCategory = input.category ?? "editorial-landing";
  const fallback = buildFallbackBlueprint(signals, requestedCategory);

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return upsertBlueprint(fallback);
  }

  try {
    const prompt = `You are a Principal UX Systems Architect extracting an executable UX blueprint for AI coding agents from live DOM signals.
Return STRICT JSON matching this exact shape (no markdown fences):
{
  "title": "Brand — concise pattern title (max 58 chars)",
  "source_name": "Clean brand name",
  "category": "one of: ai-agentic | saas-dashboard | pricing-conversion | onboarding-flow | navigation-command | booking-intake | developer-docs | fintech-billing | data-tables | forms-settings | mobile-patterns | editorial-landing",
  "industry": "e.g. AI & Agents, Developer Tools, Fintech & Payments, Productivity, E-Commerce, Healthcare",
  "theme_mode": "light | dark",
  "layout_archetype": "agent-stream | command-workspace | pricing-matrix | bento-dashboard | booking-calendar | docs-rail | data-table | onboarding-checklist | checkout-flow | settings-panel | mobile-sheet | split-hero",
  "summary": "2 crisp concrete sentences explaining the UX pattern (zero AI-slop words)",
  "ux_tradeoffs": {"when_to_use": ["..."], "breaks_when": ["..."], "conversion_mechanics": ["..."]},
  "design_tokens": {
    "palette_oklch": [
      {"role": "Canvas", "value": "oklch(...)", "usage": "..."},
      {"role": "Surface", "value": "oklch(...)", "usage": "..."},
      {"role": "Ink Primary", "value": "oklch(...)", "usage": "..."},
      {"role": "Accent", "value": "oklch(...)", "usage": "..."}
    ],
    "typography": {"display": "...", "body": "...", "mono": "...", "scale_notes": "..."},
    "spacing_rhythm": "...",
    "radii": "...",
    "motion_spec": "transform and opacity only, expo-out easing",
    "surface_elevation": "..."
  },
  "dom_anatomy": {
    "regions": [{"slot": "...", "role": "...", "selector_hint": "...", "layout_rule": "...", "responsive_behavior": "..."}],
    "landmark_count": 5,
    "interactive_elements": 24,
    "density_score": "compact | balanced | spacious"
  },
  "layout_skeleton": "Clean de-branded Tailwind HTML wireframe",
  "design_md": "Complete ready-to-paste DESIGN.md",
  "states": [
    {"state": "default", "behavior": "...", "copy_rule": "...", "visual_cue": "...", "skeleton_snippet": "..."},
    {"state": "empty", "behavior": "...", "copy_rule": "...", "visual_cue": "...", "skeleton_snippet": "..."},
    {"state": "loading", "behavior": "...", "copy_rule": "...", "visual_cue": "...", "skeleton_snippet": "..."},
    {"state": "error", "behavior": "...", "copy_rule": "...", "visual_cue": "...", "skeleton_snippet": "..."},
    {"state": "dialog", "behavior": "...", "copy_rule": "...", "visual_cue": "...", "skeleton_snippet": "..."},
    {"state": "mobile_overflow", "behavior": "...", "copy_rule": "...", "visual_cue": "...", "skeleton_snippet": "..."}
  ],
  "tags": ["4-6 concise lowercase tags"]
}

Live DOM signals from ${signals.url}:
${JSON.stringify({ ...signals, user_focus: input.note || "" }, null, 2)}`;

    const content: Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }> = [
      { type: "text", text: prompt },
    ];
    if (input.screenshotDataUrl && input.screenshotDataUrl.startsWith("data:image/")) {
      content.push({ type: "image_url", image_url: { url: input.screenshotDataUrl } });
    }

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://ux.ibars.com",
        "X-Title": "Keyline UX Blueprint Engine",
      },
      body: JSON.stringify({
        model: "google/gemini-3.8-flash",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content }],
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = data.choices?.[0]?.message?.content?.trim() ?? "";
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleaned) as Partial<Blueprint>;

      const merged: Omit<Blueprint, "created_at" | "updated_at"> = {
        ...fallback,
        title: parsed.title || fallback.title,
        source_name: parsed.source_name || fallback.source_name,
        category: (parsed.category as BlueprintCategory) || fallback.category,
        industry: parsed.industry || fallback.industry,
        theme_mode: parsed.theme_mode === "dark" ? "dark" : "light",
        layout_archetype: (parsed.layout_archetype as LayoutArchetype) || fallback.layout_archetype,
        summary: parsed.summary || fallback.summary,
        ux_tradeoffs: parsed.ux_tradeoffs || fallback.ux_tradeoffs,
        design_tokens: normalizeParsedTokens(parsed.design_tokens, fallback.design_tokens),
        dom_anatomy: normalizeParsedDom(parsed.dom_anatomy, fallback.dom_anatomy),
        layout_skeleton: parsed.layout_skeleton || fallback.layout_skeleton,
        design_md: parsed.design_md || fallback.design_md,
        states:
          Array.isArray(parsed.states) && parsed.states.length >= 4
            ? parsed.states
            : fallback.states,
        tags:
          Array.isArray(parsed.tags) && parsed.tags.length > 0
            ? parsed.tags.slice(0, 8)
            : fallback.tags,
      };
      return upsertBlueprint(merged);
    }
  } catch {
    // Deterministic fallback
  }

  return upsertBlueprint(fallback);
}
