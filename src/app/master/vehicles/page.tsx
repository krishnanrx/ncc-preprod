"use client";
import { useEffect, useState } from "react";
import { Trash2, Pencil, PlusCircle, CheckCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";

interface Vehicle { id: string; baNumber: string; type: string; make: string; model: string; unit: string; authKmpl: number; annualAuth: number; kmRunCY: number; totalKmRun: number; status: string }
const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const VEH_TYPES = ["Mahindra Bolero","Gypsy","Tata 407","Bus","Ambulance","Motorcycle","Other"];
const UNITS = ["1 NCC BN","2 NCC BN","3 NCC BN","4 NCC BN","5 NCC BN","Naval Unit","Air Sqn","GHQ"];
const EMPTY = { baNumber: "", type: VEH_TYPES[0], make: "", model: "", unit: UNITS[0], authKmpl: 12, annualAuth: 12000, kmRunCY: 0, totalKmRun: 0, status: "Active" };

export default function VehiclesPage() {
  const [list, setList] = useState<Vehicle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const fetchList = () => fetch("/api/master/vehicles").then(r => r.json()).then(j => setList(j.data));
  useEffect(() => { fetchList(); }, []);
  const set = (k: string, v: string | number) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const payload = { ...form, authKmpl: +form.authKmpl, annualAuth: +form.annualAuth, kmRunCY: +form.kmRunCY, totalKmRun: +form.totalKmRun };
    if (editId) await fetch(`/api/master/vehicles/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    else await fetch("/api/master/vehicles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); setEditId(null); setForm({ ...EMPTY }); fetchList(); }, 1200);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete?")) return;
    await fetch(`/api/master/vehicles/${id}`, { method: "DELETE" }); fetchList();
  };

  const startEdit = (v: Vehicle) => { setForm({ baNumber: v.baNumber, type: v.type, make: v.make, model: v.model, unit: v.unit, authKmpl: v.authKmpl, annualAuth: v.annualAuth, kmRunCY: v.kmRunCY, totalKmRun: v.totalKmRun, status: v.status }); setEditId(v.id); setShowForm(true); };
  const exportData = list.map(v => ({ "BA Number": v.baNumber, Type: v.type, Make: v.make, Model: v.model, Unit: v.unit, "Auth KMPL": v.authKmpl, "Annual Auth": v.annualAuth, "KM Run CY": v.kmRunCY, "Total KM": v.totalKmRun, Status: v.status }));

  return (
    <div>
      <PageHeader title="Vehicles Master" subtitle="Fleet management register">
        <ExportMenu filename="vehicles" data={exportData} />
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ ...EMPTY }); }} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm"><PlusCircle size={14} /> Add Vehicle</button>
      </PageHeader>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-sm max-w-2xl">
          {success ? <div className="flex items-center gap-2 text-green-600 py-2"><CheckCircle size={18} /> Saved</div> : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div><label className={lbl}>BA Number *</label><input required value={form.baNumber} onChange={e => set("baNumber", e.target.value.toUpperCase())} placeholder="BA-1234567" className={inp} /></div>
                <div><label className={lbl}>Type *</label><select required value={form.type} onChange={e => set("type", e.target.value)} className={inp}>{VEH_TYPES.map(v => <option key={v}>{v}</option>)}</select></div>
                <div><label className={lbl}>Make *</label><input required value={form.make} onChange={e => set("make", e.target.value)} placeholder="e.g. Mahindra" className={inp} /></div>
                <div><label className={lbl}>Model *</label><input required value={form.model} onChange={e => set("model", e.target.value)} placeholder="e.g. Bolero" className={inp} /></div>
                <div><label className={lbl}>Unit *</label><select required value={form.unit} onChange={e => set("unit", e.target.value)} className={inp}>{UNITS.map(u => <option key={u}>{u}</option>)}</select></div>
                <div><label className={lbl}>Auth KMPL</label><input type="number" step="0.1" value={form.authKmpl} onChange={e => set("authKmpl", e.target.value)} className={inp} /></div>
                <div><label className={lbl}>Annual Auth (KM)</label><input type="number" value={form.annualAuth} onChange={e => set("annualAuth", e.target.value)} className={inp} /></div>
                <div><label className={lbl}>KM Run CY</label><input type="number" value={form.kmRunCY} onChange={e => set("kmRunCY", e.target.value)} className={inp} /></div>
                <div><label className={lbl}>Total KM Run</label><input type="number" value={form.totalKmRun} onChange={e => set("totalKmRun", e.target.value)} className={inp} /></div>
                <div><label className={lbl}>Status</label><select value={form.status} onChange={e => set("status", e.target.value)} className={inp}>{["Active","Off Road","Condemned"].map(s => <option key={s}>{s}</option>)}</select></div>
              </div>
              <div className="flex gap-3"><button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">{loading ? "Saving..." : "Save"}</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-sm">Cancel</button></div>
            </form>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-200 bg-slate-50">{["BA Number","Type","Make / Model","Unit","Auth KMPL","Annual Auth","KM Run CY","Total KM","Status","Actions"].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={10} className="px-4 py-10 text-center text-slate-400">No vehicles found</td></tr>}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-blue-700 whitespace-nowrap">{row.baNumber}</td>
                  <td className="px-4 py-3 text-slate-700">{row.type}</td>
                  <td className="px-4 py-3 text-slate-600">{row.make} {row.model}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.unit}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{row.authKmpl}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{row.annualAuth.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{row.kmRunCY.toLocaleString()}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{row.totalKmRun.toLocaleString()}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${row.status === "Active" ? "bg-green-100 text-green-700" : row.status === "Off Road" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-600"}`}>{row.status}</span></td>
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
