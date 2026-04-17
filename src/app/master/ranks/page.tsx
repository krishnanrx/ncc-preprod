"use client";
import { useEffect, useState } from "react";
import { Trash2, Pencil, PlusCircle, CheckCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";

interface Rank { id: string; code: string; name: string; category: string; order: number; active: boolean }
const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const CATS = ["Officer","JCO","OR","Civilian"];
const EMPTY = { code: "", name: "", category: CATS[0], order: 0, active: true };

export default function RanksPage() {
  const [list, setList] = useState<Rank[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const fetchList = () => fetch("/api/master/ranks").then(r => r.json()).then(j => setList(j.data));
  useEffect(() => { fetchList(); }, []);
  const set = (k: string, v: string | number | boolean) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const payload = { ...form, order: +form.order };
    if (editId) await fetch(`/api/master/ranks/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    else await fetch("/api/master/ranks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); setEditId(null); setForm({ ...EMPTY }); fetchList(); }, 1200);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete?")) return;
    await fetch(`/api/master/ranks/${id}`, { method: "DELETE" }); fetchList();
  };

  const startEdit = (r: Rank) => { setForm({ code: r.code, name: r.name, category: r.category, order: r.order, active: r.active }); setEditId(r.id); setShowForm(true); };
  const exportData = list.map(r => ({ Code: r.code, Name: r.name, Category: r.category, Order: r.order, Active: r.active ? "Yes" : "No" }));

  return (
    <div>
      <PageHeader title="Ranks Master" subtitle="Military rank reference">
        <ExportMenu filename="ranks" data={exportData} />
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ ...EMPTY }); }} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm"><PlusCircle size={14} /> Add Rank</button>
      </PageHeader>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm max-w-lg">
          {success ? <div className="flex items-center gap-2 text-green-600 py-2"><CheckCircle size={18} /> Saved</div> : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={lbl}>Code *</label><input required value={form.code} onChange={e => set("code", e.target.value)} placeholder="e.g. COL" className={inp} /></div>
                <div><label className={lbl}>Name *</label><input required value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Colonel" className={inp} /></div>
                <div><label className={lbl}>Category *</label><select required value={form.category} onChange={e => set("category", e.target.value)} className={inp}>{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
                <div><label className={lbl}>Order</label><input type="number" value={form.order} onChange={e => set("order", e.target.value)} className={inp} /></div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"><input type="checkbox" checked={form.active} onChange={e => set("active", e.target.checked)} className="rounded" /> Active</label>
              <div className="flex gap-3"><button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">{loading ? "Saving..." : "Save"}</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-sm">Cancel</button></div>
            </form>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-200 bg-slate-50">{["Code","Name","Category","Order","Active","Actions"].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No ranks found</td></tr>}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-blue-700">{row.code}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">{row.category}</span></td>
                  <td className="px-4 py-3 text-center text-slate-600">{row.order}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${row.active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>{row.active ? "Active" : "Inactive"}</span></td>
                  <td className="px-4 py-3"><div className="flex gap-1.5"><button onClick={() => startEdit(row)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Pencil size={13} /></button><button onClick={() => handleDelete(row.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><Trash2 size={13} /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
