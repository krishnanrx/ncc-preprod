"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { CheckCircle } from "lucide-react";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";

export default function AddInstitutionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    unit: "", group: "", name: "", type: "Govt",
    latitude: "", longitude: "",
    govtVacancy: "0", sfVacancy: "0", fsfsVacancy: "0", totalVacancy: "0",
  });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/institutions", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        unit: form.unit, group: form.group || null, name: form.name, type: form.type,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
        govtVacancy: +form.govtVacancy, sfVacancy: +form.sfVacancy,
        fsfsVacancy: +form.fsfsVacancy, totalVacancy: +form.totalVacancy,
      }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => router.push("/institution/list"), 1500);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle size={32} className="text-green-600" /></div>
      <p className="text-slate-800 font-semibold text-lg">Institution Added</p>
    </div>
  );

  return (
    <div className="max-w-xl">
      <PageHeader title="Add Educational Institution" subtitle="Register a new institution" />
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className={lbl}>Unit *</label><input required value={form.unit} onChange={e => set("unit", e.target.value)} placeholder="e.g. 1 NCC BN" className={inp} /></div>
          <div><label className={lbl}>Group</label><input value={form.group} onChange={e => set("group", e.target.value)} placeholder="e.g. Kovai Group" className={inp} /></div>
          <div className="sm:col-span-2"><label className={lbl}>Institute Name *</label><input required value={form.name} onChange={e => set("name", e.target.value)} placeholder="Full institution name" className={inp} /></div>
          <div><label className={lbl}>Institute Type *</label>
            <select required value={form.type} onChange={e => set("type", e.target.value)} className={inp}>
              {["Govt","SF","FSFS","Aided","Private","Other"].map(v => <option key={v}>{v}</option>)}
            </select>
          </div>
          <div><label className={lbl}>Latitude</label><input type="number" step="any" value={form.latitude} onChange={e => set("latitude", e.target.value)} placeholder="e.g. 11.0168" className={inp} /></div>
          <div><label className={lbl}>Longitude</label><input type="number" step="any" value={form.longitude} onChange={e => set("longitude", e.target.value)} placeholder="e.g. 76.9558" className={inp} /></div>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-2">Vacancy</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><label className={lbl}>Total</label><input type="number" min="0" value={form.totalVacancy} onChange={e => set("totalVacancy", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Govt</label><input type="number" min="0" value={form.govtVacancy} onChange={e => set("govtVacancy", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>SF</label><input type="number" min="0" value={form.sfVacancy} onChange={e => set("sfVacancy", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>FSFS</label><input type="number" min="0" value={form.fsfsVacancy} onChange={e => set("fsfsVacancy", e.target.value)} className={inp} /></div>
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm">
          {loading ? "Adding..." : "Add"}
        </button>
      </form>
    </div>
  );
}
