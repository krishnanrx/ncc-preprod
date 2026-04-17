"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

interface Camp {
  id: string; campType: string; catcNo: string; location: string;
  govtCadets: number; sfCadets: number; fsfsCadets: number;
  govtAno: number; sfAno: number; fsfsAno: number;
  dateFrom: string; dateTo: string; status: string;
}

// Simulated authorized strength data
const AUTH = { JD: 120, JW: 80, SD: 100, SW: 60 };

export default function CATCStatePage() {
  const [camps, setCamps] = useState<Camp[]>([]);

  useEffect(() => {
    fetch("/api/camps").then(r => r.json()).then(j => setCamps(j.data));
  }, []);

  const totalGovt = camps.reduce((s, c) => s + c.govtCadets, 0);
  const totalSF = camps.reduce((s, c) => s + c.sfCadets, 0);
  const totalFSFS = camps.reduce((s, c) => s + c.fsfsCadets, 0);
  const totalCadets = totalGovt + totalSF + totalFSFS;

  const completed = camps.filter(c => c.status === "Completed");
  const doneGovt = completed.reduce((s, c) => s + c.govtCadets, 0);
  const doneSF = completed.reduce((s, c) => s + c.sfCadets, 0);
  const doneFSFS = completed.reduce((s, c) => s + c.fsfsCadets, 0);
  const doneCadets = doneGovt + doneSF + doneFSFS;

  const eligible = totalCadets;
  const done = doneCadets;
  const balance = Math.max(0, eligible - done);

  const catcStateData = [
    { name: "JD", Eligible: AUTH.JD, Done: Math.round(doneGovt * 0.5), Balance: Math.max(0, AUTH.JD - Math.round(doneGovt * 0.5)) },
    { name: "JW", Eligible: AUTH.JW, Done: Math.round(doneGovt * 0.3), Balance: Math.max(0, AUTH.JW - Math.round(doneGovt * 0.3)) },
    { name: "SD", Eligible: AUTH.SD, Done: Math.round(doneSF * 0.5), Balance: Math.max(0, AUTH.SD - Math.round(doneSF * 0.5)) },
    { name: "SW", Eligible: AUTH.SW, Done: Math.round(doneSF * 0.3), Balance: Math.max(0, AUTH.SW - Math.round(doneSF * 0.3)) },
  ];

  const StatBox = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div className={`rounded-xl border p-4 ${color}`}>
      <p className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="CATC State" subtitle="Detailed analytics on cadet training state" />

      {/* Auth Strength */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm">
        <p className="text-sm font-semibold text-slate-700 mb-3">Authorized Strength</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(AUTH).map(([k, v]) => (
            <div key={k} className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
              <p className="text-xs font-semibold text-slate-500 uppercase">{k}</p>
              <p className="text-xl font-bold text-slate-700">{v}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Enrolled Strength */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm">
        <p className="text-sm font-semibold text-slate-700 mb-3">Enrolled Strength by Category</p>
        <div className="grid grid-cols-3 gap-3">
          <StatBox label="Govt Cadets" value={totalGovt} color="border-blue-200 bg-blue-50 text-blue-700" />
          <StatBox label="SF Cadets" value={totalSF} color="border-purple-200 bg-purple-50 text-purple-700" />
          <StatBox label="FSFS Cadets" value={totalFSFS} color="border-orange-200 bg-orange-50 text-orange-700" />
        </div>
      </div>

      {/* CATC State Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatBox label="Eligible" value={eligible} color="border-blue-200 bg-blue-50 text-blue-700" />
        <StatBox label="Done" value={done} color="border-green-200 bg-green-50 text-green-700" />
        <StatBox label="Balance" value={balance} color="border-yellow-200 bg-yellow-50 text-yellow-700" />
      </div>

      {/* Chart */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm">
        <p className="text-sm font-semibold text-slate-700 mb-4">CATC State by Wing (JD / JW / SD / SW)</p>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={catcStateData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
            <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
            <Legend />
            <Bar dataKey="Eligible" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Done" fill="#22c55e" radius={[3, 3, 0, 0]} />
            <Bar dataKey="Balance" fill="#f59e0b" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Camp-wise table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
          <p className="text-sm font-semibold text-slate-700">Camp-wise Breakdown</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["CATC No","Type","Location","Date Range","Govt","SF","FSFS","Total","Status"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {camps.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-slate-400">No camps found</td></tr>}
              {camps.map(c => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{c.catcNo}</td>
                  <td className="px-4 py-3 text-slate-600">{c.campType}</td>
                  <td className="px-4 py-3 text-slate-600">{c.location}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(c.dateFrom).toLocaleDateString()} – {new Date(c.dateTo).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{c.govtCadets}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{c.sfCadets}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{c.fsfsCadets}</td>
                  <td className="px-4 py-3 text-center font-semibold text-blue-600">{c.govtCadets + c.sfCadets + c.fsfsCadets}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === "Completed" ? "bg-green-100 text-green-700" : c.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-yellow-100 text-yellow-700"}`}>{c.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
