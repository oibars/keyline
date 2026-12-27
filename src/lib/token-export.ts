import type { Blueprint } from "./types";

function cssSlug(role: string): string {
  return role
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function exportTailwindV4Css(bp: Blueprint): string {
  const swatches = bp.design_tokens.palette_oklch ?? [];
  const lines = swatches.map(
    (s) => `  --color-${cssSlug(s.role)}: ${s.value}; /* ${s.usage} */`
  );
  return `/* Keyline Tailwind v4 OKLCH Theme — ${bp.title} */
@import "tailwindcss";

@theme {
${lines.join("\n")}
  --font-display: "${bp.design_tokens.typography?.display || "Space Grotesk"}", ui-sans-serif, system-ui, sans-serif;
  --font-sans: "${bp.design_tokens.typography?.body || "Geist"}", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "${bp.design_tokens.typography?.mono || "Geist Mono"}", ui-monospace, monospace;
  --ease-expo-out: cubic-bezier(0.16, 1, 0.3, 1);
}

body {
  text-wrap: pretty;
}

h1, h2, h3 {
  font-family: var(--font-display);
  text-wrap: balance;
}`;
}

export function exportShadcnCss(bp: Blueprint): string {
  const swatches = bp.design_tokens.palette_oklch ?? [];
  const canvas = swatches[0]?.value ?? "oklch(0.978 0.005 85)";
  const surface = swatches[1]?.value ?? "oklch(0.992 0.003 85)";
  const ink = swatches[2]?.value ?? "oklch(0.185 0.015 255)";
  const accent = swatches[3]?.value ?? "oklch(0.47 0.19 258)";
  const border =
    bp.theme_mode === "dark"
      ? "oklch(0.28 0.012 255)"
      : "oklch(0.88 0.008 250)";

  return `/* Keyline Shadcn/UI OKLCH Variables — ${bp.source_name} (${bp.theme_mode}) */
:root {
  --background: ${canvas};
  --foreground: ${ink};
  --card: ${surface};
  --card-foreground: ${ink};
  --popover: ${surface};
  --popover-foreground: ${ink};
  --primary: ${accent};
  --primary-foreground: oklch(0.985 0.003 250);
  --muted: ${surface};
  --muted-foreground: ${bp.theme_mode === "dark" ? "oklch(0.70 0.01 255)" : "oklch(0.46 0.012 255)"};
  --border: ${border};
  --ring: ${accent};
  --radius: 0.625rem;
}`;
}

export function exportW3cTokensJson(bp: Blueprint): string {
  const colors: Record<string, { $value: string; $type: string; $description: string }> = {};
  for (const s of bp.design_tokens.palette_oklch ?? []) {
    colors[cssSlug(s.role)] = {
      $value: s.value,
      $type: "color",
      $description: s.usage,
    };
  }
  return JSON.stringify(
    {
      $schema: "https://tr.designtokens.org/format/",
      meta: {
        id: bp.id,
        source: bp.source_name,
        url: bp.source_url,
        theme: bp.theme_mode,
        category: bp.category,
      },
      color: colors,
      typography: {
        display: { $value: bp.design_tokens.typography?.display || "Space Grotesk", $type: "fontFamily" },
        body: { $value: bp.design_tokens.typography?.body || "Geist", $type: "fontFamily" },
        mono: { $value: bp.design_tokens.typography?.mono || "Geist Mono", $type: "fontFamily" },
      },
      motion: {
        default: { $value: bp.design_tokens.motion_spec, $type: "cubicBezier" },
      },
    },
    null,
    2
  );
}

export function exportCollectionBundleMd(
  name: string,
  description: string,
  blueprints: Blueprint[]
): string {
  return `# DESIGN_BUNDLE.md — ${name}

> ${description || "Curated multi-blueprint UX specification exported from Keyline (https://ux.ibars.com)."}

Included blueprints (${blueprints.length}): ${blueprints.map((b) => `\`${b.id}\``).join(", ")}

---

${blueprints
  .map(
    (bp, idx) => `## ${idx + 1}. ${bp.title} (\`${bp.id}\`)
- **Product:** ${bp.source_name} (${bp.source_url})
- **Category:** ${bp.category} · **Theme:** ${bp.theme_mode} · **Density:** ${bp.dom_anatomy.density_score}
- **Summary:** ${bp.summary}
- **OKLCH Tokens:** ${(bp.design_tokens.palette_oklch ?? []).map((s) => `${s.role}=\`${s.value}\``).join(" · ")}
- **When to use:** ${bp.ux_tradeoffs.when_to_use?.[0] ?? ""}
- **Breaks when:** ${bp.ux_tradeoffs.breaks_when?.[0] ?? ""}

### 6-State Rules
${bp.states.map((s) => `- **${s.state}:** ${s.behavior} — _${s.copy_rule}_`).join("\n")}
`
  )
  .join("\n---\n\n")}
`;
}
