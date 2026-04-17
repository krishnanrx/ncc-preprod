import { CheckCircle, XCircle, Clock } from "lucide-react";

export interface ApprovalStep {
  label: string;
  value: string | null;
  by: string | null;
  at: string | null;
}

function fmtDt(d: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function ApprovalTimeline({ steps }: { steps: ApprovalStep[] }) {
  return (
    <div className="space-y-2">
      {steps.map((step, i) => {
        const approved = step.value?.toLowerCase().includes("approved");
        const rejected = step.value?.toLowerCase().includes("rejected");
        const pending = !step.value;
        return (
          <div key={i} className="flex items-start gap-3">
            <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${approved ? "bg-green-100" : rejected ? "bg-red-100" : "bg-slate-100"}`}>
              {approved ? <CheckCircle size={12} className="text-green-600" /> :
               rejected ? <XCircle size={12} className="text-red-500" /> :
               <Clock size={12} className="text-slate-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-700">{step.label}</span>
                {step.value && (
                  <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${approved ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                    {approved ? "Approved" : "Rejected"}
                  </span>
                )}
                {pending && <span className="text-xs text-slate-400">Awaiting</span>}
              </div>
              {step.by && <p className="text-xs text-slate-500 mt-0.5">by {step.by}</p>}
              {step.at && <p className="text-xs text-slate-400">{fmtDt(step.at)}</p>}
              {step.value && rejected && step.value.includes("—") && (
                <p className="text-xs text-red-500 mt-0.5 italic">{step.value.split("—").slice(1).join("—").trim()}</p>
              )}
              {step.value && !approved && !rejected && (
                <p className="text-xs text-slate-600 mt-0.5 italic">{step.value}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
