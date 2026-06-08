import { FileText, ShieldAlert } from "lucide-react";
import { strategyLabels, type AuditEntry } from "@/lib/orchestrator-model";

type AuditTrailProps = {
  entries: AuditEntry[];
  onRunDemo?: () => void;
};

export function AuditTrail({ entries, onRunDemo }: AuditTrailProps) {
  return (
    <section className="min-w-0 rounded-lg border border-[#2A2A2A] bg-[#111111]/90 p-4 shadow-[0_20px_70px_rgba(0,0,0,0.32)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-slate-950 text-white">
            <FileText className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#F5F1E8]">
              Audit Trail
            </h2>
            <p className="text-sm text-slate-400">
              Decision records with traceability and approval status.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-xs font-semibold text-sky-200">
          <ShieldAlert className="size-4" aria-hidden="true" />
          Simulated operational data
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-[#2A2A2A] bg-[#0d1116]/90 p-8 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-slate-900 text-sky-300 shadow-[0_0_0_1px_rgba(56,189,248,0.2)]">
            <FileText className="size-6" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-semibold text-[#F5F1E8]">
            No decisions recorded yet
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Run the demo scenario or generate a recommendation to capture the first audit entry.
          </p>
          {onRunDemo ? (
            <button
              type="button"
              onClick={onRunDemo}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-sky-400/15 px-5 py-3 text-sm font-semibold text-sky-100 transition hover:bg-sky-400/25"
            >
              Run Demo Scenario
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-3xl border border-[#2A2A2A] bg-[#090b12]/90">
          <div className="max-h-[340px] overflow-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-[#111111]/95 text-slate-300">
                <tr>
                  <th className="px-3 py-3 font-semibold">Time</th>
                  <th className="px-3 py-3 font-semibold">Scenario</th>
                  <th className="px-3 py-3 font-semibold">Risk / approval</th>
                  <th className="px-3 py-3 font-semibold">Source</th>
                  <th className="px-3 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className="border-t border-slate-800">
                    <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-300">
                      {entry.timestamp}
                    </td>
                    <td className="px-3 py-3 font-semibold text-[#F5F1E8]">
                      {entry.scenarioName}
                    </td>
                    <td className="px-3 py-3 space-y-1 text-slate-400">
                      <div>FEFO {entry.riskScores.fefo} / Cold {entry.riskScores.coldChain}</div>
                      <div>SLA {entry.riskScores.sla} / Overall {entry.riskScores.overall}</div>
                      <div className="rounded-full border border-slate-700/80 bg-[#111111]/90 px-2 py-1 text-[11px] font-semibold text-slate-300">
                        {entry.approvalStatus}
                      </div>
                    </td>
                    <td className="px-3 py-3 space-y-1 text-slate-400">
                      <div className="rounded-full border border-slate-700/80 bg-[#111111]/90 px-2 py-1 text-[11px] font-semibold text-slate-300">
                        {entry.dataQualityLabel}
                      </div>
                      <div className="rounded-full border border-slate-700/80 bg-[#111111]/90 px-2 py-1 text-[11px] font-semibold text-slate-300">
                        {entry.decisionSource}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-200">
                      <p className="line-clamp-3 text-sm leading-6">{entry.recommendedAction}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
