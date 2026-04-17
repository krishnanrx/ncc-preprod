"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";

interface TDReq {
  id: string; name: string; appointment: string; submittedOn: string;
  fromUnit: string; toUnit: string; dateFrom: string; dateTo: string;
  purpose: string; trRule: string; aoAction?: string; cdrStatus: string; status: string;
}

const stages = ["Submitted", "AO Review", "CO/OC Review", "Cdr Approval", "Completed"];

export default function OffrTDStatusPage() {
  const [data, setData] = useState<TDReq[]>([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch(`/api/td-requisitions?status=${filter}`).then(r => r.json()).then(j => setData(j.data));
  }, [filter]);

  const getStage = (row: TDReq) => {
    if (row.status === "Completed") return 4;
    if (row.cdrStatus === "Disposed") return 3;
    if (row.aoAction) return 2;
    return 1;
  };

  return (
    <div>
      <PageHeader title="Offr TD Request Status" subtitle="Track officer TD approval stages" />
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>
      <div className="space-y-3">
        {data.length === 0 && <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 shadow-sm">No records found</div>}
        {data.map(row => {
          const stage = getStage(row);
          return (
            <div key={row.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <p className="font-semibold text-slate-800">{row.name} <span className="text-slate-500 font-normal text-sm">({row.appointment})</span></p>
                  <p className="text-slate-400 text-xs mt-0.5">{row.fromUnit} → {row.toUnit} | {new Date(row.dateFrom).toLocaleDateString()} – {new Date(row.dateTo).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={row.status} />
              </div>
              <div className="flex items-center">
                {stages.map((s, i) => (
                  <div key={s} className="flex items-center flex-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i <= stage ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"}`}>{i + 1}</div>
                    {i < stages.length - 1 && <div className={`flex-1 h-0.5 ${i < stage ? "bg-blue-600" : "bg-slate-200"}`} />}
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-1">
                {stages.map(s => <p key={s} className="text-xs text-slate-400 text-center flex-1">{s}</p>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
