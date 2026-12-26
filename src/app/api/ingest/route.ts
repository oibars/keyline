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
      "editorial-landing",
    ])
    .optional(),
  note: z.string().max(400).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = IngestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid ingest payload" },
        { status: 400 }
      );
    }

    const blueprint = await ingestLiveUrl({
      url: parsed.data.url,
      category: parsed.data.category as BlueprintCategory | undefined,
      note: parsed.data.note,
    });

    return NextResponse.json({ blueprint }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Ingestion failed" },
      { status: 400 }
    );
  }
}
