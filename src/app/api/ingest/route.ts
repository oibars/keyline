import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ingestLiveUrl } from "@/lib/ingest";
import type { BlueprintCategory } from "@/lib/types";

const IngestSchema = z.object({
  url: z.string().min(4),
  category: z
    .enum([
      "ai-agentic",
      "saas-dashboard",
      "pricing-conversion",
      "onboarding-flow",
      "navigation-command",
      "booking-intake",
      "developer-docs",
      "fintech-billing",
      "data-tables",
      "forms-settings",
      "mobile-patterns",
      "editorial-landing",
    ])
    .optional(),
  note: z.string().max(400).optional(),
  screenshotDataUrl: z.string().max(8_000_000).optional(),
});

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = IngestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid ingest payload" },
        { status: 400, headers: CORS }
      );
    }

    const blueprint = await ingestLiveUrl({
      url: parsed.data.url,
      category: parsed.data.category as BlueprintCategory | undefined,
      note: parsed.data.note,
      screenshotDataUrl: parsed.data.screenshotDataUrl,
    });

    return NextResponse.json({ blueprint }, { status: 201, headers: CORS });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Ingestion failed" },
      { status: 400, headers: CORS }
    );
  }
}
