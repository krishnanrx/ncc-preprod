"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { BarChart2, Truck, Clock, CheckCircle, Archive } from "lucide-react";
import Link from "next/link";

interface CHT {
  id: string; name: string; appointment: string; dateRequired: string;
  locationFrom: string; destination: string; vehicleType: string;
  demandFor: string; purpose: string; co?: string; branch?: string; gpCdr?: string; status: string;
}
interface Stats { total: number; pending: number; disposed: number; completed: number }

export default function CHTDemandStatusPage() {
  const [data, setData] = useState<CHT[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, disposed: 0, completed: 0 });
  const [filter, setFilter] = useState("All");
  const [showChart, setShowChart] = useState(false);

  useEffect(() => {
    fetch(`/api/cht-demands?status=${filter}`).then(r => r.json()).then(j => { setData(j.data); setStats(j.stats); });
  }, [filter]);

  return (
    <div>
      <PageHeader title="CHT Demand Status" subtitle="Vehicle demand tracking">
        <button onClick={() => setShowChart(!showChart)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm shadow-sm">
          <BarChart2 size={15} /> CHT Stats
        </button>
        <Link href="/movement/place-cht-demand" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ New Demand</Link>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total" value={stats.total} color="blue" icon={<Truck size={16} />} />
        <StatCard label="Pending" value={stats.pending} color="yellow" icon={<Clock size={16} />} />
        <StatCard label="Disposed" value={stats.disposed} color="red" icon={<Archive size={16} />} />
        <StatCard label="Completed" value={stats.completed} color="green" icon={<CheckCircle size={16} />} />
      </div>

      {showChart && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-3">CHT Demand Stats</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[{ name: "Pending", value: stats.pending }, { name: "Disposed", value: stats.disposed }, { name: "Completed", value: stats.completed }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Name","Appointment","Date Required","From → To","Vehicle","Demand For","Details","CO","Branch","Gp Cdr","Status"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 && <tr><td colSpan={11} className="px-4 py-10 text-center text-slate-400">No records found</td></tr>}
              {data.map(row => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.name}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.appointment}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.dateRequired).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.locationFrom} → {row.destination}</td>
                  <td className="px-4 py-3 text-slate-600">{row.vehicleType}</td>
                  <td className="px-4 py-3 text-slate-600">{row.demandFor}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-[140px] truncate">{row.purpose}</td>
                  <td className="px-4 py-3 text-slate-500">{row.co ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-500">{row.branch ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-500">{row.gpCdr ?? "—"}</td>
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
