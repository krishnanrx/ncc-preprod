"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { CheckCircle } from "lucide-react";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";

interface Institution { id: string; name: string; unit: string }

export default function AddAnoCtoPage() {
  const router = useRouter();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    institutionId: "", category: "ANO", number: "", rank: "", name: "", mobile: "", unit: "",
  });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    fetch("/api/institutions").then(r => r.json()).then(j => setInstitutions(j.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/ano-ctos", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, mobile: form.mobile || null, unit: form.unit || null }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => router.push("/institution/ano-cto"), 1500);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle size={32} className="text-green-600" /></div>
      <p className="text-slate-800 font-semibold text-lg">ANO/CTO Added</p>
    </div>
  );

  return (
    <div className="max-w-xl">
      <PageHeader title="Add ANO / CTO" subtitle="Register a new ANO or CTO" />
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={lbl}>Institute *</label>
            <select required value={form.institutionId} onChange={e => set("institutionId", e.target.value)} className={inp}>
              <option value="">Select Institution</option>
              {institutions.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
            </select>
          </div>
          <div>
            <label className={lbl}>Category *</label>
            <select required value={form.category} onChange={e => set("category", e.target.value)} className={inp}>
              <option>ANO</option>
              <option>CTO</option>
            </select>
          </div>
          <div><label className={lbl}>Number *</label><input required value={form.number} onChange={e => set("number", e.target.value)} placeholder="e.g. IC-12345" className={inp} /></div>
          <div><label className={lbl}>Rank *</label><input required value={form.rank} onChange={e => set("rank", e.target.value)} placeholder="e.g. Capt" className={inp} /></div>
          <div><label className={lbl}>Name *</label><input required value={form.name} onChange={e => set("name", e.target.value)} placeholder="Full name" className={inp} /></div>
          <div><label className={lbl}>Mobile</label><input type="tel" value={form.mobile} onChange={e => set("mobile", e.target.value)} placeholder="10-digit mobile" className={inp} /></div>
          <div><label className={lbl}>Unit</label><input value={form.unit} onChange={e => set("unit", e.target.value)} placeholder="Unit name" className={inp} /></div>
        </div>
        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm">
          {loading ? "Adding..." : "Add"}
        </button>
      </form>
    </div>
  );
}
