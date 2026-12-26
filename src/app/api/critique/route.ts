import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { listCritiques } from "@/lib/db";
import { runUiCritique } from "@/lib/critique";

const CritiqueSchema = z.object({
  targetUrl: z.string().optional(),
  imageDataUrl: z.string().max(8_000_000).optional(),
  intent: z.string().max(400).optional(),
  referenceIds: z.array(z.string()).max(4).optional(),
});

export async function GET() {
  try {
    const critiques = await listCritiques(12);
    return NextResponse.json({ critiques });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load critiques" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CritiqueSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid critique input" },
        { status: 400 }
      );
    }

    const critique = await runUiCritique(parsed.data);
    return NextResponse.json({ critique }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Critique failed" },
      { status: 400 }
    );
  }
}
