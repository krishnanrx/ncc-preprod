"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { TrendingUp, TrendingDown, Wallet, AlertCircle } from "lucide-react";

interface Summary {
  totalAllotted: number; totalDistributed: number; totalExpended: number; balance: number;
  byCodeHead: Record<string, { allotted: number; distributed: number; expended: number }>;
  byUnit: Record<string, { allotted: number; expended: number }>;
}

export default function FundsSummaryPage() {
  const [data, setData] = useState<Summary | null>(null);

  useEffect(() => {
    fetch("/api/funds/summary").then(r => r.json()).then(setData);
  }, []);

  if (!data) return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>;

  const codeHeadChart = Object.entries(data.byCodeHead).map(([name, v]) => ({
    name: name.length > 20 ? name.slice(0, 20) + "…" : name,
    Allotted: v.allotted, Distributed: v.distributed, Expended: v.expended,
  }));

  const unitChart = Object.entries(data.byUnit).map(([name, v]) => ({
    name, Allotted: v.allotted, Expended: v.expended,
  }));

  const exportData = Object.entries(data.byCodeHead).map(([ch, v]) => ({
    "Code Head": ch, "Allotted (₹)": v.allotted, "Distributed (₹)": v.distributed, "Expended (₹)": v.expended, "Balance (₹)": v.allotted - v.expended,
  }));

  const StatBox = ({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) => (
    <div className={`rounded-xl border p-4 ${color}`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-60">{label}</p>
        <Icon size={16} className="opacity-50" />
      </div>
      <p className="text-2xl font-bold">₹{value.toLocaleString()}</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="Funds Summary" subtitle="Analytics dashboard for fund management">
        <ExportMenu filename="funds-summary" data={exportData} />
      </PageHeader>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatBox label="Total Allotted" value={data.totalAllotted} icon={Wallet} color="border-blue-200 bg-blue-50 text-blue-700" />
        <StatBox label="Distributed" value={data.totalDistributed} icon={TrendingUp} color="border-purple-200 bg-purple-50 text-purple-700" />
        <StatBox label="Expended" value={data.totalExpended} icon={TrendingDown} color="border-red-200 bg-red-50 text-red-700" />
        <StatBox label="Balance" value={data.balance} icon={AlertCircle} color="border-green-200 bg-green-50 text-green-700" />
      </div>

      {/* Code Head chart */}
      {codeHeadChart.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-4">Funds by Code Head</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={codeHeadChart} margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: unknown) => typeof v === "number" ? `₹${v.toLocaleString()}` : String(v)} contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
              <Legend />
              <Bar dataKey="Allotted" fill="#3b82f6" radius={[3,3,0,0]} />
              <Bar dataKey="Distributed" fill="#8b5cf6" radius={[3,3,0,0]} />
              <Bar dataKey="Expended" fill="#ef4444" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Unit-wise chart */}
      {unitChart.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-4">Unit-wise Allotted vs Expended</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={unitChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: unknown) => typeof v === "number" ? `₹${v.toLocaleString()}` : String(v)} contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
              <Legend />
              <Bar dataKey="Allotted" fill="#3b82f6" radius={[3,3,0,0]} />
              <Bar dataKey="Expended" fill="#ef4444" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Code Head table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
          <p className="text-sm font-semibold text-slate-700">Summary of Funds Distributed to Units</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Category / Code Head","Allotted (₹)","Distributed (₹)","Expended (₹)","Balance (₹)"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.entries(data.byCodeHead).length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No data</td></tr>}
              {Object.entries(data.byCodeHead).map(([ch, v]) => (
                <tr key={ch} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{ch}</td>
                  <td className="px-4 py-3 text-blue-700 font-semibold">₹{v.allotted.toLocaleString()}</td>
                  <td className="px-4 py-3 text-purple-700 font-semibold">₹{v.distributed.toLocaleString()}</td>
                  <td className="px-4 py-3 text-red-600 font-semibold">₹{v.expended.toLocaleString()}</td>
                  <td className="px-4 py-3 font-bold text-green-700">₹{(v.allotted - v.expended).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
