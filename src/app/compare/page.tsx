import { getBlueprintsByIds, queryBlueprints } from "@/lib/db";
import { CompareWorkbench } from "@/components/CompareWorkbench";

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const { ids } = await searchParams;
  const requestedIds = (ids ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);

  const blueprints = requestedIds.length > 0 ? await getBlueprintsByIds(requestedIds) : [];
  if (blueprints.length < 2) {
    const defaults = await queryBlueprints({ limit: 3, sort: "featured" });
    const seen = new Set(blueprints.map((b) => b.id));
    for (const bp of defaults.blueprints) {
      if (!seen.has(bp.id) && blueprints.length < 2) {
        blueprints.push(bp);
        seen.add(bp.id);
      }
    }
  }

  return <CompareWorkbench initialBlueprints={blueprints} />;
}
