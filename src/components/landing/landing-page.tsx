"use client";

import {
  ArrowRight,
  Bot,
  ClipboardCheck,
  Gauge,
  PackageSearch,
  PlayCircle,
  Route,
  ShieldCheck,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type LaunchIntent = "command" | "demo";

const metrics = [
  {
    label: "FEFO Risk",
    value: "47",
    status: "Protected",
    tone: "warning",
  },
  {
    label: "Cold-Chain Integrity",
    value: "96%",
    status: "Stable 2-8C",
    tone: "safe",
  },
  {
    label: "SLA Pressure",
    value: "64",
    status: "Changi watch",
    tone: "critical",
  },
  {
    label: "Confidence Score",
    value: "87%",
    status: "Planner ready",
    tone: "info",
  },
] as const;

const capabilities = [
  {
    icon: Route,
    title: "Digital Twin Simulation",
    text: "Model cold-room congestion, validated staging, and Changi dispatch flow before execution.",
  },
  {
    icon: PackageSearch,
    title: "FEFO Risk Protection",
    text: "Surface short-dated SKU exposure when high-priority orders consume picking capacity.",
  },
  {
    icon: Bot,
    title: "AI Recommendation Engine",
    text: "Generate structured diagnosis, trade-offs, rejected alternatives, and approval warnings.",
  },
  {
    icon: ClipboardCheck,
    title: "Responsible-AI Audit Trail",
    text: "Log simulated decisions, risk scores, recommendation mode, action, and human approval status.",
  },
] as const;

export function LandingPage() {
  const router = useRouter();
  const [launchIntent, setLaunchIntent] = useState<LaunchIntent | null>(null);

  function launch(intent: LaunchIntent) {
    setLaunchIntent(intent);
    window.setTimeout(() => {
      router.push(intent === "demo" ? "/command-center?demo=1" : "/command-center");
    }, 820);
  }

  return (
    <main className="landing-shell min-h-screen overflow-hidden text-[#F5F1E8]">
      <TransitionOverlay visible={launchIntent !== null} />
      <header className="landing-topnav fixed inset-x-0 top-0 z-40 bg-[#080808]/82 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 border-b border-[#2A2A2A]/60 px-5 py-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-3xl border border-[#2A2A2A] bg-[#111111]/80 text-[#7DD3FC] shadow-[0_0_0_1px_rgba(125,211,252,0.25)]">
              <Snowflake className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#7DD3FC]">360&5</p>
              <p className="text-sm font-semibold text-[#F5F1E8]">Cold-Chain Orchestrator</p>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-[#A8A29E] sm:flex">
            <a href="#overview" className="transition hover:text-white">Overview</a>
            <a href="#preview" className="transition hover:text-white">Digital Twin</a>
            <a href="#capabilities" className="transition hover:text-white">AI Agent</a>
            <a href="#journey" className="transition hover:text-white">Command Center</a>
          </nav>
          <button
            type="button"
            onClick={() => launch("command")}
            className="hidden rounded-full border border-[#7DD3FC]/25 bg-[#7DD3FC]/10 px-4 py-2 text-sm font-semibold text-[#F5F1E8] transition hover:border-[#7DD3FC]/50 hover:bg-[#7DD3FC]/15 sm:inline-flex"
          >
            Enter Command Center
          </button>
        </div>
      </header>
      <HeroSection onLaunch={launch} />
      <ProductPreview />
      <CapabilityCards />
      <JourneySection />
      <TransitionCta onLaunch={launch} />
    </main>
  );
}

function HeroSection({ onLaunch }: { onLaunch: (intent: LaunchIntent) => void }) {
  return (
    <section id="overview" className="landing-hero relative overflow-hidden px-5 pb-20 pt-32 sm:px-8 lg:px-12">
      <ColdFlowBackground />
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="relative z-10 space-y-8">
          <div className="fade-up inline-flex items-center gap-3 rounded-full border border-[#2A2A2A] bg-[#111111]/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#7DD3FC] shadow-[0_18px_60px_rgba(0,0,0,0.2)] backdrop-blur">
            <Sparkles className="size-4 text-[#7DD3FC]" aria-hidden="true" />
            Premium warehouse orchestration
          </div>
          <div className="fade-up space-y-6">
            <h1 className="max-w-[720px] text-5xl font-semibold leading-[0.94] tracking-[-0.03em] text-[#F5F1E8] sm:text-6xl lg:text-7xl">
              A premium 360° command tower for cold-chain logistics.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[#A8A29E] sm:text-xl">
              Launch the command center experience designed to turn Changi biologics routing into a live, trusted, and auditable operational advantage.
            </p>
          </div>
          <div className="fade-up flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onLaunch("command")}
              className="inline-flex min-h-[56px] items-center justify-center gap-3 rounded-full bg-[#F5F1E8] px-7 py-4 text-base font-semibold text-[#080808] shadow-[0_24px_80px_rgba(125,211,252,0.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#7DD3FC]"
            >
              Enter Command Center
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onLaunch("demo")}
              className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full border border-[#2A2A2A] bg-[#111111]/80 px-7 py-4 text-base font-semibold text-[#F5F1E8] transition duration-300 hover:-translate-y-0.5 hover:border-[#7DD3FC]/50 hover:bg-[#161b22] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
            >
              <PlayCircle className="size-5 text-[#7DD3FC]" aria-hidden="true" />
              Run Demo Scenario
            </button>
          </div>
          <div className="fade-up grid gap-3 sm:grid-cols-4">
            {metrics.map((metric, index) => (
              <div
                key={metric.label}
                className="landing-metric-pill rounded-3xl border border-[#2A2A2A] bg-[#111111]/75 p-4 backdrop-blur transition duration-300 hover:-translate-y-0.5"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[11px] font-semibold text-[#A8A29E]">
                    {metric.label}
                  </p>
                  <span className={`landing-status-dot landing-status-${metric.tone}`} />
                </div>
                <p className="mt-3 font-mono text-3xl font-semibold text-[#F5F1E8]">
                  {metric.value}
                </p>
                <p className="mt-2 text-[11px] font-medium text-[#A8A29E]">
                  {metric.status}
                </p>
              </div>
            ))}
          </div>
        </div>

        <HeroTwinPreview />

        <div className="hidden">
          <span className="landing-route-line absolute inset-x-8 top-12 h-1 rounded-full bg-gradient-to-r from-transparent via-[#7DD3FC] to-transparent opacity-35" />
          <div className="relative z-10 grid gap-5">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-[#2A2A2A] bg-[#111111]/86 p-4">
              <div>
                <p className="text-xs font-semibold uppercase text-[#7DD3FC]">Live warehouse twin</p>
                <p className="mt-2 text-xl font-semibold text-[#F5F1E8]">Urgent biologics route to Changi Cargo</p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#7DD3FC]/25 bg-[#7DD3FC]/10 px-3 py-2 text-xs font-semibold text-[#7DD3FC]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7DD3FC] shadow-[0_0_20px_rgba(125,211,252,0.45)] animate-pulse" />
                Demo scenario
              </span>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="grid gap-4 rounded-[32px] border border-[#2A2A2A] bg-[#111111]/85 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#7DD3FC]">Flow snapshot</p>
                    <p className="mt-2 text-base text-[#A8A29E]">Priority lanes, cold buffer, and QA hold status.</p>
                  </div>
                  <span className="rounded-full bg-[#86EFAC]/10 px-3 py-1 text-xs font-semibold text-[#065F46]">Safe</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[22px] border border-[#2A2A2A] bg-[#090b12]/80 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#7DD3FC]">Cold room</p>
                    <p className="mt-3 text-lg font-semibold text-[#F5F1E8]">A / B</p>
                    <p className="mt-2 text-sm text-[#A8A29E]">2-8°C validated.</p>
                  </div>
                  <div className="rounded-[22px] border border-[#2A2A2A] bg-[#090b12]/80 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#7DD3FC]">Dispatch risk</p>
                    <p className="mt-3 text-lg font-semibold text-[#F5F1E8]">FEFO watch</p>
                    <p className="mt-2 text-sm text-[#A8A29E]">Soft cut-off control.</p>
                  </div>
                </div>
              </div>
              <div className="grid gap-4 rounded-[32px] border border-[#2A2A2A] bg-[#111111]/90 p-5">
                <div className="rounded-[24px] border border-[#2A2A2A] bg-[#090b12]/80 p-4 text-sm text-[#A8A29E]">
                  Live route visualization with urgency, risk, and approval state.
                </div>
                <div className="grid gap-3">
                  <PreviewZone label="Cold Room A" tone="safe" />
                  <PreviewZone label="Changi Lane" tone="critical" />
                </div>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-6 bottom-6 z-0 rounded-[28px] border border-[#2A2A2A] bg-[#090b12]/85 p-4 backdrop-blur">
            <div className="flex items-center justify-between gap-4 text-sm text-[#A8A29E]">
              <p>Warehouse digital twin preview with live risk, route, and urgency telemetry.</p>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#7DD3FC]/20 bg-[#7DD3FC]/10 px-3 py-2 text-xs font-semibold text-[#7DD3FC]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7DD3FC] animate-pulse" />
                Biologics marker
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroTwinPreview() {
  return (
    <div className="relative fade-up overflow-hidden rounded-lg border border-[#2A2A2A] bg-[#090b12]/92 p-5 shadow-[0_40px_120px_rgba(0,0,0,0.34)] backdrop-blur-xl">
      <span className="landing-route-line absolute inset-x-8 top-12 h-1 rounded-full bg-gradient-to-r from-transparent via-[#7DD3FC] to-transparent opacity-35" />
      <div className="relative z-10 grid gap-5">
        <div className="flex items-center justify-between gap-4 rounded-lg border border-[#2A2A2A] bg-[#111111]/86 p-4">
          <div>
            <p className="text-xs font-semibold uppercase text-[#7DD3FC]">
              Live warehouse twin
            </p>
            <p className="mt-2 text-xl font-semibold text-[#F5F1E8]">
              Urgent biologics route to Changi Cargo
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#7DD3FC]/25 bg-[#7DD3FC]/10 px-3 py-2 text-xs font-semibold text-[#7DD3FC]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#7DD3FC] shadow-[0_0_20px_rgba(125,211,252,0.45)] animate-pulse" />
            Demo scenario
          </span>
        </div>

        <div className="grid gap-4">
          <div className="rounded-lg border border-[#2A2A2A] bg-[#111111]/86 p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-[#7DD3FC]">
                  Digital twin map
                </p>
                <p className="mt-1 text-sm text-[#A8A29E]">
                  Cold rooms, QA, packing, dispatch, and Changi lane.
                </p>
              </div>
              <span className="rounded-full bg-[#FBBF24]/10 px-3 py-1 text-xs font-semibold text-[#FBBF24]">
                FEFO watch
              </span>
            </div>
            <div className="relative grid min-h-[260px] grid-cols-3 grid-rows-2 gap-3 overflow-hidden rounded-lg border border-[#2A2A2A] bg-[#080d16] p-3">
              <div className="rounded-lg border border-[#86EFAC]/45 bg-[#86EFAC]/10 p-3 text-xs font-semibold text-[#F5F1E8]">
                Cold Room A
                <p className="mt-2 text-[11px] font-medium text-[#A8A29E]">
                  Stable 2-8C
                </p>
              </div>
              <div className="relative rounded-lg border border-[#7DD3FC]/60 bg-[#7DD3FC]/12 p-3 text-xs font-semibold text-[#F5F1E8]">
                Cold Room B
                <span className="absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-[#7DD3FC]/70 bg-[#0B1220] px-2 py-1 text-[10px] text-[#F5F1E8]">
                  BIO
                </span>
              </div>
              <div className="rounded-lg border border-[#2A2A2A] bg-[#111111] p-3 text-xs font-semibold text-[#A8A29E]">
                QA Hold
              </div>
              <div className="rounded-lg border border-[#86EFAC]/45 bg-[#86EFAC]/10 p-3 text-xs font-semibold text-[#F5F1E8]">
                Packing
              </div>
              <div className="rounded-lg border border-[#FBBF24]/55 bg-[#FBBF24]/10 p-3 text-xs font-semibold text-[#F5F1E8]">
                Dispatch Dock
                <p className="mt-2 text-[11px] font-medium text-[#FBBF24]">
                  Cut-off watch
                </p>
              </div>
              <div className="rounded-lg border border-[#F87171]/55 bg-[#F87171]/12 p-3 text-xs font-semibold text-[#F5F1E8]">
                Changi Priority Lane
                <p className="mt-2 text-[11px] font-medium text-[#F87171]">
                  Urgent shipment
                </p>
              </div>
              <span className="preview-flow left-[28%] top-[40%] w-[56%]" />
              <span className="hidden" />
              <span className="preview-shipment left-[36%] top-[34%]">
                Urgent biologics
              </span>
            </div>
          </div>

          <div className="grid gap-3 rounded-lg border border-[#2A2A2A] bg-[#111111]/90 p-4 sm:grid-cols-[1fr_1.15fr]">
            <div className="rounded-lg border border-[#2A2A2A] bg-[#090b12]/82 p-4">
              <p className="text-xs font-semibold uppercase text-[#7DD3FC]">
                AI recommendation
              </p>
              <p className="mt-3 text-sm leading-6 text-[#F5F1E8]">
                Prioritise Changi shipment with a protected FEFO micro-wave and supervisor approval.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["FEFO", "70", "#FBBF24"],
                ["Cold-chain", "61", "#7DD3FC"],
                ["SLA", "64", "#F87171"],
                ["Confidence", "83", "#86EFAC"],
              ].map(([label, value, color]) => (
                <div key={label} className="rounded-lg border border-[#2A2A2A] bg-[#090b12]/82 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#A8A29E]">
                      {label}
                    </span>
                    <span className="font-mono text-lg font-semibold" style={{ color }}>
                      {value}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-[#2A2A2A]">
                    <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductPreview() {
  return (
    <section id="preview" className="relative px-5 pb-14 pt-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold text-[#7DD3FC]">Command center preview</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold text-[#F5F1E8] sm:text-4xl">
              The actual operational view: AI agent, twin map, risk, controls, and approval.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#A8A29E]">
            This preview mirrors the demo screen: left-side AI advice, center warehouse state, right-side risk, and planner actions below.
          </p>
        </div>

        <div className="landing-preview-grid rounded-lg border border-[#2A2A2A] bg-[#111111]/75 p-4 shadow-[0_32px_120px_rgba(0,0,0,0.45)] backdrop-blur">
          <div className="grid gap-4 lg:grid-cols-[0.82fr_1.2fr_0.72fr]">
            <div className="rounded-lg border border-[#2A2A2A] bg-[#090b12]/95 p-4">
              <div className="flex items-center gap-3 border-b border-[#2A2A2A] pb-3">
                <span className="grid size-9 place-items-center rounded-lg border border-[#7DD3FC]/30 bg-[#7DD3FC]/10 text-[#7DD3FC]">
                  <Bot className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase text-[#7DD3FC]">AI agent</p>
                  <p className="text-sm font-semibold text-[#F5F1E8]">FEFO impact diagnosis</p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                <div className="rounded-lg bg-[#171717]/80 p-3 text-xs leading-5 text-[#A8A29E]">
                  If we prioritise the urgent biologics shipment for Changi Cargo, how does it affect FEFO fulfilment?
                </div>
                <div className="rounded-lg border border-[#7DD3FC]/25 bg-[#7DD3FC]/10 p-3 text-xs leading-5 text-[#F5F1E8]">
                  Recommend a protected FEFO micro-wave before Changi release. Cold-chain risk stays controlled if staging remains under the validated window.
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <span className="rounded-lg border border-[#2A2A2A] bg-[#111111] px-3 py-2 text-[#A8A29E]">Human approval</span>
                  <span className="rounded-lg border border-[#2A2A2A] bg-[#111111] px-3 py-2 text-[#A8A29E]">Confidence 83</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#2A2A2A] bg-[#090b12]/95 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-[#7DD3FC]">Warehouse digital twin</p>
                  <p className="mt-1 text-sm text-[#A8A29E]">Urgent biologics route and FEFO-risk zones.</p>
                </div>
                <span className="rounded-full bg-[#F87171]/10 px-3 py-1 text-xs font-semibold text-[#F87171]">Changi priority</span>
              </div>
              <div className="relative grid min-h-[300px] grid-cols-4 grid-rows-3 gap-3 overflow-hidden rounded-lg border border-[#2A2A2A] bg-[#080d16] p-3">
                <PreviewZone label="Cold Room A" tone="safe" />
                <PreviewZone label="Cold Room B" tone="priority" />
                <PreviewZone label="QA Hold" tone="neutral" />
                <PreviewZone label="Packing Zone" tone="safe" />
                <PreviewZone label="Dispatch Dock" tone="warning" />
                <PreviewZone label="Changi Priority Lane" tone="critical" />
                <span className="preview-flow left-[27%] top-[35%] w-[52%]" />
                <span className="preview-flow left-[48%] top-[67%] w-[34%]" />
                <span className="preview-shipment left-[34%] top-[28%]">Urgent biologics</span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <span className="rounded-lg border border-[#86EFAC]/30 bg-[#86EFAC]/10 px-3 py-2 text-xs text-[#86EFAC]">Safe: cold room stable</span>
                <span className="rounded-lg border border-[#FBBF24]/30 bg-[#FBBF24]/10 px-3 py-2 text-xs text-[#FBBF24]">Warning: FEFO exposure</span>
                <span className="rounded-lg border border-[#F87171]/30 bg-[#F87171]/10 px-3 py-2 text-xs text-[#F87171]">Critical: SLA pressure</span>
              </div>
            </div>

            <div className="grid gap-3">
              {[
                ["FEFO Breach Risk", "70", "#FBBF24", "Protected micro-wave required"],
                ["Cold-Chain Risk", "61", "#7DD3FC", "Short staging window"],
                ["SLA Delay Risk", "64", "#F87171", "Changi cut-off watch"],
                ["Confidence Score", "83", "#86EFAC", "Human approval gated"],
              ].map(([label, value, color, detail]) => (
                <div
                  key={label}
                  className="rounded-lg border border-[#2A2A2A] bg-[#111111]/90 p-4 shadow-[0_18px_60px_rgba(0,0,0,0.2)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#F5F1E8]">{label}</p>
                    <span className="font-mono text-xl font-semibold" style={{ color }}>
                      {value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-[#A8A29E]">{detail}</p>
                  <div className="mt-3 h-2 rounded-full bg-[#2A2A2A]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${value}%`, background: color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 border-t border-[#2A2A2A] pt-4 md:grid-cols-3">
            <div className="rounded-lg border border-[#2A2A2A] bg-[#090b12]/85 p-4">
              <p className="text-xs font-semibold uppercase text-[#7DD3FC]">What-if controls</p>
              <p className="mt-2 text-sm text-[#A8A29E]">Urgency, pickers, congestion, volume, SLA pressure, temperature risk.</p>
            </div>
            <div className="rounded-lg border border-[#2A2A2A] bg-[#090b12]/85 p-4">
              <p className="text-xs font-semibold uppercase text-[#7DD3FC]">Action generator</p>
              <p className="mt-2 text-sm text-[#A8A29E]">Warehouse instruction, supervisor approval note, customer update.</p>
            </div>
            <div className="rounded-lg border border-[#2A2A2A] bg-[#090b12]/85 p-4">
              <p className="text-xs font-semibold uppercase text-[#7DD3FC]">Audit trail</p>
              <p className="mt-2 text-sm text-[#A8A29E]">Timestamped decisions with risk scores and approval requirement.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CapabilityCards() {
  return (
    <section id="capabilities" className="px-5 pb-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 sm:flex sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#7DD3FC]">
              Product capabilities
            </p>
            <h2 className="mt-4 max-w-3xl text-3xl font-semibold text-[#F5F1E8] sm:text-4xl">
              Four premium experiences for operational control.
            </h2>
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-[#A8A29E] sm:mt-0">
            Simulate the warehouse, protect FEFO, recommend the next action, and keep every decision auditable.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-4">
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;

            return (
              <article
                key={capability.title}
                className="landing-capability-card rounded-[28px] border border-[#2A2A2A] bg-[#111111]/80 p-6 shadow-[0_22px_80px_rgba(0,0,0,0.24)] transition duration-300 hover:-translate-y-1 hover:border-[#7DD3FC]/60"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className="grid size-12 place-items-center rounded-3xl border border-[#2A2A2A] bg-[#090a0f] text-[#7DD3FC] shadow-[0_0_0_1px_rgba(125,211,252,0.18)]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#F5F1E8]">
                  {capability.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#A8A29E]">
                  {capability.text}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function JourneySection() {
  const journey = [
    {
      icon: Route,
      title: "Simulate",
      description: "Build an exact operational twin of Changi flows and cold-room capacity.",
    },
    {
      icon: Bot,
      title: "Recommend",
      description: "Generate data-backed trade-offs, risk diagnoses, and human-aware options.",
    },
    {
      icon: ClipboardCheck,
      title: "Act",
      description: "Turn insight into a precise control plan for pickup, staging, and dispatch.",
    },
    {
      icon: ShieldCheck,
      title: "Audit",
      description: "Capture the decision path, approval state, and risk rationale.",
    },
  ];

  return (
    <section id="journey" className="px-5 pb-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#7DD3FC]">
            Journey
          </p>
          <h2 className="mt-4 text-3xl font-semibold text-[#F5F1E8] sm:text-4xl">
            From simulation to decision, one crafted workflow.
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {journey.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="landing-journey-step rounded-3xl border border-[#2A2A2A] bg-[#111111]/85 p-6 text-center shadow-[0_18px_70px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className="mx-auto grid size-12 place-items-center rounded-3xl bg-[#0f172a] text-[#7DD3FC] shadow-[inset_0_0_0_1px_rgba(125,211,252,0.16)]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#F5F1E8]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#A8A29E]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TransitionCta({ onLaunch }: { onLaunch: (intent: LaunchIntent) => void }) {
  return (
    <section className="px-5 pb-12 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-lg border border-[#2A2A2A] bg-[#111111] p-6 shadow-[0_26px_90px_rgba(0,0,0,0.45)] md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold text-[#7DD3FC]">
            Move from static visibility to autonomous orchestration.
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#A8A29E]">
            Launch the control tower to inspect the live simulated twin, run what-if controls, and generate approval-gated actions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onLaunch("command")}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#7DD3FC] px-5 py-3 text-sm font-semibold text-[#080808] transition duration-300 hover:-translate-y-0.5 hover:bg-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#F5F1E8]"
        >
          Launch Control Tower
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function HeroMetricPill({ metric }: { metric: (typeof metrics)[number] }) {
  return (
    <div className="landing-metric-pill rounded-lg border border-[#2A2A2A] bg-[#171717]/70 p-3 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[11px] font-semibold text-[#A8A29E]">
          {metric.label}
        </p>
        <span className={`landing-status-dot landing-status-${metric.tone}`} />
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <span className="font-mono text-2xl font-semibold text-[#F5F1E8]">
          {metric.value}
        </span>
      </div>
      <p className="mt-1 truncate text-[11px] font-medium text-[#A8A29E]">
        {metric.status}
      </p>
    </div>
  );
}

function MiniStatus({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "safe" | "warning" | "critical";
}) {
  return (
    <div className="rounded-lg border border-[#2A2A2A] bg-[#171717]/80 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-[#A8A29E]">{label}</p>
        <span className={`landing-status-dot landing-status-${tone}`} />
      </div>
      <p className="mt-2 text-xs font-semibold text-[#F5F1E8]">{value}</p>
    </div>
  );
}

function MiniZone({
  label,
  active,
  critical,
}: {
  label: string;
  active?: boolean;
  critical?: boolean;
}) {
  return (
    <div
      className={`relative rounded-lg border p-3 text-xs font-semibold ${
        critical
          ? "border-[#F87171]/50 bg-[#F87171]/10 text-[#F87171]"
          : active
            ? "border-[#7DD3FC]/50 bg-[#7DD3FC]/10 text-[#F5F1E8]"
            : "border-[#2A2A2A] bg-[#171717] text-[#A8A29E]"
      }`}
    >
      {label}
    </div>
  );
}

function PreviewZone({ label, tone }: { label: string; tone: string }) {
  const toneClass =
    tone === "critical"
      ? "border-[#F87171]/50 bg-[#F87171]/10"
      : tone === "warning"
        ? "border-[#FBBF24]/50 bg-[#FBBF24]/10"
        : tone === "priority"
          ? "border-[#7DD3FC]/60 bg-[#7DD3FC]/10"
          : tone === "safe"
            ? "border-[#86EFAC]/40 bg-[#86EFAC]/10"
            : "border-[#2A2A2A] bg-[#111111]";

  return (
    <div className={`rounded-lg border p-3 text-xs font-semibold text-[#F5F1E8] ${toneClass}`}>
      {label}
    </div>
  );
}

function ColdFlowBackground() {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="landing-grid" />
      <span className="landing-data-flow top-[18%] w-[42%]" />
      <span className="landing-data-flow top-[46%] w-[58%]" />
      <span className="landing-data-flow top-[70%] w-[36%]" />
      <Snowflake className="absolute right-[12%] top-[18%] size-7 text-[#7DD3FC]/35" />
      <ShieldCheck className="absolute bottom-[22%] left-[10%] size-8 text-[#86EFAC]/30" />
      <Gauge className="absolute bottom-[18%] right-[16%] size-8 text-[#FBBF24]/25" />
    </div>
  );
}

function TransitionOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div className="transition-overlay fixed inset-0 z-50 grid place-items-center bg-[#080808]/96 text-[#F5F1E8] backdrop-blur-xl">
      <div className="text-center">
        <div className="mx-auto mb-5 grid size-14 place-items-center rounded-full border border-[#7DD3FC]/50 bg-[#7DD3FC]/10">
          <Snowflake className="size-6 animate-spin text-[#7DD3FC]" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-[#7DD3FC]">
          Initialising Cold-Chain Command Center
        </p>
        <div className="mx-auto mt-5 h-1 w-56 overflow-hidden rounded-full bg-[#2A2A2A]">
          <span className="transition-loading-bar block h-full rounded-full bg-[#7DD3FC]" />
        </div>
      </div>
    </div>
  );
}
