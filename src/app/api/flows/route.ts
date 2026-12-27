import { NextRequest, NextResponse } from "next/server";
import { listFlows } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? "";
    const category = searchParams.get("category") ?? "";
    const flows = await listFlows({ q, category, limit: 50 });
    return NextResponse.json({ flows });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load flows" },
      { status: 500 }
    );
  }
}
