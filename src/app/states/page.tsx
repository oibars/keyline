import { queryBlueprints } from "@/lib/db";
import { StateMatrixExplorer } from "@/components/StateMatrixExplorer";

export const dynamic = "force-dynamic";

export default async function StatesPage() {
  const { blueprints } = await queryBlueprints({ limit: 36, sort: "featured" });
  return <StateMatrixExplorer blueprints={blueprints} />;
}
