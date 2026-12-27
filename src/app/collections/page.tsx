import { getBlueprintsByIds, listCollections } from "@/lib/db";
import type { Blueprint } from "@/lib/types";
import { CollectionsManager } from "@/components/CollectionsManager";

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const collections = await listCollections();
  const allIds = Array.from(new Set(collections.flatMap((c) => c.blueprint_ids)));
  const blueprints = await getBlueprintsByIds(allIds);
  const blueprintMap: Record<string, Blueprint> = {};
  for (const bp of blueprints) {
    blueprintMap[bp.id] = bp;
  }

  return (
    <CollectionsManager
      initialCollections={collections}
      blueprintMap={blueprintMap}
    />
  );
}
