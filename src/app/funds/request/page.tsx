"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import { CheckCircle, PlusCircle } from "lucide-react";
import { useUnits, useCodeHeads } from "@/lib/useMaster";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";

interface Demand { id: string; unit: string; codeHead: string; amount: number; purpose: string; status: string; createdAt: string }

export default function RequestFundsPage() {
  const units = useUnits();
  const codeHeads = useCodeHeads();
  const [list, setList] = useState<Demand[]>([]);
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ unit: "", codeHead: "", amount: "", purpose: "" });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchList = () => fetch(`/api/funds/demands?status=${filter}`).then(r => r.json()).then(j => setList(j.data ?? []));
  useEffect(() => { fetchList(); }, [filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/funds/demands", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unit: form.unit, codeHead: form.codeHead, amount: parseFloat(form.amount), purpose: form.purpose }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); fetchList(); }, 1200);
  };

  const exportData = list.map(r => ({ Unit: r.unit, "Code Head": r.codeHead, "Amount (₹)": r.amount, Purpose: r.purpose, Status: r.status }));

  return (
    <div>
      <PageHeader title="Request Funds" subtitle="Unit → HQ fund demand">
        <ExportMenu filename="fund-demands" data={exportData} />
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          <PlusCircle size={14} /> New Request
        </button>
      </PageHeader>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm max-w-lg">
          {success ? (
            <div className="flex flex-col items-center py-4 gap-3"><CheckCircle size={32} className="text-green-500" /><p className="text-slate-700 font-medium">Request submitted</p></div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={lbl}>Unit *</label>
                  <select required value={form.unit} onChange={e => set("unit", e.target.value)} className={inp}>
                    <option value="">Select Unit</option>
                    {units.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Code Head *</label>
                  <select required value={form.codeHead} onChange={e => set("codeHead", e.target.value)} className={inp}>
                    <option value="">Select Code Head</option>
                    {codeHeads.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Amount (₹) *</label>
                  <input required type="number" min="0" step="0.01" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00" className={inp} />
                </div>
              </div>
              <div><label className={lbl}>Purpose *</label>
                <textarea required value={form.purpose} onChange={e => set("purpose", e.target.value)} rows={2} className={inp + " resize-none"} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">Submit Query</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-sm">Cancel</button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
        <p className="text-sm font-semibold text-slate-700">Funds Demand List</p>
        <FilterTabs value={filter} onChange={setFilter} />
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Unit","Code Head","Amount (₹)","Purpose","Date","Status"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No fund demands</td></tr>}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.unit}</td>
                  <td className="px-4 py-3 text-slate-700 max-w-[160px] truncate">{row.codeHead}</td>
                  <td className="px-4 py-3 font-semibold text-blue-700">₹{row.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-[180px] truncate">{row.purpose}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.createdAt).toLocaleDateString()}</td>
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
