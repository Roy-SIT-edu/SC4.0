"use client";

import {
  Activity,
  Bot,
  CheckCircle2,
  ClipboardList,
  type LucideIcon,
  LayoutDashboard,
  Map,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ActionGenerator } from "@/components/orchestrator/action-generator";
import {
  AIAgentChat,
  type ChatMessage,
} from "@/components/orchestrator/ai-agent-chat";
import { AuditTrail } from "@/components/orchestrator/audit-trail";
import { RiskDashboard } from "@/components/orchestrator/risk-dashboard";
import { ScenarioControls } from "@/components/orchestrator/scenario-controls";
import { WarehouseMap } from "@/components/orchestrator/warehouse-map";
import {
  DEFAULT_PROMPT,
  buildRiskCards,
  calculateRiskScores,
  createAuditEntry,
  defaultControls,
  demoControls,
  generateActionOutputs,
  generateAgentRecommendation,
  riskStatus,
  confidenceStatus,
  strategyLabels,
  type ActionOutputs,
  type AgentRecommendation,
  type AuditEntry,
  type RiskCard,
  type RiskScores,
  type ScenarioControls as ScenarioControlState,
  type StrategyMode,
} from "@/lib/orchestrator-model";

type AgentApiResponse = {
  recommendation?: AgentRecommendation;
  provider?: "openai" | "deterministic";
  fallbackReason?: string;
};

type ColdChainOrchestratorProps = {
  autoRunDemo?: boolean;
};

type DashboardTab = "overview" | "twin" | "agent" | "simulator" | "audit";

const dashboardTabs: Array<{
  id: DashboardTab;
  label: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    id: "overview",
    label: "Overview",
    description: "Full command center",
    icon: LayoutDashboard,
  },
  {
    id: "twin",
    label: "Digital Twin",
    description: "Warehouse route and risk",
    icon: Map,
  },
  {
    id: "agent",
    label: "AI Agent",
    description: "Recommendation and actions",
    icon: Bot,
  },
  {
    id: "simulator",
    label: "Simulator",
    description: "What-if controls",
    icon: SlidersHorizontal,
  },
  {
    id: "audit",
    label: "Audit",
    description: "Approval record",
    icon: ClipboardList,
  },
];

export function ColdChainOrchestrator({
  autoRunDemo = false,
}: ColdChainOrchestratorProps) {
  const searchParams = useSearchParams();
  const [controls, setControls] =
    useState<ScenarioControlState>(defaultControls);
  const [mode, setMode] = useState<StrategyMode>("balanced");
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [promptInput, setPromptInput] = useState(DEFAULT_PROMPT);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedRecommendation, setGeneratedRecommendation] =
    useState<AgentRecommendation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "planner-default",
      role: "planner",
      content: DEFAULT_PROMPT,
    },
  ]);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const autoDemoStarted = useRef(false);

  const riskScores = useMemo(
    () => calculateRiskScores(controls, mode),
    [controls, mode],
  );

  const baselineScores = useMemo(
    () => calculateRiskScores(defaultControls, "balanced"),
    [],
  );

  const riskCards = useMemo(
    () => buildRiskCards(riskScores, controls, mode, baselineScores),
    [baselineScores, controls, mode, riskScores],
  );

  const currentRecommendation = useMemo(
    () =>
      generatedRecommendation ??
      generateAgentRecommendation(
        controls,
        mode,
        promptInput.trim() || DEFAULT_PROMPT,
      ),
    [controls, generatedRecommendation, mode, promptInput],
  );

  const actionOutputs = useMemo(
    () => generateActionOutputs(controls, mode),
    [controls, mode],
  );

  const requestAgentRecommendation = useCallback(
    async (
      scenarioControls: ScenarioControlState,
      strategyMode: StrategyMode,
      question: string,
    ) => {
      const fallback = generateAgentRecommendation(
        scenarioControls,
        strategyMode,
        question,
      );

      try {
        const response = await fetch("/api/agent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question,
            controls: scenarioControls,
            riskScores: calculateRiskScores(scenarioControls, strategyMode),
            mode: strategyMode,
          }),
        });

        if (!response.ok) {
          throw new Error(`Agent route returned ${response.status}`);
        }

        const data = (await response.json()) as AgentApiResponse;

        if (isAgentRecommendation(data.recommendation)) {
          return data.recommendation;
        }

        return {
          ...fallback,
          fallbackReason: "Agent route returned an invalid recommendation.",
        };
      } catch (error) {
        return {
          ...fallback,
          fallbackReason:
            error instanceof Error
              ? `Agent route unavailable: ${error.message}`
              : "Agent route unavailable.",
        };
      }
    },
    [],
  );

  const runDemoScenarioAsync = useCallback(async () => {
    const nextMode: StrategyMode = "balanced";
    setActiveTab("overview");
    setIsGenerating(true);
    const recommendation = await requestAgentRecommendation(
      demoControls,
      nextMode,
      DEFAULT_PROMPT,
    );

    setControls(demoControls);
    setMode(nextMode);
    setGeneratedRecommendation(recommendation);
    setPromptInput(DEFAULT_PROMPT);
    setMessages((current) => [
      ...current,
      {
        id: `planner-demo-${Date.now()}`,
        role: "planner",
        content:
          "Run Demo Scenario: urgent Changi biologics shipment, high SLA pressure, reduced pickers, cold-room congestion, and amber FEFO exposure.",
      },
      {
        id: `agent-demo-${Date.now()}`,
        role: "agent",
        recommendation,
      },
    ]);
    setAuditEntries((current) => [
      createAuditEntry(
        demoControls,
        nextMode,
        recommendation.recommendedAction,
      ),
      ...current,
    ]);
    setIsGenerating(false);
  }, [requestAgentRecommendation]);

  const shouldAutoRunDemo = autoRunDemo || searchParams.get("demo") === "1";

  useEffect(() => {
    if (!shouldAutoRunDemo || autoDemoStarted.current) return;

    autoDemoStarted.current = true;
    const timer = window.setTimeout(() => {
      void runDemoScenarioAsync();
    }, 380);

    return () => window.clearTimeout(timer);
  }, [runDemoScenarioAsync, shouldAutoRunDemo]);

  function updateControl(key: keyof ScenarioControlState, value: number) {
    setGeneratedRecommendation(null);
    setControls((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function logDecision(
    nextControls: ScenarioControlState,
    nextMode: StrategyMode,
  ) {
    const recommendation = generateAgentRecommendation(
      nextControls,
      nextMode,
      promptInput.trim() || DEFAULT_PROMPT,
    );
    setAuditEntries((current) => [
      createAuditEntry(
        nextControls,
        nextMode,
        recommendation.recommendedAction,
      ),
      ...current,
    ]);
  }

  function changeMode(nextMode: StrategyMode) {
    setGeneratedRecommendation(null);
    setMode(nextMode);
    logDecision(controls, nextMode);
  }

  function submitPrompt() {
    void submitPromptAsync();
  }

  async function submitPromptAsync() {
    const prompt = promptInput.trim() || DEFAULT_PROMPT;
    setIsGenerating(true);
    const recommendation = await requestAgentRecommendation(
      controls,
      mode,
      prompt,
    );
    setGeneratedRecommendation(recommendation);
    setMessages((current) => [
      ...current,
      {
        id: `planner-${Date.now()}`,
        role: "planner",
        content: prompt,
      },
      {
        id: `agent-${Date.now()}`,
        role: "agent",
        recommendation,
      },
    ]);
    setPromptInput(prompt);
    setAuditEntries((current) => [
      createAuditEntry(controls, mode, recommendation.recommendedAction),
      ...current,
    ]);
    setIsGenerating(false);
  }

  function runDemoScenario() {
    void runDemoScenarioAsync();
  }

  function resetScenario() {
    setControls(defaultControls);
    setMode("balanced");
    setGeneratedRecommendation(null);
    setPromptInput(DEFAULT_PROMPT);
  }

  const overallStatus = riskStatus(riskScores.overall);

  return (
    <main className="control-tower-bg min-h-screen p-3 text-[#F5F1E8] sm:p-5 xl:p-6">
      <div className="mx-auto max-w-[1840px] space-y-4">
        <div className="min-w-0">
          <TopCommandBar
            overallStatus={overallStatus}
            riskScores={riskScores}
            isGenerating={isGenerating}
            onRunDemo={runDemoScenario}
            onReset={resetScenario}
          />

          <DashboardTabs activeTab={activeTab} onTabChange={setActiveTab} />

          <div key={activeTab} className="command-panel mt-4">
            {activeTab === "overview" ? (
              <OverviewPanel
                recommendation={currentRecommendation}
                isGenerating={isGenerating}
                controls={controls}
                mode={mode}
                scores={riskScores}
                cards={riskCards}
                onRunDemo={runDemoScenario}
                onTabNavigate={setActiveTab}
              />
            ) : null}

            {activeTab === "twin" ? (
              <TwinPanel
                controls={controls}
                mode={mode}
                recommendation={currentRecommendation}
                scores={riskScores}
                cards={riskCards}
                onControlChange={updateControl}
                onModeChange={changeMode}
              />
            ) : null}

            {activeTab === "agent" ? (
              <AgentPanel
                messages={messages}
                promptInput={promptInput}
                recommendation={currentRecommendation}
                isGenerating={isGenerating}
                actionOutputs={actionOutputs}
                auditEntries={auditEntries}
                mode={mode}
                onPromptChange={setPromptInput}
                onSubmit={submitPrompt}
              />
            ) : null}

            {activeTab === "simulator" ? (
              <SimulatorPanel
                controls={controls}
                mode={mode}
                recommendation={currentRecommendation}
                scores={riskScores}
                cards={riskCards}
                onControlChange={updateControl}
                onModeChange={changeMode}
              />
            ) : null}

            {activeTab === "audit" ? (
              <AuditPanel
                actionOutputs={actionOutputs}
                auditEntries={auditEntries}
                mode={mode}
              />
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}

function TopCommandBar({
  overallStatus,
  riskScores,
  isGenerating,
  onRunDemo,
  onReset,
}: {
  overallStatus: string;
  riskScores: RiskScores;
  isGenerating: boolean;
  onRunDemo: () => void;
  onReset: () => void;
}) {
  return (
    <header className="command-header grid gap-4 rounded-lg border border-[#2A2A2A] bg-[#111111]/80 p-4 shadow-[0_24px_90px_rgba(0,0,0,0.32)] backdrop-blur md:grid-cols-[1fr_auto] md:items-center">
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-300">
          <span className="inline-flex items-center gap-1 rounded-lg border border-sky-300/20 bg-sky-300/15 px-2.5 py-1 text-sky-200">
            <Activity className="size-3.5" aria-hidden="true" />
            Simulated digital twin
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300/20 bg-amber-300/15 px-2.5 py-1 text-amber-200">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Human approval required
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-500/30 bg-slate-500/10 px-2.5 py-1 text-slate-200">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            API optional
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-sky-300">
            Command Center
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#F5F1E8] sm:text-3xl">
            GSK Cold-Chain Warehouse Orchestrator
          </h1>
          <p className="mt-1 max-w-4xl text-sm leading-6 text-slate-400">
            AI-powered Supply Chain 4.0 control tower for Changi biologics prioritisation, FEFO protection, cold-chain integrity, SLA risk, and picker workload.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
        <div className="rounded-lg border border-[#2A2A2A] bg-[#111111]/90 px-4 py-3">
          <p className="text-xs font-semibold text-slate-400">Overall risk</p>
          <div className="mt-1 flex items-end gap-2">
            <span className="font-mono text-3xl font-semibold text-[#F5F1E8]">
              {riskScores.overall}
            </span>
            <span className="pb-1 text-sm font-semibold text-slate-400">
              {overallStatus}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            data-testid="run-demo-scenario"
            onClick={onRunDemo}
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            <PlayCircle className="size-4" aria-hidden="true" />
            {isGenerating ? "Generating..." : "Run Demo Scenario"}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#111111]/80 px-3 py-3 text-sm font-semibold text-[#F5F1E8] transition hover:-translate-y-0.5 hover:border-slate-500 hover:bg-[#1c1c1c] focus:outline-none focus:ring-2 focus:ring-slate-400"
            aria-label="Reset scenario"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

function DashboardTabs({
  activeTab,
  onTabChange,
}: {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
}) {
  return (
    <nav className="mt-4 grid gap-2 rounded-lg border border-[#2A2A2A] bg-[#111111]/80 p-2 shadow-sm backdrop-blur md:grid-cols-5">
      {dashboardTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
              isActive
                ? "bg-sky-300/20 text-white shadow-[0_14px_34px_rgba(56,189,248,0.22)]"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{tab.label}</span>
              <span className="block truncate text-xs opacity-75">
                {tab.description}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}

type SharedPanelProps = {
  controls: ScenarioControlState;
  mode: StrategyMode;
  recommendation: AgentRecommendation;
  scores: RiskScores;
  cards: RiskCard[];
  onControlChange: (key: keyof ScenarioControlState, value: number) => void;
  onModeChange: (mode: StrategyMode) => void;
};

function OverviewPanel({
  recommendation,
  isGenerating,
  controls,
  mode,
  scores,
  cards,
  onRunDemo,
  onTabNavigate,
}: {
  recommendation: AgentRecommendation;
  isGenerating: boolean;
  controls: ScenarioControlState;
  mode: StrategyMode;
  scores: RiskScores;
  cards: RiskCard[];
  onRunDemo: () => void;
  onTabNavigate: (tab: DashboardTab) => void;
}) {
  const shortSituation =
    recommendation.operationalDiagnosis.split(".")[0] ||
    "Balanced plan with urgent biologics and controlled route staging.";

  const topRisks = cards.filter((card) =>
    ["fefo", "sla", "coldChain"].includes(card.id),
  );

  const overallGaugeDegree = Math.min(360, Math.max(12, scores.overall * 3.6));
  const gaugeColor =
    scores.overall >= 75
      ? "#fb923c"
      : scores.overall >= 55
      ? "#f59e0b"
      : "#22c55e";

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 xl:grid-cols-[minmax(280px,0.95fr)_minmax(320px,0.75fr)_minmax(260px,0.6fr)]">
        <section className="rounded-[28px] border border-[#2A2A2A] bg-[#111111]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-300/70">
                Scenario summary
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Changi biologics prioritisation
              </h2>
            </div>
            <span className="rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-slate-300">
              Executive snapshot
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="space-y-3">
              <div className="rounded-3xl border border-slate-700/70 bg-[#0d1116]/90 p-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                  Mode
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-100">
                  {strategyLabels[mode]}
                </p>
              </div>
              <div className="rounded-3xl border border-slate-700/70 bg-[#0d1116]/90 p-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                  Data
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-100">
                  Simulated operational data
                </p>
              </div>
            </div>
            <div className="rounded-3xl border border-amber-500/15 bg-[#1d1410]/90 p-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-amber-200">
                Approval note
              </p>
              <p className="mt-2 text-sm font-semibold leading-6 text-amber-100">
                Supervisor approval required due to biologics SOP
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-300">
            {shortSituation}
          </p>
        </section>

        <section className="rounded-[28px] border border-[#2A2A2A] bg-[#111111]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-300/70">
                Command metrics
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Cold-chain pulse
              </h2>
            </div>
            <span className="rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-slate-300">
              {riskStatus(scores.overall)}
            </span>
          </div>

          <div className="mt-6 grid items-center gap-4 lg:grid-cols-[220px_1fr]">
            <div className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-slate-950/95 shadow-[0_0_60px_rgba(15,23,42,0.45)]">
              <div
                className="risk-gauge h-28 w-28 rounded-full"
                style={{
                  "--gauge-degrees": `${overallGaugeDegree}deg`,
                  "--gauge-color": gaugeColor,
                } as CSSProperties}
              />
              <div className="absolute inset-0 grid place-items-center text-center">
                <div className="rounded-full bg-slate-950/95 px-4 py-3 text-center shadow-[0_0_32px_rgba(0,0,0,0.25)]">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-slate-400">
                    Overall risk
                  </p>
                  <p className="mt-1 text-3xl font-semibold text-white">
                    {scores.overall}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3">
              {[
                {
                  label: "Confidence",
                  value: `${scores.confidence}%`,
                  accent: "text-sky-200",
                },
                {
                  label: "FEFO risk",
                  value: scores.fefo,
                  accent: "text-amber-200",
                },
                {
                  label: "Cold-chain risk",
                  value: scores.coldChain,
                  accent: "text-sky-200",
                },
                {
                  label: "SLA delay risk",
                  value: scores.sla,
                  accent: "text-rose-200",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-3xl border border-slate-700/70 bg-[#0f1720]/90 p-3"
                >
                  <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                    {item.label}
                  </p>
                  <p className={`mt-2 text-2xl font-semibold ${item.accent}`}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-slate-700/70 bg-[#0f1720]/90 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-300">
              Primary recommendation
            </p>
            <p className="mt-3 text-base font-semibold leading-6 text-white">
              {recommendation.recommendedAction}
            </p>
          </div>
        </section>

        <section className="rounded-[28px] border border-[#2A2A2A] bg-[#111111]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-300/70">
                Command center
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Action controls
              </h2>
            </div>
            <span className="rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-slate-300">
              Fast path
            </span>
          </div>

          <div className="mt-6 grid gap-3">
            <button
              type="button"
              onClick={onRunDemo}
              disabled={isGenerating}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-slate-700"
            >
              {isGenerating ? "Running demo..." : "Run Demo Scenario"}
            </button>
            <button
              type="button"
              onClick={() => onTabNavigate("simulator")}
              className="inline-flex w-full items-center justify-center rounded-3xl border border-slate-700 bg-[#111111]/80 px-4 py-3 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-900"
            >
              Open Simulator
            </button>
            <button
              type="button"
              onClick={() => onTabNavigate("audit")}
              className="inline-flex w-full items-center justify-center rounded-3xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm font-semibold text-amber-100 transition hover:bg-amber-400/15"
            >
              View Audit Trail
            </button>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(380px,0.95fr)_minmax(320px,0.65fr)]">
        <section className="rounded-[28px] border border-[#2A2A2A] bg-[#111111]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-300/70">
                Digital twin preview
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Changi route snapshot
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                Simplified priority route for urgent biologics, showing Cold Room B, Packing Zone, Dispatch Dock, and the Changi Priority Lane.
              </p>
            </div>
            <span className="rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-semibold text-slate-300">
              Controlled split-wave route
            </span>
          </div>

          <div className="mt-4 overflow-hidden rounded-[32px] border border-slate-800/90 bg-slate-950/95 p-4 shadow-[0_32px_80px_rgba(15,23,42,0.28)]">
            <div className="relative min-h-[220px] rounded-[28px] bg-[#020617]/95 p-5">
              <div className="absolute top-4 left-4 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-2 py-1 text-[11px] font-semibold text-cyan-200">
                Cold Room B
              </div>
              <div className="absolute top-4 right-5 rounded-full border border-cyan-300/20 bg-cyan-500/10 px-2 py-1 text-[11px] font-semibold text-cyan-200">
                Priority Lane
              </div>
              <div className="absolute bottom-6 left-5 rounded-full border border-slate-600/60 bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-slate-200">
                Packing Zone
              </div>
              <div className="absolute bottom-6 right-6 rounded-full border border-slate-600/60 bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-slate-200">
                Dispatch Dock
              </div>
              <div className="absolute left-[26%] top-[34%] h-0.5 w-[48%] rounded-full bg-gradient-to-r from-cyan-400/80 via-cyan-300/70 to-cyan-400/80 shadow-[0_0_20px_rgba(56,189,248,0.28)]" />
              <div className="absolute left-[30%] top-[34%] h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(56,189,248,0.45)]" />
              <div className="absolute left-[58%] top-[34%] h-3 w-3 rounded-full border border-cyan-300 bg-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.22)]" />
              <div className="absolute left-[56%] top-[62%] h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.28)] animate-pulse" />
              <div className="absolute left-[24%] top-[26%] rounded-full bg-cyan-300/20 px-2 py-1 text-[10px] font-semibold text-cyan-100 shadow-[0_0_12px_rgba(56,189,248,0.18)]">
                Urgent biologics
              </div>
              <div className="absolute left-[54%] top-[28%] rounded-full border border-cyan-300 bg-[#020617]/80 px-2 py-1 text-[10px] font-semibold text-cyan-100 shadow-[0_0_10px_rgba(56,189,248,0.16)]">
                Route checkpoint
              </div>
              <div className="absolute left-[54%] top-[58%] rounded-full bg-amber-300/20 px-2 py-1 text-[10px] font-semibold text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.18)]">
                FEFO risk
              </div>
            </div>
            <div className="mt-4 grid gap-3 rounded-3xl border border-slate-700/70 bg-slate-950/90 p-4 text-sm text-slate-300 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-cyan-300" />
                Urgent biologics start
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2.5 w-2.5 rounded-full border border-cyan-300 bg-transparent" />
                Route checkpoint
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-300" />
                Amber FEFO risk marker
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-700/70 bg-slate-950/90 p-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                  Route status
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  Controlled split-wave route active
                </p>
              </div>
              <div className="rounded-3xl border border-slate-700/70 bg-slate-950/90 p-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                  Route summary
                </p>
                <p className="mt-2 text-sm font-semibold text-cyan-200">
                  Cyan priority lane to Dispatch Dock
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[28px] border border-[#2A2A2A] bg-[#111111]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-300/70">
                AI recommendation
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Decision summary
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onTabNavigate("agent")}
              className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-2 text-xs font-semibold text-sky-200 transition hover:bg-sky-400/15"
            >
              Open AI Agent
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div className="rounded-3xl border border-slate-700/70 bg-[#111827]/90 p-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                Diagnosis
              </p>
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-100">
                {shortSituation}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-700/70 bg-[#111827]/90 p-4">
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                Recommended action
              </p>
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-100">
                {recommendation.recommendedAction}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-700/70 bg-[#111827]/90 p-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                  Confidence
                </p>
                <p className="mt-2 text-lg font-semibold text-sky-200">
                  {scores.confidence}%
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  {confidenceStatus(scores.confidence)}
                </p>
              </div>
              <div className="rounded-3xl border border-slate-700/70 bg-[#111827]/90 p-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">
                  Approval warning
                </p>
                <p className="mt-2 text-sm font-semibold leading-6 text-amber-100">
                  {recommendation.humanApprovalWarning}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(350px,0.7fr)_minmax(450px,0.8fr)]">
        <section className="rounded-[28px] border border-[#2A2A2A] bg-[#111111]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
          <p className="text-xs uppercase tracking-[0.24em] text-sky-300/70">
            Guided demo flow
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl border border-slate-700/70 bg-[#0f1720]/90 p-4">
            {[
              "Run Demo Scenario",
              "Review Risk",
              "Ask AI Agent",
              "Generate Action",
              "Audit Decision",
            ].map((step, index) => (
              <div
                key={step}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-700/60 bg-[#111827]/90 px-4 py-3 text-sm font-semibold text-slate-200"
              >
                <span className="text-slate-300">{index + 1}.</span>
                {step}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[28px] border border-[#2A2A2A] bg-[#111111]/90 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-300/70">
                Top risks
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">
                Priority risk stack
              </h2>
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            {topRisks.map((card) => (
              <div
                key={card.id}
                className="rounded-3xl border border-slate-700/70 bg-[#0f1720]/90 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{card.label}</p>
                    <p className="mt-1 text-xs text-slate-300">{card.explanation}</p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      card.id === "fefo"
                        ? "bg-amber-300/15 text-amber-200"
                        : card.id === "sla"
                        ? "bg-rose-300/15 text-rose-200"
                        : "bg-sky-300/15 text-sky-200"
                    }`}
                  >
                    {card.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function TwinPanel({
  controls,
  mode,
  recommendation,
  scores,
  cards,
  onControlChange,
  onModeChange,
}: SharedPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(340px,0.6fr)]">
        <WarehouseMap
          controls={controls}
          mode={mode}
          recommendation={recommendation}
          scores={scores}
        />
        <RiskDashboard cards={cards} scores={scores} />
      </section>
      <ScenarioControls
        controls={controls}
        mode={mode}
        recommendation={recommendation}
        scores={scores}
        onControlChange={onControlChange}
        onModeChange={onModeChange}
      />
    </div>
  );
}

function AgentPanel({
  messages,
  promptInput,
  recommendation,
  isGenerating,
  actionOutputs,
  auditEntries,
  mode,
  onPromptChange,
  onSubmit,
}: {
  messages: ChatMessage[];
  promptInput: string;
  recommendation: AgentRecommendation;
  isGenerating: boolean;
  actionOutputs: ActionOutputs;
  auditEntries: AuditEntry[];
  mode: StrategyMode;
  onPromptChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(360px,0.8fr)_minmax(0,1fr)]">
      <AIAgentChat
        messages={messages}
        promptInput={promptInput}
        recommendation={recommendation}
        isGenerating={isGenerating}
        onPromptChange={onPromptChange}
        onSubmit={onSubmit}
      />
      <div className="flex min-w-0 flex-col gap-4">
        <ActionGenerator outputs={actionOutputs} mode={mode} />
        <AuditTrail entries={auditEntries} />
      </div>
    </section>
  );
}

function SimulatorPanel({
  controls,
  mode,
  recommendation,
  scores,
  cards,
  onControlChange,
  onModeChange,
}: SharedPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <ScenarioControls
        controls={controls}
        mode={mode}
        recommendation={recommendation}
        scores={scores}
        onControlChange={onControlChange}
        onModeChange={onModeChange}
      />
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(340px,420px)]">
        <WarehouseMap
          controls={controls}
          mode={mode}
          recommendation={recommendation}
          scores={scores}
        />
        <RiskDashboard cards={cards} scores={scores} />
      </section>
    </div>
  );
}

function AuditPanel({
  actionOutputs,
  auditEntries,
  mode,
}: {
  actionOutputs: ActionOutputs;
  auditEntries: AuditEntry[];
  mode: StrategyMode;
}) {
  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <AuditTrail entries={auditEntries} />
      <ActionGenerator outputs={actionOutputs} mode={mode} />
    </section>
  );
}

function isAgentRecommendation(
  value: AgentRecommendation | undefined,
): value is AgentRecommendation {
  return (
    Boolean(value) &&
    typeof value?.operationalDiagnosis === "string" &&
    typeof value.fefoImpact === "string" &&
    typeof value.coldChainRisk === "string" &&
    typeof value.slaRisk === "string" &&
    typeof value.recommendedAction === "string" &&
    Array.isArray(value.rejectedAlternatives) &&
    Array.isArray(value.assumptions) &&
    typeof value.confidenceScore === "number" &&
    typeof value.humanApprovalWarning === "string"
  );
}
