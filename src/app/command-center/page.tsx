import { ColdChainOrchestrator } from "@/components/orchestrator/cold-chain-orchestrator";
import { Suspense } from "react";

export default async function CommandCenterPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;

  return (
    <Suspense fallback={null}>
      <ColdChainOrchestrator autoRunDemo={params.demo === "1"} />
    </Suspense>
  );
}
