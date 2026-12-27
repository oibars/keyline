import type { Blueprint, LayoutArchetype } from "@/lib/types";

interface BlueprintPreviewCanvasProps {
  sourceName: string;
  archetype: LayoutArchetype;
  themeMode: "light" | "dark";
  palette: string[];
  slots?: string[];
  viewport?: "desktop" | "mobile";
  compact?: boolean;
}

export function extractPaletteColors(bp: Blueprint): string[] {
  const sw = bp.design_tokens?.palette_oklch ?? [];
  const isDark = bp.theme_mode === "dark";
  return [
    sw[0]?.value || (isDark ? "oklch(0.155 0.01 258)" : "oklch(0.98 0.004 250)"),
    sw[1]?.value || (isDark ? "oklch(0.205 0.012 258)" : "oklch(0.955 0.007 250)"),
    sw[2]?.value || (isDark ? "oklch(0.945 0.006 250)" : "oklch(0.185 0.014 255)"),
    sw[3]?.value || (isDark ? "oklch(0.64 0.185 258)" : "oklch(0.49 0.195 258)"),
  ];
}

export function BlueprintPreviewCanvas({
  sourceName,
  archetype,
  themeMode,
  palette,
  slots = [],
  viewport = "desktop",
  compact = false,
}: BlueprintPreviewCanvasProps) {
  const [canvas, surface, ink, accent] = [
    palette[0] || (themeMode === "dark" ? "oklch(0.155 0.01 258)" : "oklch(0.98 0.004 250)"),
    palette[1] || (themeMode === "dark" ? "oklch(0.205 0.012 258)" : "oklch(0.955 0.007 250)"),
    palette[2] || (themeMode === "dark" ? "oklch(0.945 0.006 250)" : "oklch(0.185 0.014 255)"),
    palette[3] || (themeMode === "dark" ? "oklch(0.64 0.185 258)" : "oklch(0.49 0.195 258)"),
  ];

  const hairline = themeMode === "dark" ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)";
  const faint = themeMode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.07)";
  const muted = themeMode === "dark" ? "rgba(255,255,255,0.45)" : "rgba(15,23,42,0.45)";

  if (viewport === "mobile") {
    return (
      <div
        className="flex h-full w-full flex-col overflow-hidden p-2.5 select-none"
        style={{ backgroundColor: canvas, color: ink }}
      >
        {/* Top Mobile Bar */}
        <div
          className="flex items-center justify-between border-b pb-1.5"
          style={{ borderColor: hairline }}
        >
          <span className="truncate font-mono text-[8px] font-semibold uppercase tracking-wider">
            {sourceName}
          </span>
          <span
            className="h-2.5 w-6 rounded-full"
            style={{ backgroundColor: accent }}
          />
        </div>

        {/* Mobile Body by Archetype */}
        <div className="mt-2 flex flex-1 flex-col gap-1.5">
          <div className="h-2.5 w-3/4 rounded-xs" style={{ backgroundColor: ink, opacity: 0.8 }} />
          <div className="h-1.5 w-full rounded-xs" style={{ backgroundColor: muted, opacity: 0.45 }} />

          <div
            className="mt-1 flex-1 rounded-md border p-2"
            style={{ backgroundColor: surface, borderColor: hairline }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[7px] uppercase" style={{ color: accent }}>
                {slots[0] || archetype}
              </span>
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="h-4 rounded-xs" style={{ backgroundColor: faint }} />
              <div className="h-4 rounded-xs" style={{ backgroundColor: faint }} />
              <div className="h-4 w-2/3 rounded-xs" style={{ backgroundColor: faint }} />
            </div>
          </div>

          {/* Sticky Thumb CTA */}
          <div
            className="mt-auto flex h-5 items-center justify-between rounded-md px-2"
            style={{ backgroundColor: accent }}
          >
            <span className="h-1.5 w-10 rounded-xs bg-white/80" />
            <span className="h-1.5 w-4 rounded-xs bg-white/95" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden select-none ${compact ? "p-2.5" : "p-3"}`}
      style={{ backgroundColor: canvas, color: ink }}
    >
      {/* Window Chrome */}
      <div
        className="flex items-center justify-between border-b pb-2"
        style={{ borderColor: hairline }}
      >
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
          <span className="font-mono text-[9px] font-semibold tracking-tight opacity-85">
            {sourceName}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-8 rounded-xs" style={{ backgroundColor: faint }} />
          <span className="h-1.5 w-8 rounded-xs" style={{ backgroundColor: faint }} />
          <span
            className="h-3.5 w-10 rounded-xs"
            style={{ backgroundColor: accent }}
          />
        </div>
      </div>

      {/* Archetype-Specific Precision Blueprint Geometry */}
      {archetype === "agent-stream" && (
        <div className="mt-2.5 grid flex-1 grid-cols-[1fr_1.35fr] gap-2.5">
          <div
            className="flex flex-col gap-1.5 rounded-md border p-2"
            style={{ backgroundColor: surface, borderColor: hairline }}
          >
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
              <span className="font-mono text-[7px] uppercase opacity-70">Tool Stream</span>
            </div>
            <div className="h-3.5 rounded-xs border px-1.5" style={{ borderColor: hairline, backgroundColor: faint }} />
            <div className="h-3.5 rounded-xs border px-1.5" style={{ borderColor: hairline, backgroundColor: faint }} />
            <div
              className="h-4 rounded-xs border px-1.5"
              style={{ borderColor: accent, backgroundColor: faint }}
            />
            <div className="mt-auto h-5 rounded-xs border" style={{ borderColor: hairline }} />
          </div>
          <div
            className="flex flex-col rounded-md border p-2"
            style={{ backgroundColor: surface, borderColor: hairline }}
          >
            <div className="flex items-center justify-between border-b pb-1.5" style={{ borderColor: hairline }}>
              <span className="font-mono text-[7px] font-semibold" style={{ color: accent }}>
                {slots[1] || "Live Artifact"}
              </span>
              <span className="h-2.5 w-8 rounded-xs" style={{ backgroundColor: accent }} />
            </div>
            <div className="mt-2 grid flex-1 grid-cols-2 gap-1.5">
              <div className="col-span-2 rounded-xs border border-dashed" style={{ borderColor: hairline, backgroundColor: faint }} />
              <div className="rounded-xs" style={{ backgroundColor: faint }} />
              <div className="rounded-xs" style={{ backgroundColor: faint }} />
            </div>
          </div>
        </div>
      )}

      {archetype === "pricing-matrix" && (
        <div className="mt-2.5 flex flex-1 flex-col">
          <div className="mx-auto flex items-center gap-1.5 rounded-full border px-2 py-0.5" style={{ borderColor: hairline, backgroundColor: surface }}>
            <span className="h-1.5 w-7 rounded-xs" style={{ backgroundColor: muted, opacity: 0.5 }} />
            <span className="h-2 w-10 rounded-full" style={{ backgroundColor: accent }} />
          </div>
          <div className="mt-2 grid flex-1 grid-cols-3 gap-2">
            {[0, 1, 2].map((col) => (
              <div
                key={col}
                className="flex flex-col rounded-md border p-2"
                style={{
                  backgroundColor: surface,
                  borderColor: col === 1 ? accent : hairline,
                  borderWidth: col === 1 ? 1.5 : 1,
                }}
              >
                <div className="h-1.5 w-8 rounded-xs" style={{ backgroundColor: muted, opacity: 0.6 }} />
                <div className="mt-1.5 h-3 w-12 rounded-xs" style={{ backgroundColor: ink, opacity: 0.85 }} />
                <div className="mt-2 space-y-1">
                  <div className="h-1 w-full rounded-xs" style={{ backgroundColor: faint }} />
                  <div className="h-1 w-5/6 rounded-xs" style={{ backgroundColor: faint }} />
                  <div className="h-1 w-2/3 rounded-xs" style={{ backgroundColor: faint }} />
                </div>
                <div
                  className="mt-auto h-3.5 w-full rounded-xs"
                  style={{ backgroundColor: col === 1 ? accent : faint }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {archetype === "data-table" && (
        <div
          className="mt-2.5 flex flex-1 flex-col overflow-hidden rounded-md border"
          style={{ backgroundColor: surface, borderColor: hairline }}
        >
          <div className="flex items-center gap-1.5 border-b px-2 py-1.5" style={{ borderColor: hairline }}>
            <span className="h-2.5 w-14 rounded-xs" style={{ backgroundColor: accent }} />
            <span className="h-2.5 w-16 rounded-xs border" style={{ borderColor: hairline }} />
            <span className="ml-auto h-2 w-10 rounded-xs" style={{ backgroundColor: faint }} />
          </div>
          <div className="flex-1 divide-y px-2" style={{ borderColor: hairline }}>
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="grid grid-cols-[1.6fr_0.8fr_0.9fr_0.7fr] items-center gap-2 py-2">
                <span className="h-1.5 w-4/5 rounded-xs" style={{ backgroundColor: ink, opacity: row === 0 ? 0.35 : 0.7 }} />
                <span
                  className="h-2 w-10 rounded-full"
                  style={{ backgroundColor: row === 1 ? accent : faint }}
                />
                <span className="h-1.5 w-3/4 rounded-xs" style={{ backgroundColor: faint }} />
                <span className="ml-auto h-1.5 w-8 rounded-xs" style={{ backgroundColor: muted, opacity: 0.55 }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {archetype === "booking-calendar" && (
        <div
          className="mt-2.5 grid flex-1 grid-cols-[0.85fr_1.2fr_0.8fr] overflow-hidden rounded-md border"
          style={{ backgroundColor: surface, borderColor: hairline }}
        >
          <div className="border-r p-2" style={{ borderColor: hairline }}>
            <div className="h-2 w-10 rounded-xs" style={{ backgroundColor: accent }} />
            <div className="mt-2 h-2 w-14 rounded-xs" style={{ backgroundColor: ink, opacity: 0.75 }} />
            <div className="mt-1.5 h-1.5 w-12 rounded-xs" style={{ backgroundColor: faint }} />
          </div>
          <div className="border-r p-2" style={{ borderColor: hairline }}>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 21 }).map((_, idx) => (
                <span
                  key={idx}
                  className="aspect-square rounded-xs"
                  style={{
                    backgroundColor:
                      idx === 9 ? accent : idx % 3 === 0 ? faint : "transparent",
                    border: `1px solid ${hairline}`,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 p-2">
            <div className="h-3.5 rounded-xs border" style={{ borderColor: hairline }} />
            <div className="h-3.5 rounded-xs" style={{ backgroundColor: accent }} />
            <div className="h-3.5 rounded-xs border" style={{ borderColor: hairline }} />
          </div>
        </div>
      )}

      {(archetype === "command-workspace" ||
        archetype === "docs-rail" ||
        archetype === "settings-panel") && (
        <div className="mt-2.5 grid flex-1 grid-cols-[0.65fr_1.7fr] gap-2">
          <div
            className="flex flex-col gap-1.5 rounded-md border p-2"
            style={{ backgroundColor: surface, borderColor: hairline }}
          >
            <div className="h-2.5 w-full rounded-xs" style={{ backgroundColor: faint }} />
            <div className="h-2 w-4/5 rounded-xs" style={{ backgroundColor: accent, opacity: 0.85 }} />
            <div className="h-2 w-3/4 rounded-xs" style={{ backgroundColor: faint }} />
            <div className="h-2 w-5/6 rounded-xs" style={{ backgroundColor: faint }} />
            <div className="mt-auto h-2 w-2/3 rounded-xs" style={{ backgroundColor: faint }} />
          </div>
          <div
            className="flex flex-col rounded-md border p-2.5"
            style={{ backgroundColor: surface, borderColor: hairline }}
          >
            <div className="flex items-center justify-between">
              <div className="h-2.5 w-1/2 rounded-xs" style={{ backgroundColor: ink, opacity: 0.8 }} />
              <div className="h-3 w-12 rounded-xs" style={{ backgroundColor: accent }} />
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="h-5 rounded-xs border" style={{ borderColor: hairline, backgroundColor: faint }} />
              <div className="h-5 rounded-xs border" style={{ borderColor: hairline, backgroundColor: faint }} />
              <div className="h-5 rounded-xs border" style={{ borderColor: hairline }} />
            </div>
          </div>
        </div>
      )}

      {(archetype === "bento-dashboard" ||
        archetype === "checkout-flow" ||
        archetype === "onboarding-checklist" ||
        archetype === "mobile-sheet" ||
        archetype === "split-hero") && (
        <div className="mt-2.5 flex flex-1 flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-md border p-2"
                style={{ backgroundColor: surface, borderColor: hairline }}
              >
                <div className="h-1.5 w-8 rounded-xs" style={{ backgroundColor: muted, opacity: 0.55 }} />
                <div
                  className="mt-1.5 h-3 w-12 rounded-xs"
                  style={{ backgroundColor: i === 0 ? accent : ink, opacity: 0.85 }}
                />
              </div>
            ))}
          </div>
          <div className="grid flex-1 grid-cols-[1.4fr_1fr] gap-2">
            <div
              className="flex flex-col justify-between rounded-md border p-2.5"
              style={{ backgroundColor: surface, borderColor: hairline }}
            >
              <span className="font-mono text-[7px] uppercase" style={{ color: accent }}>
                {slots[0] || archetype}
              </span>
              <div className="flex items-end gap-1.5 pt-2">
                {[36, 58, 44, 72, 64, 92, 78].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-xs"
                    style={{
                      height: `${Math.round(h * 0.42)}px`,
                      backgroundColor: i === 5 ? accent : faint,
                    }}
                  />
                ))}
              </div>
            </div>
            <div
              className="flex flex-col gap-1.5 rounded-md border p-2.5"
              style={{ backgroundColor: surface, borderColor: hairline }}
            >
              <div className="h-2 w-2/3 rounded-xs" style={{ backgroundColor: ink, opacity: 0.75 }} />
              <div className="h-3 rounded-xs" style={{ backgroundColor: faint }} />
              <div className="h-3 rounded-xs" style={{ backgroundColor: faint }} />
              <div className="mt-auto h-4 rounded-xs" style={{ backgroundColor: accent }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
