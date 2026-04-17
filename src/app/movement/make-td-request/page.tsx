"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { MapPin, Calendar, FileText, CheckCircle } from "lucide-react";
import { useUnits, useTRRules } from "@/lib/useMaster";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const card = "bg-white border border-slate-200 rounded-xl p-5 mb-4 shadow-sm";

export default function MakeTDRequestPage() {
  const router = useRouter();
  const units = useUnits();
  const trRules = useTRRules();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    name: "", appointment: "", fromUnit: "", toUnit: "", trRule: "",
    dateFrom: "", dateTo: "", fnAn: "FN", purpose: "", ownArrangements: "No",
  });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/td-requisitions", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, appointment: form.appointment, fromUnit: form.fromUnit, toUnit: form.toUnit, trRule: form.trRule, dateFrom: new Date(form.dateFrom), dateTo: new Date(form.dateTo), purpose: form.purpose, status: "Pending", cdrStatus: "Pending" }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => router.push("/movement/td-requisitions"), 1500);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
        <CheckCircle size={32} className="text-green-600" />
      </div>
      <p className="text-slate-800 font-semibold text-lg">TD Request Submitted</p>
      <p className="text-slate-500 text-sm">Redirecting to dashboard...</p>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <PageHeader title="Make TD Request" subtitle="Submit a new Temporary Duty request" />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={card}>
          <div className="flex items-center gap-2 mb-4"><MapPin size={15} className="text-blue-600" /><p className="text-sm font-semibold text-slate-700">Location</p></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Name *</label><input required value={form.name} onChange={e => set("name", e.target.value)} placeholder="Full Name" className={inp} /></div>
            <div><label className={lbl}>Appointment *</label><input required value={form.appointment} onChange={e => set("appointment", e.target.value)} placeholder="e.g. Capt" className={inp} /></div>
            <div><label className={lbl}>From Unit *</label>
              <select required value={form.fromUnit} onChange={e => set("fromUnit", e.target.value)} className={inp}>
                <option value="">Select Unit</option>
                {units.map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div><label className={lbl}>To Unit *</label>
              <select required value={form.toUnit} onChange={e => set("toUnit", e.target.value)} className={inp}>
                <option value="">Select Unit</option>
                {units.map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2"><label className={lbl}>TR Rule *</label>
              <select required value={form.trRule} onChange={e => set("trRule", e.target.value)} className={inp}>
                <option value="">Select TR Rule</option>
                {trRules.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className={card}>
          <div className="flex items-center gap-2 mb-4"><Calendar size={15} className="text-blue-600" /><p className="text-sm font-semibold text-slate-700">Date</p></div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label className={lbl}>Date From *</label><input required type="date" value={form.dateFrom} onChange={e => set("dateFrom", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Date To *</label><input required type="date" value={form.dateTo} onChange={e => set("dateTo", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>FN / AN</label><select value={form.fnAn} onChange={e => set("fnAn", e.target.value)} className={inp}><option>FN</option><option>AN</option></select></div>
          </div>
        </div>
        <div className={card}>
          <div className="flex items-center gap-2 mb-4"><FileText size={15} className="text-blue-600" /><p className="text-sm font-semibold text-slate-700">Misc</p></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2"><label className={lbl}>Purpose *</label><textarea required value={form.purpose} onChange={e => set("purpose", e.target.value)} placeholder="State purpose of travel" rows={3} className={inp + " resize-none"} /></div>
            <div><label className={lbl}>Travel Under Own Arrangements</label><select value={form.ownArrangements} onChange={e => set("ownArrangements", e.target.value)} className={inp}><option>No</option><option>Yes</option></select></div>
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm">
          {loading ? "Submitting..." : "Submit Query"}
        </button>
      </form>
    </div>
  );
}
