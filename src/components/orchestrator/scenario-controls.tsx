import {
  GitBranch,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Zap,
} from "lucide-react";
import {
  scenarioControlConfig,
  strategyLabels,
  type AgentRecommendation,
  type RiskScores,
  type ScenarioControls as ScenarioControlState,
  type StrategyMode,
} from "@/lib/orchestrator-model";
import { cn } from "@/lib/utils";

type ScenarioControlsProps = {
  controls: ScenarioControlState;
  mode: StrategyMode;
  scores: RiskScores;
  recommendation: AgentRecommendation;
  onControlChange: (key: keyof ScenarioControlState, value: number) => void;
  onModeChange: (mode: StrategyMode) => void;
};

const strategyIcon = {
  fastest: Zap,
  fefo: ShieldCheck,
  balanced: Snowflake,
};

export function ScenarioControls({
  controls,
  mode,
  scores,
  recommendation,
  onControlChange,
  onModeChange,
}: ScenarioControlsProps) {
  return (
    <section className="rounded-lg border border-[#2A2A2A] bg-[#111111]/90 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.32)]">
      <div className="grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_320px] 2xl:grid-cols-[310px_minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-lg bg-slate-950 text-white">
              <SlidersHorizontal className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#F5F1E8]">
                What-if Scenario Controls
              </h2>
              <p className="text-xs font-medium text-slate-400">
                Changi priority decision model
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {(["fastest", "fefo", "balanced"] as StrategyMode[]).map(
              (strategy) => {
                const Icon = strategyIcon[strategy];
                return (
                  <button
                    key={strategy}
                    type="button"
                    onClick={() => onModeChange(strategy)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-slate-300",
                      mode === strategy
                        ? "border-slate-950 bg-slate-950 text-white shadow-md shadow-slate-900/15"
                        : "border-slate-700 bg-[#111111]/80 text-slate-300 hover:border-slate-500 hover:bg-[#1b1b1b]",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {strategyLabels[strategy]}
                  </button>
                );
              },
            )}
          </div>
        </div>

        <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {scenarioControlConfig.map((control) => (
            <label
              key={control.key}
              className="rounded-lg border border-[#2A2A2A] bg-[#111111]/80 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-[#F5F1E8]">
                  {control.label}
                </span>
                <span className="rounded-lg bg-slate-950 px-2 py-0.5 text-xs font-semibold text-slate-200 shadow-sm">
                  {controls[control.key]}
                </span>
              </div>
              <input
                className="scenario-slider mt-4 w-full"
                type="range"
                min={0}
                max={100}
                value={controls[control.key]}
                onInput={(event) =>
                  onControlChange(control.key, Number(event.currentTarget.value))
                }
                onChange={(event) =>
                  onControlChange(control.key, Number(event.target.value))
                }
              />
              <div className="mt-2 flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{control.lowLabel}</span>
                <span>{control.highLabel}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="min-w-0 rounded-lg border border-[#2A2A2A] bg-[#111111]/80 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F1E8]">
            <GitBranch className="size-4 text-emerald-500" aria-hidden="true" />
            Recommendation mode trade-off
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            {recommendation.recommendedAction}
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-semibold">
            <div className="rounded-lg bg-amber-300/15 p-2 text-amber-200">
              FEFO {scores.fefo}
            </div>
            <div className="rounded-lg bg-sky-300/15 p-2 text-sky-200">
              Cold {scores.coldChain}
            </div>
            <div className="rounded-lg bg-rose-300/10 p-2 text-rose-200">
              SLA {scores.sla}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
