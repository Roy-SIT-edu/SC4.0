import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
  Plane,
  Route,
  Snowflake,
  ThermometerSnowflake,
  Truck,
  Warehouse,
} from "lucide-react";
import {
  clampScore,
  type AgentRecommendation,
  type RiskScores,
  type ScenarioControls,
  type StrategyMode,
} from "@/lib/orchestrator-model";
import { cn } from "@/lib/utils";

type WarehouseMapProps = {
  controls: ScenarioControls;
  scores: RiskScores;
  mode: StrategyMode;
  recommendation: AgentRecommendation;
};

type Zone = {
  id: string;
  label: string;
  area: string;
  icon: LucideIcon;
  temperature: string;
  congestion: number;
  status: string;
  skus: Array<{
    id: string;
    name: string;
    type: "urgent" | "fefo" | "standard" | "qa";
    meta: string;
  }>;
};

export function WarehouseMap({
  controls,
  scores,
  mode,
  recommendation,
}: WarehouseMapProps) {
  const zones: Zone[] = [
    {
      id: "cold-a",
      label: "Cold Room A",
      area: "coldA",
      icon: Snowflake,
      temperature: "2-8C",
      congestion: clampScore(
        controls.coldRoomCongestion * 0.86 + controls.orderVolume * 0.12,
      ),
      status: "Validated storage",
      skus: [
        {
          id: "BIO-118",
          name: "Biologics batch",
          type: "fefo",
          meta: "Expires soon",
        },
        {
          id: "INS-07",
          name: "Insulin cartons",
          type: "fefo",
          meta: "FEFO watch",
        },
      ],
    },
    {
      id: "cold-b",
      label: "Cold Room B",
      area: "coldB",
      icon: ThermometerSnowflake,
      temperature: "2-8C",
      congestion: clampScore(
        controls.coldRoomCongestion + controls.urgencyLevel * 0.1,
      ),
      status: "Priority pick source",
      skus: [
        {
          id: "CHG-BIO-URGENT",
          name: "Urgent biologics",
          type: "urgent",
          meta: "Changi Cargo",
        },
        {
          id: "VAC-44",
          name: "Vaccine trays",
          type: "fefo",
          meta: "Short dated",
        },
      ],
    },
    {
      id: "qa",
      label: "QA Hold",
      area: "qa",
      icon: ClipboardCheck,
      temperature: "2-8C",
      congestion: clampScore(
        controls.orderVolume * 0.32 + controls.temperatureDeviationRisk * 0.25,
      ),
      status: "Release control",
      skus: [
        {
          id: "QA-REL-20",
          name: "Exception review",
          type: "qa",
          meta: "QA clear",
        },
      ],
    },
    {
      id: "buffer",
      label: "Cold Buffer",
      area: "buffer",
      icon: Warehouse,
      temperature: "2-8C",
      congestion: clampScore(
        controls.coldRoomCongestion * 0.4 + controls.orderVolume * 0.2,
      ),
      status: "Staging buffer",
      skus: [
        {
          id: "BUF-12",
          name: "Pre-cooled shippers",
          type: "standard",
          meta: "Ready",
        },
      ],
    },
    {
      id: "packing",
      label: "Packing Zone",
      area: "pack",
      icon: PackageCheck,
      temperature: "Controlled",
      congestion: clampScore(
        controls.orderVolume * 0.5 +
          (100 - controls.pickerAvailability) * 0.25 +
          controls.urgencyLevel * 0.08,
      ),
      status: "Validated pack lane",
      skus: [
        {
          id: "PKG-2-8C",
          name: "Gel pack station",
          type: "standard",
          meta: "Lane ready",
        },
      ],
    },
    {
      id: "dock",
      label: "Dispatch Dock",
      area: "dock",
      icon: Truck,
      temperature: "Timed dwell",
      congestion: clampScore(
        controls.slaDeadlinePressure * 0.45 + controls.urgencyLevel * 0.25,
      ),
      status: "Cargo cut-off",
      skus: [
        {
          id: "DOCK-CHG",
          name: "Dock slot",
          type: "standard",
          meta: "Reserved",
        },
      ],
    },
    {
      id: "lane",
      label: "Changi Priority Lane",
      area: "lane",
      icon: Plane,
      temperature: "Air cargo",
      congestion: clampScore(
        controls.urgencyLevel * 0.55 + controls.slaDeadlinePressure * 0.35,
      ),
      status: "Priority route",
      skus: [
        {
          id: "CHG-BIO-221",
          name: "Urgent biologics",
          type: "urgent",
          meta: "Priority lane",
        },
      ],
    },
  ];

  const modeLabel =
    mode === "fastest"
      ? "fastest fulfilment"
      : mode === "fefo"
        ? "lowest FEFO risk"
        : "balanced cold-chain plan";

  return (
    <section className="min-h-[660px] min-w-0 overflow-hidden rounded-lg border border-[#2A2A2A] bg-[#111111]/90 shadow-[0_20px_70px_rgba(0,0,0,0.32)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2A2A] bg-[#111111]/80 p-4">
        <div>
          <h2 className="text-base font-semibold text-[#F5F1E8]">
            Warehouse Digital Twin Map
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-400">
            Mode: {modeLabel}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-200">
          <Route className="size-4" aria-hidden="true" />
          Validated Changi route active
        </div>
      </div>

      <div className="p-4">
        <div className="mb-3 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <div className="rounded-lg border border-slate-700 bg-[#111111]/75 px-3 py-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-200">
              <Plane className="size-4" aria-hidden="true" />
              Urgent biologics shipment
              <span className="rounded-full bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-100">
                CHG-BIO-URGENT
              </span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
            <span className="rounded-lg border border-[#86EFAC]/40 bg-[#86EFAC]/10 px-2 py-1 text-[#065F46]">
              Safe
            </span>
            <span className="rounded-lg border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-2 py-1 text-[#92400E]">
              FEFO watch
            </span>
            <span className="rounded-lg border border-[#F87171]/40 bg-[#F87171]/10 px-2 py-1 text-[#7F1D1D]">
              Critical
            </span>
          </div>
        </div>

        <div
          className="warehouse-blueprint relative grid min-h-[540px] gap-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-950 p-3"
          style={{
            gridTemplateColumns: "1fr 1fr 1fr",
            gridTemplateRows: "1fr 1fr 0.95fr",
            gridTemplateAreas:
              "'coldA coldB qa' 'coldA pack dock' 'buffer pack lane'",
          }}
        >
          <MapFlowArrows />
          {zones.map((zone) => (
            <ZoneCard
              key={zone.id}
              zone={zone}
              fefoRisk={scores.fefo}
              urgentActive={controls.urgencyLevel >= 70}
            />
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
          <p className="text-sm leading-6 text-slate-300">
            {recommendation.recommendedAction}
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-lg bg-amber-300/15 px-2.5 py-1 text-amber-200">
              FEFO {scores.fefo}
            </span>
            <span className="rounded-lg bg-sky-300/15 px-2.5 py-1 text-sky-200">
              Cold-chain {scores.coldChain}
            </span>
            <span className="rounded-lg bg-rose-300/10 px-2.5 py-1 text-rose-200">
              SLA {scores.sla}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ZoneCard({
  zone,
  fefoRisk,
  urgentActive,
}: {
  zone: Zone;
  fefoRisk: number;
  urgentActive: boolean;
}) {
  const Icon = zone.icon;
  const congestionTone =
    zone.congestion >= 75
      ? "border-rose-400/50 bg-rose-400/10 text-rose-100"
      : zone.congestion >= 55
        ? "border-amber-300/50 bg-amber-300/15 text-amber-100"
        : "border-emerald-300/40 bg-emerald-300/15 text-emerald-100";

  return (
    <div
      className="relative z-10 flex min-h-[140px] min-w-0 flex-col rounded-lg border border-white/10 bg-slate-950/60 p-3 shadow-[0_20px_70px_rgba(0,0,0,0.22)] backdrop-blur"
      style={{ gridArea: zone.area }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-slate-900/80 text-sky-100">
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">{zone.label}</h3>
            <p className="text-xs leading-4 text-slate-300">
              {zone.temperature} / {zone.status}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold",
            congestionTone,
          )}
        >
          {zone.congestion}%
        </span>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-slate-800/60">
        <div
          className={cn(
            "risk-bar-fill h-full rounded-full",
            zone.congestion >= 75
              ? "bg-rose-400"
              : zone.congestion >= 55
                ? "bg-amber-300"
                : "bg-emerald-300",
          )}
          style={{ width: `${zone.congestion}%` }}
        />
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-2">
        {zone.skus.map((sku) => (
          <SkuCard
            key={sku.id}
            sku={sku}
            fefoRisk={fefoRisk}
            urgentActive={urgentActive}
          />
        ))}
      </div>
    </div>
  );
}

function SkuCard({
  sku,
  fefoRisk,
  urgentActive,
}: {
  sku: Zone["skus"][number];
  fefoRisk: number;
  urgentActive: boolean;
}) {
  const isFefoRisk = sku.type === "fefo" && fefoRisk >= 55;
  const isUrgent = sku.type === "urgent" && urgentActive;

  return (
    <div
      className={cn(
        "relative rounded-lg border px-2.5 py-2 text-xs",
        isUrgent &&
          "urgent-shipment-card border-sky-300 bg-sky-300/15 text-white shadow-[0_0_0_1px_rgba(125,211,252,0.25),0_16px_38px_rgba(56,189,248,0.18)]",
        isFefoRisk && "border-amber-300/70 bg-amber-300/15 text-amber-50",
        !isUrgent &&
          !isFefoRisk &&
          "border-white/10 bg-slate-950/70 text-slate-200",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="break-words font-mono font-semibold">{sku.id}</span>
        {isUrgent ? (
          <span className="rounded-full bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-100">
            URGENT
          </span>
        ) : null}
        {isFefoRisk ? (
          <AlertTriangle className="size-3.5 text-amber-200" aria-hidden="true" />
        ) : null}
        {!isUrgent && !isFefoRisk && sku.type === "standard" ? (
          <CheckCircle2 className="size-3.5 text-emerald-200" aria-hidden="true" />
        ) : null}
      </div>
      <p className="mt-1">{sku.name}</p>
      <p className="mt-1 font-medium text-slate-400">{sku.meta}</p>
    </div>
  );
}

function MapFlowArrows() {
  return (
    <div aria-hidden="true">
      <span className="priority-route absolute left-[30%] top-[25%] w-[17%]" />
      <span className="priority-route absolute left-[62%] top-[25%] w-[17%]" />
      <span className="priority-route absolute left-[45%] top-[56%] w-[22%]" />
      <span className="priority-route absolute left-[70%] top-[73%] w-[17%]" />
      <span className="priority-route priority-route-vertical absolute left-[47%] top-[34%] h-[22%]" />
      <span className="lane-scan absolute bottom-[8%] right-[5%] h-[19%] w-[28%] rounded-lg border border-sky-300/70" />
    </div>
  );
}
