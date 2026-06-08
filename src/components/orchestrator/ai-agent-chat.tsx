import { Bot, Send, UserRound } from "lucide-react";
import {
  DEFAULT_PROMPT,
  type AgentRecommendation,
} from "@/lib/orchestrator-model";

export type ChatMessage =
  | {
      id: string;
      role: "planner";
      content: string;
    }
  | {
      id: string;
      role: "agent";
      recommendation: AgentRecommendation;
    };

type AIAgentChatProps = {
  messages: ChatMessage[];
  promptInput: string;
  recommendation: AgentRecommendation;
  isGenerating: boolean;
  onPromptChange: (value: string) => void;
  onSubmit: () => void;
};

export function AIAgentChat({
  messages,
  promptInput,
  recommendation,
  isGenerating,
  onPromptChange,
  onSubmit,
}: AIAgentChatProps) {
  const latestPlannerMessage =
    [...messages].reverse().find((message) => message.role === "planner")
      ?.content ?? DEFAULT_PROMPT;

  return (
    <section className="flex min-h-[660px] min-w-0 flex-col rounded-lg border border-[#2A2A2A] bg-[#111111]/90 shadow-[0_20px_70px_rgba(0,0,0,0.32)]">
      <div className="border-b border-[#2A2A2A] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-lg bg-slate-950 text-white">
              <Bot className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#F5F1E8]">
                AI Agent Chat
              </h2>
              <p className="text-xs font-medium text-slate-400">
                Digital supply-chain orchestration
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-emerald-300/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
            {recommendation.confidenceScore}% confidence
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-lg border border-slate-500/20 bg-slate-800 px-2.5 py-1 text-slate-200">
            {recommendation.provider === "openai"
              ? "OpenAI response"
              : "Deterministic fallback"}
          </span>
          {recommendation.fallbackReason ? (
            <span className="rounded-lg border border-amber-300/20 bg-amber-300/15 px-2.5 py-1 text-amber-200">
              {recommendation.fallbackReason}
            </span>
          ) : null}
        </div>

        <div className="mt-4 rounded-lg border border-[#2A2A2A] bg-[#111111]/80 p-3">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">
            <UserRound className="size-3.5" aria-hidden="true" />
            Planner prompt
          </div>
          <textarea
            aria-label="AI prompt"
            value={promptInput}
            onChange={(event) => onPromptChange(event.target.value)}
            className="min-h-24 w-full resize-none rounded-lg border border-[#2A2A2A] bg-[#0d1116] p-3 text-sm leading-6 text-[#F5F1E8] outline-none transition placeholder:text-slate-500 focus:border-slate-400 focus:ring-2 focus:ring-slate-500"
          />
          <button
            type="button"
            data-testid="generate-ai-recommendation"
            onClick={onSubmit}
            disabled={isGenerating}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            <Send className="size-4" aria-hidden="true" />
            {isGenerating ? "Generating..." : "Generate Recommendation"}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-3 rounded-lg border border-[#2A2A2A] bg-[#111111]/80 p-3">
          <p className="text-xs font-semibold text-slate-400">
            Latest exchange
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-300">
            {latestPlannerMessage}
          </p>
        </div>
        <RecommendationBlock recommendation={recommendation} />
      </div>
    </section>
  );
}

function RecommendationBlock({
  recommendation,
}: {
  recommendation: AgentRecommendation;
}) {
  return (
    <article className="rounded-lg border border-[#2A2A2A] bg-[#111111]/85 p-4">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#F5F1E8]">
        <Bot className="size-4 text-emerald-500" aria-hidden="true" />
        Agent response
      </div>
      <div className="space-y-3 text-sm leading-6 text-slate-300">
        <ResponseSection
          label="Diagnosis"
          value={recommendation.operationalDiagnosis}
        />
        <ResponseSection label="FEFO impact" value={recommendation.fefoImpact} />
        <ResponseSection
          label="Cold-chain impact"
          value={recommendation.coldChainRisk}
        />
        <ResponseSection label="SLA impact" value={recommendation.slaRisk} />
        <ResponseSection
          label="Recommended action"
          value={recommendation.recommendedAction}
        />
        <div>
          <p className="font-semibold text-[#F5F1E8]">Rejected alternatives</p>
          <ul className="mt-1 space-y-1">
            {recommendation.rejectedAlternatives.map((alternative) => (
              <li key={alternative} className="border-l-2 border-rose-500/20 pl-3 text-slate-300">
                {alternative}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-[#F5F1E8]">Assumptions</p>
          <ul className="mt-1 space-y-1">
            {recommendation.assumptions.map((assumption) => (
              <li key={assumption} className="border-l-2 border-slate-600/40 pl-3 text-slate-300">
                {assumption}
              </li>
            ))}
          </ul>
        </div>
        <ResponseSection
          label="Confidence score"
          value={`${recommendation.confidenceScore}%`}
        />
        <ResponseSection
          label="Human approval warning"
          value={recommendation.humanApprovalWarning}
        />
      </div>
    </article>
  );
}

function ResponseSection({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-semibold text-[#F5F1E8]">{label}</p>
      <p>{value}</p>
    </div>
  );
}
