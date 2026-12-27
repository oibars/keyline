import { NextRequest, NextResponse } from "next/server";
import { getCritiqueById } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const critique = await getCritiqueById(id);
    if (!critique) {
      return NextResponse.json({ error: "Critique not found" }, { status: 404 });
    }
    return NextResponse.json({ critique });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load critique" },
      { status: 500 }
    );
  }
}
