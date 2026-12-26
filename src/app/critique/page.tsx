import { listBlueprints, listCritiques } from "@/lib/db";
import { CritiqueWorkbench } from "@/components/CritiqueWorkbench";

export const dynamic = "force-dynamic";

export default async function CritiquePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [{ ref }, blueprints, critiques] = await Promise.all([
    searchParams,
    listBlueprints({ limit: 40 }),
    listCritiques(10),
  ]);

  return (
    <CritiqueWorkbench
      blueprints={blueprints}
      initialCritiques={critiques}
      defaultRefId={ref}
    />
  );
}
