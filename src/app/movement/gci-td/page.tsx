"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";

interface GCIReq {
  id: string; rkName: string; appointment: string; submittedOn: string;
  fromUnit: string; toUnit: string; dateFrom: string; dateTo: string;
  nature: string; travelType: string; authority: string; sanctionLevel: string;
  aoApproval?: string; coOcApproval?: string; gpSupdtApproval?: string;
  gpAoApproval?: string; gpCdrApproval?: string; status: string;
}

const ApprovalChip = ({ val }: { val?: string }) => (
  <span className={`text-xs px-2 py-0.5 rounded-full font-medium
    ${val === "Approved" ? "bg-green-100 text-green-700" : val === "Rejected" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500"}`}>
    {val ?? "Pending"}
  </span>
);

export default function GCITDPage() {
  const [data, setData] = useState<GCIReq[]>([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch(`/api/gci-td?status=${filter}`).then(r => r.json()).then(j => setData(j.data));
  }, [filter]);

  return (
    <div>
      <PageHeader title="GCI TD Requisitions" subtitle="Group Cadet Instructor TD requests" />
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["RK & Name","Appointment","Submitted On","From → To","Date Range","Nature","Travel Type","Authority","Sanction Level","AO","CO/OC","Gp Supdt","Gp AO","Gp Cdr","Status"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 && <tr><td colSpan={15} className="px-4 py-10 text-center text-slate-400">No records found</td></tr>}
              {data.map(row => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.rkName}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.appointment}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.submittedOn).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.fromUnit} → {row.toUnit}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.dateFrom).toLocaleDateString()} – {new Date(row.dateTo).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-600">{row.nature}</td>
                  <td className="px-4 py-3 text-slate-600">{row.travelType}</td>
                  <td className="px-4 py-3 text-slate-600">{row.authority}</td>
                  <td className="px-4 py-3 text-slate-600">{row.sanctionLevel}</td>
                  <td className="px-4 py-3"><ApprovalChip val={row.aoApproval} /></td>
                  <td className="px-4 py-3"><ApprovalChip val={row.coOcApproval} /></td>
                  <td className="px-4 py-3"><ApprovalChip val={row.gpSupdtApproval} /></td>
                  <td className="px-4 py-3"><ApprovalChip val={row.gpAoApproval} /></td>
                  <td className="px-4 py-3"><ApprovalChip val={row.gpCdrApproval} /></td>
                  <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
