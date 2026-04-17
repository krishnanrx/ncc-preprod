"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { CheckCircle } from "lucide-react";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";

export default function PlaceCHTDemandPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    indentNo: "", vehicleType: "", dateRequired: "", timeRequired: "",
    locationFrom: "", destination: "", duration: "", demandFor: "",
    demandType: "Personnel", purpose: "", reason: "",
    expectedExpenditure: "", budgetHead: "", name: "", appointment: "",
  });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/cht-demands", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, dateRequired: new Date(form.dateRequired), expectedExpenditure: parseFloat(form.expectedExpenditure) || 0, status: "Pending" }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => router.push("/movement/cht-demand-status"), 1500);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle size={32} className="text-green-600" /></div>
      <p className="text-slate-800 font-semibold text-lg">CHT Demand Submitted</p>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <PageHeader title="Place CHT Demand" subtitle="Vehicle request form" />
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className={lbl}>Indent No *</label><input required value={form.indentNo} onChange={e => set("indentNo", e.target.value)} placeholder="IND/2026/001" className={inp} /></div>
          <div><label className={lbl}>Vehicle Type *</label>
            <select required value={form.vehicleType} onChange={e => set("vehicleType", e.target.value)} className={inp}>
              <option value="">Select Vehicle</option>
              {["Bolero","Gypsy","Tata 407","Bus","Ambulance","Other"].map(v => <option key={v}>{v}</option>)}
            </select>
          </div>
          <div><label className={lbl}>Date Required *</label><input required type="date" value={form.dateRequired} onChange={e => set("dateRequired", e.target.value)} className={inp} /></div>
          <div><label className={lbl}>Time *</label><input required type="time" value={form.timeRequired} onChange={e => set("timeRequired", e.target.value)} className={inp} /></div>
          <div><label className={lbl}>Location (From) *</label><input required value={form.locationFrom} onChange={e => set("locationFrom", e.target.value)} placeholder="Starting location" className={inp} /></div>
          <div><label className={lbl}>Destination *</label><input required value={form.destination} onChange={e => set("destination", e.target.value)} placeholder="Destination" className={inp} /></div>
          <div><label className={lbl}>Duration *</label><input required value={form.duration} onChange={e => set("duration", e.target.value)} placeholder="e.g. 4 hours" className={inp} /></div>
          <div><label className={lbl}>Demand For *</label><input required value={form.demandFor} onChange={e => set("demandFor", e.target.value)} placeholder="e.g. Gp Cdr" className={inp} /></div>
          <div><label className={lbl}>Demand Type *</label>
            <select required value={form.demandType} onChange={e => set("demandType", e.target.value)} className={inp}>
              {["Personnel","Stores","Medical","Administrative","Other"].map(v => <option key={v}>{v}</option>)}
            </select>
          </div>
          <div><label className={lbl}>Budget Head *</label><input required value={form.budgetHead} onChange={e => set("budgetHead", e.target.value)} className={inp} /></div>
          <div><label className={lbl}>Expected Expenditure (₹) *</label><input required type="number" value={form.expectedExpenditure} onChange={e => set("expectedExpenditure", e.target.value)} placeholder="0.00" className={inp} /></div>
          <div><label className={lbl}>Name *</label><input required value={form.name} onChange={e => set("name", e.target.value)} className={inp} /></div>
          <div><label className={lbl}>Appointment *</label><input required value={form.appointment} onChange={e => set("appointment", e.target.value)} placeholder="e.g. Capt" className={inp} /></div>
          <div className="sm:col-span-2"><label className={lbl}>Purpose *</label><textarea required value={form.purpose} onChange={e => set("purpose", e.target.value)} rows={2} className={inp + " resize-none"} /></div>
          <div className="sm:col-span-2"><label className={lbl}>Reason *</label><textarea required value={form.reason} onChange={e => set("reason", e.target.value)} rows={2} className={inp + " resize-none"} /></div>
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm">
          {loading ? "Submitting..." : "Submit Query"}
        </button>
      </form>
    </div>
  );
}
