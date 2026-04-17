"use client";
import { useEffect, useState } from "react";
import { Trash2, Pencil, PlusCircle, CheckCircle, Tent, Users, Calendar } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

interface Camp {
  id: string; campType: string; catcNo: string; location: string; campNrs?: string;
  govtCadets: number; sfCadets: number; fsfsCadets: number;
  govtAno: number; sfAno: number; fsfsAno: number;
  dateFrom: string; dateTo: string; details?: string; status: string;
}

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";

const EMPTY = { campType: "CATC", catcNo: "", location: "", campNrs: "", govtCadets: 0, sfCadets: 0, fsfsCadets: 0, govtAno: 0, sfAno: 0, fsfsAno: 0, dateFrom: "", dateTo: "", details: "", status: "Upcoming" };

export default function PlanCampPage() {
  const [camps, setCamps] = useState<Camp[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const fetchCamps = () => fetch("/api/camps").then(r => r.json()).then(j => setCamps(j.data ?? []));
  useEffect(() => { fetchCamps(); }, []);

  const set = (k: string, v: string | number) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const payload = { ...form, dateFrom: new Date(form.dateFrom), dateTo: new Date(form.dateTo), govtCadets: +form.govtCadets, sfCadets: +form.sfCadets, fsfsCadets: +form.fsfsCadets, govtAno: +form.govtAno, sfAno: +form.sfAno, fsfsAno: +form.fsfsAno };
    if (editId) {
      await fetch(`/api/camps/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    } else {
      await fetch("/api/camps", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    }
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); setEditId(null); setForm({ ...EMPTY }); fetchCamps(); }, 1200);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this camp?")) return;
    await fetch(`/api/camps/${id}`, { method: "DELETE" });
    fetchCamps();
  };

  const startEdit = (c: Camp) => {
    setForm({ campType: c.campType, catcNo: c.catcNo, location: c.location, campNrs: c.campNrs ?? "", govtCadets: c.govtCadets, sfCadets: c.sfCadets, fsfsCadets: c.fsfsCadets, govtAno: c.govtAno, sfAno: c.sfAno, fsfsAno: c.fsfsAno, dateFrom: c.dateFrom.slice(0, 10), dateTo: c.dateTo.slice(0, 10), details: c.details ?? "", status: c.status });
    setEditId(c.id); setShowForm(true);
  };

  const upcoming = camps.filter(c => c.status === "Upcoming");
  const current = camps.filter(c => c.status === "Active" || c.status === "Completed");

  const CampCard = ({ c }: { c: Camp }) => (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="font-semibold text-slate-800">{c.campType} — {c.catcNo}</p>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1"><Calendar size={11} /> {new Date(c.dateFrom).toLocaleDateString()} – {new Date(c.dateTo).toLocaleDateString()}</p>
          <p className="text-xs text-slate-500 mt-0.5">{c.location}</p>
        </div>
        <StatusBadge status={c.status} />
      </div>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[["Govt", c.govtCadets], ["SF", c.sfCadets], ["FSFS", c.fsfsCadets]].map(([l, v]) => (
          <div key={l as string} className="bg-slate-50 rounded-lg p-2 text-center border border-slate-100">
            <p className="text-xs text-slate-500">{l}</p>
            <p className="text-sm font-bold text-slate-700">{v}</p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 text-xs text-slate-500 mb-3">
        <Users size={12} /> ANO: Govt {c.govtAno} | SF {c.sfAno} | FSFS {c.fsfsAno}
      </div>
      <div className="flex gap-2">
        <button onClick={() => startEdit(c)} className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium"><Pencil size={12} /> Update</button>
        <button onClick={() => handleDelete(c.id)} className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 text-xs font-medium"><Trash2 size={12} /> Delete</button>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader title="Plan a Camp" subtitle="Manage upcoming and current camps">
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ ...EMPTY }); }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          <PlusCircle size={15} /> Add a Camp
        </button>
      </PageHeader>

      {/* Upcoming */}
      <div className="mb-6">
        <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><Tent size={15} className="text-blue-600" /> Upcoming Camps ({upcoming.length})</p>
        {upcoming.length === 0 ? <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 shadow-sm">No upcoming camps</div> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{upcoming.map(c => <CampCard key={c.id} c={c} />)}</div>
        )}
      </div>

      {/* Current / Completed */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2"><CheckCircle size={15} className="text-green-600" /> Current / Completed Camps ({current.length})</p>
        {current.length === 0 ? <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 shadow-sm">No current or completed camps</div> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{current.map(c => <CampCard key={c.id} c={c} />)}</div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-lg shadow-xl my-4">
            <h2 className="text-slate-800 font-bold mb-4">{editId ? "Update Camp" : "Add a Camp"}</h2>
            {success ? (
              <div className="flex flex-col items-center py-6 gap-3">
                <CheckCircle size={36} className="text-green-500" />
                <p className="text-slate-700 font-medium">Saved successfully</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={lbl}>Camp Type *</label>
                    <select required value={form.campType} onChange={e => set("campType", e.target.value)} className={inp}>
                      {["ATC","CATC","RDC","TSC","NIC","Other"].map(v => <option key={v}>{v}</option>)}
                    </select>
                  </div>
                  <div><label className={lbl}>CATC No *</label><input required value={form.catcNo} onChange={e => set("catcNo", e.target.value)} placeholder="e.g. CATC-01/2026" className={inp} /></div>
                  <div><label className={lbl}>Camp Location *</label><input required value={form.location} onChange={e => set("location", e.target.value)} className={inp} /></div>
                  <div><label className={lbl}>Camp NRS</label><input value={form.campNrs} onChange={e => set("campNrs", e.target.value)} className={inp} /></div>
                  <div><label className={lbl}>Date From *</label><input required type="date" value={form.dateFrom} onChange={e => set("dateFrom", e.target.value)} className={inp} /></div>
                  <div><label className={lbl}>Date To *</label><input required type="date" value={form.dateTo} onChange={e => set("dateTo", e.target.value)} className={inp} /></div>
                </div>
                <p className="text-xs font-semibold text-slate-600 pt-1">Cadet Strength</p>
                <div className="grid grid-cols-3 gap-3">
                  <div><label className={lbl}>Govt Cadets</label><input type="number" min="0" value={form.govtCadets} onChange={e => set("govtCadets", e.target.value)} className={inp} /></div>
                  <div><label className={lbl}>SF Cadets</label><input type="number" min="0" value={form.sfCadets} onChange={e => set("sfCadets", e.target.value)} className={inp} /></div>
                  <div><label className={lbl}>FSFS Cadets</label><input type="number" min="0" value={form.fsfsCadets} onChange={e => set("fsfsCadets", e.target.value)} className={inp} /></div>
                </div>
                <p className="text-xs font-semibold text-slate-600 pt-1">ANO Counts</p>
                <div className="grid grid-cols-3 gap-3">
                  <div><label className={lbl}>Govt ANO</label><input type="number" min="0" value={form.govtAno} onChange={e => set("govtAno", e.target.value)} className={inp} /></div>
                  <div><label className={lbl}>SF ANO</label><input type="number" min="0" value={form.sfAno} onChange={e => set("sfAno", e.target.value)} className={inp} /></div>
                  <div><label className={lbl}>FSFS ANO</label><input type="number" min="0" value={form.fsfsAno} onChange={e => set("fsfsAno", e.target.value)} className={inp} /></div>
                </div>
                <div><label className={lbl}>Status</label>
                  <select value={form.status} onChange={e => set("status", e.target.value)} className={inp}>
                    {["Upcoming","Active","Completed"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Camp Details</label><textarea value={form.details} onChange={e => set("details", e.target.value)} rows={2} className={inp + " resize-none"} /></div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-medium">{loading ? "Saving..." : "Submit Query"}</button>
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-lg py-2.5 text-sm">Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
