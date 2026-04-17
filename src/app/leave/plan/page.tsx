"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import { PlusCircle, Pencil, Trash2, CheckCircle } from "lucide-react";
import { useUnits } from "@/lib/useMaster";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const sel = inp + " cursor-pointer";
const LEAVE_TYPES = ["AL", "CL", "RH", "ML", "PL", "SL"];

interface Plan { id: string; officerName: string; unit: string; leaveType: string; choiceNo: number; dateFrom: string; dateTo: string; }

function fmt(d: string) { return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }
function days(from: string, to: string) { return Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86400000) + 1; }

const blank = { officerName: "", unit: "", leaveType: "AL", choiceNo: "1", dateFrom: "", dateTo: "" };

export default function LeavePlanPage() {
  const units = useUnits();
  const [list, setList] = useState<Plan[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...blank });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchList = () => fetch("/api/leave/plans").then(r => r.json()).then(j => setList(j.data ?? []));
  useEffect(() => { fetchList(); }, []);

  const openEdit = (p: Plan) => {
    setEditId(p.id);
    setForm({ officerName: p.officerName, unit: p.unit, leaveType: p.leaveType, choiceNo: String(p.choiceNo), dateFrom: p.dateFrom.slice(0, 10), dateTo: p.dateTo.slice(0, 10) });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (editId) {
      await fetch(`/api/leave/plans/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    } else {
      await fetch("/api/leave/plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    }
    setLoading(false);
    setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); setEditId(null); setForm({ ...blank }); fetchList(); }, 1200);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this leave plan entry?")) return;
    await fetch(`/api/leave/plans/${id}`, { method: "DELETE" });
    fetchList();
  };

  const exportData = list.map(p => ({
    "Officer": p.officerName, "Unit": p.unit, "Leave Type": p.leaveType,
    "Choice No": p.choiceNo, "From": fmt(p.dateFrom), "To": fmt(p.dateTo),
    "Duration (days)": days(p.dateFrom, p.dateTo),
  }));

  return (
    <div>
      <PageHeader title="Leave Plan" subtitle="Annual leave planning for officers">
        <ExportMenu filename="leave-plan" data={exportData} />
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ ...blank }); }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          <PlusCircle size={14} /> Add Plan
        </button>
      </PageHeader>

      {showForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6 shadow-sm max-w-xl">
          <p className="text-sm font-semibold text-slate-700 mb-4">{editId ? "Edit Leave Plan" : "New Leave Plan Entry"}</p>
          {success ? (
            <div className="flex items-center gap-2 text-green-600 text-sm font-medium py-2">
              <CheckCircle size={16} /> Saved successfully
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className={lbl}>Officer Name *</label><input required value={form.officerName} onChange={e => set("officerName", e.target.value)} placeholder="Full Name" className={inp} /></div>
                <div><label className={lbl}>Unit *</label>
                  <select value={form.unit} onChange={e => set("unit", e.target.value)} className={sel}>
                    {units.map((u: string) => <option key={u}>{u}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Leave Type *</label>
                  <select value={form.leaveType} onChange={e => set("leaveType", e.target.value)} className={sel}>
                    {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Choice Number</label>
                  <select value={form.choiceNo} onChange={e => set("choiceNo", e.target.value)} className={sel}>
                    {["1", "2", "3"].map(n => <option key={n}>{n}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Date From *</label><input required type="date" value={form.dateFrom} onChange={e => set("dateFrom", e.target.value)} className={inp} /></div>
                <div><label className={lbl}>Date To *</label><input required type="date" value={form.dateTo} onChange={e => set("dateTo", e.target.value)} className={inp} /></div>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={loading}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60">
                  {loading ? "Saving..." : editId ? "Update" : "Add to Plan"}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setEditId(null); }}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm hover:bg-slate-50">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {["Officer Name", "Unit", "Leave Type", "Choice No", "Date From", "Date To", "Duration", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400 text-sm">No leave plans found. Add one above.</td></tr>
              )}
              {list.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800">{p.officerName}</td>
                  <td className="px-4 py-3 text-slate-600">{p.unit}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">{p.leaveType}</span></td>
                  <td className="px-4 py-3 text-slate-600 text-center">{p.choiceNo}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{fmt(p.dateFrom)}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{fmt(p.dateTo)}</td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{days(p.dateFrom, p.dateTo)} days</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 size={13} />
                      </button>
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
