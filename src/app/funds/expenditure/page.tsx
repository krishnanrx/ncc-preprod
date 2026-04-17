"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import { CheckCircle, PlusCircle } from "lucide-react";
import { useUnits, useCodeHeads } from "@/lib/useMaster";

interface Exp { id: string; unit: string; codeHead: string; date: string; amountSpent: number; typeOfBooking: string; itemsPurchased: string; enteredBy: string }

export default function FundExpenditurePage() {
  const units = useUnits();
  const codeHeads = useCodeHeads();
  const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
  const lbl = "block text-xs font-medium text-slate-600 mb-1";
  const BOOKING_TYPES = ["Cash","Cheque","NEFT","RTGS","Imprest","Other"];
  const [list, setList] = useState<Exp[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ unit: "", codeHead: "", date: "", amountSpent: "", typeOfBooking: "Cash", itemsPurchased: "" });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchList = () => fetch("/api/funds/expenditures").then(r => r.json()).then(j => setList(j.data));
  useEffect(() => { fetchList(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/funds/expenditures", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amountSpent: parseFloat(form.amountSpent) }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); fetchList(); }, 1200);
  };

  const exportData = list.map(r => ({ Date: new Date(r.date).toLocaleDateString(), "Code Head": r.codeHead, Unit: r.unit, "Amount (₹)": r.amountSpent, "Type of Booking": r.typeOfBooking, "Items Procured": r.itemsPurchased, "Entered By": r.enteredBy }));

  return (
    <div>
      <PageHeader title="Fund Expenditure" subtitle="Unit level expenditure tracking">
        <ExportMenu filename="fund-expenditure" data={exportData} />
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          <PlusCircle size={14} /> Add Expenditure
        </button>
      </PageHeader>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm max-w-lg">
          {success ? (
            <div className="flex flex-col items-center py-4 gap-3"><CheckCircle size={32} className="text-green-500" /><p className="text-slate-700 font-medium">Expenditure recorded</p></div>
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
                <div><label className={lbl}>Date *</label>
                  <input required type="date" value={form.date} onChange={e => set("date", e.target.value)} className={inp} />
                </div>
                <div><label className={lbl}>Amount Spent (₹) *</label>
                  <input required type="number" min="0" step="0.01" value={form.amountSpent} onChange={e => set("amountSpent", e.target.value)} placeholder="0.00" className={inp} />
                </div>
                <div><label className={lbl}>Type of Booking *</label>
                  <select required value={form.typeOfBooking} onChange={e => set("typeOfBooking", e.target.value)} className={inp}>
                    {BOOKING_TYPES.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div><label className={lbl}>Items Purchased *</label>
                <textarea required value={form.itemsPurchased} onChange={e => set("itemsPurchased", e.target.value)} rows={2} placeholder="List items purchased" className={inp + " resize-none"} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">Submit Query</button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-sm">Cancel</button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Expenditure List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-700">Expenditure List</p>
          <p className="text-xs text-slate-400">{list.length} entries</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Date","Code Head","Unit","Amount (₹)","Items Procured","Type","Entered By"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-400">No expenditure records</td></tr>}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{new Date(row.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-medium text-slate-800 max-w-[160px] truncate">{row.codeHead}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.unit}</td>
                  <td className="px-4 py-3 font-semibold text-red-600">₹{row.amountSpent.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-[200px] truncate">{row.itemsPurchased}</td>
                  <td className="px-4 py-3 text-slate-500">{row.typeOfBooking}</td>
                  <td className="px-4 py-3 text-slate-500">{row.enteredBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
