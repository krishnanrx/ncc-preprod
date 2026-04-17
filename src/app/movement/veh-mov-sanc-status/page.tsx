"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import Link from "next/link";

interface VehMov {
  id: string; vehType: string; baNumber: string;
  onwardDepartDate: string; onwardArrDate: string; returnDepartDate: string; returnArrDate: string;
  startLocation: string; destination: string; distanceKm: number; kmRunInCY: number;
  totalKmRun: number; currentKmpl: number; demandFor: string; moveType: string; purpose: string; status: string;
}

export default function VehMovSancStatusPage() {
  const [data, setData] = useState<VehMov[]>([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch(`/api/veh-mov-sanc?status=${filter}`).then(r => r.json()).then(j => setData(j.data));
  }, [filter]);

  return (
    <div>
      <PageHeader title="Veh Mov Sanc Status" subtitle="Vehicle Movement Sanction tracking">
        <Link href="/movement/veh-mov-sanc" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ New Request</Link>
      </PageHeader>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Veh Type","BA Number","From → To","Onward Depart","Onward Arr","Return Depart","Return Arr","Dist (KM)","KM in CY","Total KM","KMPL","Demand For","Move Type","Purpose","Status"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 && <tr><td colSpan={15} className="px-4 py-10 text-center text-slate-400">No records found</td></tr>}
              {data.map(row => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.vehType}</td>
                  <td className="px-4 py-3 text-blue-600 font-mono whitespace-nowrap">{row.baNumber}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.startLocation} → {row.destination}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.onwardDepartDate).toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.onwardArrDate).toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.returnDepartDate).toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.returnArrDate).toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-600 text-center">{row.distanceKm}</td>
                  <td className="px-4 py-3 text-slate-600 text-center">{row.kmRunInCY}</td>
                  <td className="px-4 py-3 text-slate-600 text-center">{row.totalKmRun}</td>
                  <td className="px-4 py-3 text-slate-600 text-center">{row.currentKmpl}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.demandFor}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.moveType}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-[140px] truncate">{row.purpose}</td>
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
