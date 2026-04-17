"use client";
import { useEffect, useState } from "react";
import { Trash2, Pencil, PlusCircle, CheckCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";

interface VehicleType { id: string; code: string; name: string; category: string; active: boolean }

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const CATEGORIES = ["General", "Heavy", "Light", "Two Wheeler", "Special Purpose"];
const EMPTY = { code: "", name: "", category: "General", active: true };

export default function VehicleTypesPage() {
  const [list, setList] = useState<VehicleType[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const fetchList = () => fetch("/api/master/vehicle-types").then(r => r.json()).then(j => setList(j.data ?? []));
  useEffect(() => { fetchList(); }, []);
  const set = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    if (editId) {
      await fetch(`/api/master/vehicle-types/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    } else {
      await fetch("/api/master/vehicle-types", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    }
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); setEditId(null); setForm({ ...EMPTY }); fetchList(); }, 1200);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this vehicle type?")) return;
    await fetch(`/api/master/vehicle-types/${id}`, { method: "DELETE" });
    fetchList();
  };

  const startEdit = (v: VehicleType) => {
    setForm({ code: v.code, name: v.name, category: v.category, active: v.active });
    setEditId(v.id); setShowForm(true);
  };

  const exportData = list.map(v => ({ Code: v.code, Name: v.name, Category: v.category, Active: v.active ? "Yes" : "No" }));

  return (
    <div>
      <PageHeader title="Vehicle Types" subtitle="Manage vehicle type classifications">
        <ExportMenu filename="vehicle-types" data={exportData} />
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ ...EMPTY }); }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          <PlusCircle size={14} /> Add Type
        </button>
      </PageHeader>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm max-w-lg">
          {success ? (
            <div className="flex items-center gap-2 text-green-600 py-2"><CheckCircle size={18} /> Saved</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={lbl}>Code *</label>
                  <input required value={form.code} onChange={e => set("code", e.target.value.toUpperCase())}
                    placeholder="e.g. BOLERO" className={inp} />
                </div>
                <div>
                  <label className={lbl}>Name *</label>
                  <input required value={form.name} onChange={e => set("name", e.target.value)}
                    placeholder="e.g. Mahindra Bolero" className={inp} />
                </div>
                <div>
                  <label className={lbl}>Category</label>
                  <select value={form.category} onChange={e => set("category", e.target.value)} className={inp}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={form.active} onChange={e => set("active", e.target.checked)} className="rounded" />
                    Active
                  </label>
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">
                  {loading ? "Saving..." : "Save"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-sm">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Code", "Name", "Category", "Status", "Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">No vehicle types found</td></tr>
              )}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-blue-700">{row.code}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
                  <td className="px-4 py-3 text-slate-600">{row.category}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${row.active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                      {row.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => startEdit(row)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Pencil size={13} /></button>
                      <button onClick={() => handleDelete(row.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><Trash2 size={13} /></button>
                    </div>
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
