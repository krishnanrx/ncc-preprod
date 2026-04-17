"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import { CheckCircle, PlusCircle } from "lucide-react";
import { useCodeHeads } from "@/lib/useMaster";

interface Allotment { id: string; codeHead: string; dateAllotted: string; amount: number; remarks?: string; createdBy: string }

export default function AddFundsPage() {
  const codeHeads = useCodeHeads();
  const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
  const lbl = "block text-xs font-medium text-slate-600 mb-1";
  const [list, setList] = useState<Allotment[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ codeHead: "", dateAllotted: "", amount: "", remarks: "" });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchList = () => fetch("/api/funds/allotments").then(r => r.json()).then(j => setList(j.data ?? []));
  useEffect(() => { fetchList(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/funds/allotments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codeHead: form.codeHead, dateAllotted: form.dateAllotted, amount: parseFloat(form.amount), remarks: form.remarks || null }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); setForm({ codeHead: "", dateAllotted: "", amount: "", remarks: "" }); fetchList(); }, 1200);
  };

  const exportData = list.map(r => ({ "Code Head": r.codeHead, "Date Allotted": new Date(r.dateAllotted).toLocaleDateString(), "Amount (₹)": r.amount, "Remarks": r.remarks ?? "", "Created By": r.createdBy }));

  return (
    <div>
      <PageHeader title="Add Funds (HQ)" subtitle="Record funds received from Directorate HQ">
        <ExportMenu filename="fund-allotments" data={exportData} />
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          <PlusCircle size={14} /> Add Funds
        </button>
      </PageHeader>

      {/* Form */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm max-w-lg">
          {success ? (
            <div className="flex flex-col items-center py-4 gap-3">
              <CheckCircle size={32} className="text-green-500" />
              <p className="text-slate-700 font-medium">Funds recorded successfully</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className={lbl}>Code Head *</label>
                <select required value={form.codeHead} onChange={e => set("codeHead", e.target.value)} className={inp}>
                  <option value="">Select Code Head</option>
                  {codeHeads.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={lbl}>Date Allotted *</label>
                  <input required type="date" value={form.dateAllotted} onChange={e => set("dateAllotted", e.target.value)} className={inp} />
                </div>
                <div>
                  <label className={lbl}>Amount Allotted (₹) *</label>
                  <input required type="number" min="0" step="0.01" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00" className={inp} />
                </div>
              </div>
              <div>
                <label className={lbl}>Remarks</label>
                <textarea value={form.remarks} onChange={e => set("remarks", e.target.value)} rows={2} className={inp + " resize-none"} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">
                  {loading ? "Saving..." : "Submit Query"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-sm">Cancel</button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Funds List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-700">Funds List</p>
          <p className="text-xs text-slate-400">{list.length} entries</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Code Head","Date Allotted","Amount (₹)","Remarks","Created By"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">No fund entries yet</td></tr>}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{row.codeHead}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{new Date(row.dateAllotted).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-semibold text-green-700">₹{row.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-[200px] truncate">{row.remarks ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-500">{row.createdBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
