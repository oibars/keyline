import { notFound } from "next/navigation";
import { getBlueprintById, listCollections } from "@/lib/db";
import { BlueprintInspector } from "@/components/BlueprintInspector";

export const dynamic = "force-dynamic";

export default async function BlueprintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [blueprint, collections] = await Promise.all([
    getBlueprintById(id),
    listCollections(),
  ]);
  if (!blueprint) {
    notFound();
  }
  return <BlueprintInspector blueprint={blueprint} collections={collections} />;
}
