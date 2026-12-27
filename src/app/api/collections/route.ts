import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addBlueprintToCollection,
  createCollection,
  listCollections,
  removeBlueprintFromCollection,
} from "@/lib/db";

const CreateCollectionSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(300).optional(),
  tags: z.array(z.string()).max(6).optional(),
});

const MutateItemSchema = z.object({
  action: z.enum(["add", "remove"]),
  collectionId: z.string().min(1),
  blueprintId: z.string().min(1),
  note: z.string().max(300).optional(),
});

export async function GET() {
  try {
    const collections = await listCollections();
    return NextResponse.json({ collections });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load collections" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if ("action" in body) {
      const parsed = MutateItemSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid collection item mutation" }, { status: 400 });
      }
      if (parsed.data.action === "add") {
        await addBlueprintToCollection(
          parsed.data.collectionId,
          parsed.data.blueprintId,
          parsed.data.note ?? ""
        );
      } else {
        await removeBlueprintFromCollection(parsed.data.collectionId, parsed.data.blueprintId);
      }
      const collections = await listCollections();
      return NextResponse.json({ ok: true, collections });
    }

    const parsed = CreateCollectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid collection payload" },
        { status: 400 }
      );
    }
    const id = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    const created = await createCollection({
      id: id || `col-${Date.now()}`,
      name: parsed.data.name.trim(),
      description: parsed.data.description?.trim() ?? "",
      tags: parsed.data.tags ?? [],
    });
    return NextResponse.json({ collection: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Collection update failed" },
      { status: 400 }
    );
  }
}
