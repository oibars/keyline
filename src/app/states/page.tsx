import { listBlueprints } from "@/lib/db";
import { StateMatrixExplorer } from "@/components/StateMatrixExplorer";

export const dynamic = "force-dynamic";

export default async function StatesPage() {
  const blueprints = await listBlueprints({ limit: 40 });
  return <StateMatrixExplorer blueprints={blueprints} />;
}
