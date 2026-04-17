"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";

interface GCIReq {
  id: string; rkName: string; appointment: string; fromUnit: string; toUnit: string;
  dateFrom: string; dateTo: string; nature: string;
  aoApproval?: string; coOcApproval?: string; gpSupdtApproval?: string; gpAoApproval?: string; gpCdrApproval?: string; status: string;
}

const stages = ["AO", "CO/OC", "Gp Supdt", "Gp AO", "Gp Cdr"];

const chipCls = (val?: string) =>
  val === "Approved" ? "bg-green-100 text-green-700 border-green-200"
  : val === "Rejected" ? "bg-red-100 text-red-600 border-red-200"
  : "bg-slate-100 text-slate-500 border-slate-200";

export default function GCITDStatusPage() {
  const [data, setData] = useState<GCIReq[]>([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch(`/api/gci-td?status=${filter}`).then(r => r.json()).then(j => setData(j.data));
  }, [filter]);

  return (
    <div>
      <PageHeader title="GCI TD Request Status" subtitle="Multi-level GCI TD approval visibility" />
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>
      <div className="space-y-3">
        {data.length === 0 && <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 shadow-sm">No records found</div>}
        {data.map(row => {
          const approvals = [row.aoApproval, row.coOcApproval, row.gpSupdtApproval, row.gpAoApproval, row.gpCdrApproval];
          return (
            <div key={row.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <p className="font-semibold text-slate-800">{row.rkName} <span className="text-slate-500 font-normal text-sm">({row.appointment})</span></p>
                  <p className="text-slate-400 text-xs mt-0.5">{row.fromUnit} → {row.toUnit} | {row.nature}</p>
                </div>
                <StatusBadge status={row.status} />
              </div>
              <div className="grid grid-cols-5 gap-2">
                {stages.map((s, i) => (
                  <div key={s} className={`border rounded-lg p-2 text-center ${chipCls(approvals[i])}`}>
                    <p className="text-xs font-semibold">{s}</p>
                    <p className="text-xs mt-0.5">{approvals[i] ?? "Pending"}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
