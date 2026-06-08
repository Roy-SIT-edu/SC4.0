import type { LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";
import {
  CheckCircle2,
  Gauge,
  PackageSearch,
  ShieldAlert,
  Thermometer,
  Timer,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  type RiskCard,
  type RiskScores,
  type RiskStatus,
  type TrendDirection,
} from "@/lib/orchestrator-model";
import { cn } from "@/lib/utils";

type RiskDashboardProps = {
  cards: RiskCard[];
  scores: RiskScores;
};

const riskIcons: Record<RiskCard["id"], LucideIcon> = {
  fefo: PackageSearch,
  coldChain: Thermometer,
  sla: Timer,
  picker: Users,
  expiry: ShieldAlert,
  confidence: Gauge,
  overall: Gauge,
};

export function RiskDashboard({ cards, scores }: RiskDashboardProps) {
  return (
    <aside className="min-h-[660px] min-w-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#F5F1E8]">
            Live Risk Dashboard
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-400">
            FEFO, SLA, cold-chain, picker load, expiry
          </p>
        </div>
        <span className="rounded-lg border border-slate-500/20 bg-[#111111]/70 px-2.5 py-1 text-xs font-semibold text-slate-200 shadow-sm">
          Live twin
        </span>
      </div>

      <AnimatedRiskGauge score={scores.overall} />

      <div className="mt-3 grid gap-3">
        {cards.map((card) => (
          <RiskMetricCard key={card.id} card={card} />
        ))}
      </div>
    </aside>
  );
}

function AnimatedRiskGauge({ score }: { score: number }) {
  const tone = gaugeTone(score);

  return (
    <section className="risk-dashboard-hero overflow-hidden rounded-lg border border-[#2A2A2A] bg-[#111111]/85 p-4 shadow-[0_22px_70px_rgba(0,0,0,0.32)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#F5F1E8]">
            Overall Risk Gauge
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Weighted operational exposure
          </p>
        </div>
        <span
          className={cn(
            "rounded-lg border px-2.5 py-1 text-xs font-semibold",
            tone.badge,
          )}
        >
          {tone.label}
        </span>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <div
          className="risk-gauge relative grid size-32 shrink-0 place-items-center rounded-full"
          style={{
            "--gauge-color": tone.color,
            "--gauge-degrees": `${score * 3.6}deg`,
          } as CSSProperties}
        >
          <div className="grid size-24 place-items-center rounded-full bg-[#0f172a] shadow-[inset_0_0_24px_rgba(0,0,0,0.32)]">
            <span className="font-mono text-4xl font-semibold text-[#F5F1E8]">
              {score}
            </span>
          </div>
        </div>
        <div className="min-w-0">
          <p className={cn("text-sm font-semibold", tone.text)}>
            {score >= 75
              ? "Supervisor escalation"
              : score >= 55
                ? "Controlled watch"
                : "Stable release"}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            {score >= 75
              ? "Prioritisation can proceed only with explicit supervisor release and lane discipline."
              : score >= 55
                ? "Plan is viable with protected FEFO capacity and shorter cold-chain staging windows."
                : "Current state supports routine prioritisation with normal FEFO sequencing."}
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
            <span className="rounded-lg border border-[#86EFAC]/40 bg-[#86EFAC]/10 px-2 py-1 text-[#065f46]">
              Safe 0-54
            </span>
            <span className="rounded-lg border border-[#FBBF24]/40 bg-[#FBBF24]/10 px-2 py-1 text-[#92400E]">
              Watch 55-74
            </span>
            <span className="rounded-lg border border-[#F87171]/40 bg-[#F87171]/10 px-2 py-1 text-[#7F1D1D]">
              Critical 75+
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function RiskMetricCard({ card }: { card: RiskCard }) {
  const Icon = riskIcons[card.id];
  const tone = statusTone(card.status);

  return (
    <section
      className={cn(
        "risk-metric-card relative overflow-hidden rounded-lg border bg-[#111111]/80 p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_50px_rgba(0,0,0,0.32)]",
        tone.border,
      )}
    >
      <span className={cn("absolute inset-y-0 left-0 w-1", tone.stripe)} />
      <div className="flex items-start gap-3 pl-1">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-lg border",
            tone.badge,
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#F5F1E8]">
                {card.label}
              </h3>
              <p className={cn("mt-0.5 text-xs font-semibold", tone.text)}>
                {card.status}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-2xl font-semibold text-[#F5F1E8]">
                {card.score}
              </p>
              <TrendPill
                trend={card.trend}
                trendValue={card.trendValue}
                positiveWhenHigh={card.positiveWhenHigh}
              />
            </div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-slate-800">
            <div
              className={cn("risk-bar-fill h-full rounded-full", tone.bar)}
              style={{ width: `${card.score}%` }}
            />
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            {card.explanation}
          </p>
        </div>
      </div>
    </section>
  );
}

function TrendPill({
  trend,
  trendValue,
  positiveWhenHigh,
}: {
  trend: TrendDirection;
  trendValue: number;
  positiveWhenHigh?: boolean;
}) {
  const improved =
    trend === "flat" ? true : positiveWhenHigh ? trend === "up" : trend === "down";

  return (
    <span
      className={cn(
        "mt-1 inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-semibold",
        improved
          ? "bg-[#86EFAC]/15 text-[#065F46]"
          : "bg-[#F87171]/10 text-[#7F1D1D]",
      )}
    >
      {trend === "up" ? (
        <TrendingUp className="size-3" aria-hidden="true" />
      ) : trend === "down" ? (
        <TrendingDown className="size-3" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="size-3" aria-hidden="true" />
      )}
      {trend === "flat"
        ? "stable"
        : `${trendValue > 0 ? "+" : ""}${trendValue}`}
    </span>
  );
}

function gaugeTone(score: number) {
  if (score >= 75) {
    return {
      label: "Critical",
      color: "#F87171",
      badge: "border-[#F87171]/50 bg-[#F87171]/10 text-[#7F1D1D]",
      text: "text-[#F87171]",
    };
  }

  if (score >= 55) {
    return {
      label: "Watch",
      color: "#FBBF24",
      badge: "border-[#FBBF24]/50 bg-[#FBBF24]/10 text-[#92400E]",
      text: "text-[#FBBF24]",
    };
  }

  return {
    label: "Safe",
    color: "#86EFAC",
    badge: "border-[#86EFAC]/40 bg-[#86EFAC]/10 text-[#065F46]",
    text: "text-[#86EFAC]",
  };
}

function statusTone(status: RiskStatus) {
  if (status === "Critical" || status === "High") {
    return {
      border: "border-[#F87171]/40",
      stripe: "bg-[#F87171]/70",
      badge: "border-[#F87171]/40 bg-[#F87171]/10 text-[#7F1D1D]",
      text: "text-[#F87171]",
      bar: "bg-[#F87171]/80",
    };
  }
  if (status === "Elevated" || status === "Watch" || status === "Moderate") {
    return {
      border: "border-[#FBBF24]/40",
      stripe: "bg-[#FBBF24]/70",
      badge: "border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#92400E]",
      text: "text-[#FBBF24]",
      bar: "bg-[#FBBF24]/80",
    };
  }
  if (status === "Good" || status === "Low" || status === "Stable") {
    return {
      border: "border-[#86EFAC]/40",
      stripe: "bg-[#86EFAC]/70",
      badge: "border-[#86EFAC]/40 bg-[#86EFAC]/10 text-[#065F46]",
      text: "text-[#86EFAC]",
      bar: "bg-[#86EFAC]/80",
    };
  }
  return {
    border: "border-sky-200",
    stripe: "bg-sky-500",
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    text: "text-sky-700",
    bar: "bg-sky-500",
  };
}
