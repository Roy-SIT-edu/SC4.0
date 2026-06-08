import {
  ClipboardList,
  type LucideIcon,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import {
  strategyLabels,
  type ActionOutputs,
  type StrategyMode,
} from "@/lib/orchestrator-model";

type ActionGeneratorProps = {
  outputs: ActionOutputs;
  mode: StrategyMode;
};

export function ActionGenerator({ outputs, mode }: ActionGeneratorProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1400);
    }
  };

  return (
    <section className="min-w-0 rounded-lg border border-[#2A2A2A] bg-[#111111]/90 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.32)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-lg bg-slate-950 text-white">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#F5F1E8]">
              Action Generator
            </h2>
            <p className="text-sm text-slate-400">{strategyLabels[mode]}</p>
          </div>
        </div>
        <div className="space-y-2 text-right text-xs text-slate-400">
          <p>{outputs.sourceScenario}</p>
          <p>{outputs.generatedAt}</p>
        </div>
      </div>

      <div className="mt-4 rounded-3xl border border-[#2A2A2A] bg-[#0d1116]/80 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="rounded-full border border-slate-700/60 bg-[#111111]/80 px-3 py-2 text-[11px] font-semibold text-slate-300">
            {outputs.dataQualityLabel}
          </div>
          <div className="rounded-full border border-slate-700/60 bg-[#111111]/80 px-3 py-2 text-[11px] font-semibold text-slate-300">
            {outputs.decisionSource}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <ActionOutput
          icon={ClipboardList}
          title="Warehouse instruction"
          value={outputs.warehouseInstruction}
          onCopy={() => handleCopy(outputs.warehouseInstruction, "warehouse")}
          copied={copied === "warehouse"}
        />
        <ActionOutput
          icon={ShieldCheck}
          title="Supervisor approval note"
          value={outputs.supervisorApprovalNote}
          onCopy={() => handleCopy(outputs.supervisorApprovalNote, "supervisor")}
          copied={copied === "supervisor"}
        />
        <ActionOutput
          icon={MessageSquare}
          title="Customer update message"
          value={outputs.customerUpdateMessage}
          onCopy={() => handleCopy(outputs.customerUpdateMessage, "customer")}
          copied={copied === "customer"}
        />
      </div>
    </section>
  );
}

function ActionOutput({
  icon: Icon,
  title,
  value,
  onCopy,
  copied,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <article className="relative rounded-lg border border-[#2A2A2A] bg-[#111111]/80 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F1E8]">
          <Icon className="size-4 text-slate-300" aria-hidden="true" />
          {title}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="rounded-full border border-slate-700/70 bg-[#111111]/80 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-900"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-300">{value}</p>
    </article>
  );
}
