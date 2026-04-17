"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import { CheckCircle, XCircle, Edit2 } from "lucide-react";

interface Demand {
  id: string; unit: string; codeHead: string; amount: number; purpose: string;
  coApproval?: string; supdtApproval?: string; soApproval?: string; cdrApproval?: string;
  comments?: string; status: string; createdAt: string;
}

const ApprovalChip = ({ val }: { val?: string }) => (
  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${val === "Approved" ? "bg-green-100 text-green-700" : val === "NR" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500"}`}>
    {val ?? "Pending"}
  </span>
);

export default function DemandProcessPage() {
  const [list, setList] = useState<Demand[]>([]);
  const [filter, setFilter] = useState("All");
  const [editRow, setEditRow] = useState<Demand | null>(null);

  const fetchList = () => fetch(`/api/funds/demands?status=${filter}`).then(r => r.json()).then(j => setList(j.data));
  useEffect(() => { fetchList(); }, [filter]);

  const quickApprove = async (id: string, level: string, val: string) => {
    await fetch(`/api/funds/demands/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [level]: val }),
    });
    fetchList();
  };

  const handleSave = async () => {
    if (!editRow) return;
    await fetch(`/api/funds/demands/${editRow.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coApproval: editRow.coApproval, supdtApproval: editRow.supdtApproval, soApproval: editRow.soApproval, cdrApproval: editRow.cdrApproval, comments: editRow.comments, amount: editRow.amount, status: editRow.status }),
    });
    setEditRow(null); fetchList();
  };

  const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500";
  const exportData = list.map(r => ({ Unit: r.unit, "Code Head": r.codeHead, "Amount (₹)": r.amount, Purpose: r.purpose, CO: r.coApproval ?? "Pending", Supdt: r.supdtApproval ?? "Pending", SO: r.soApproval ?? "Pending", Cdr: r.cdrApproval ?? "Pending", Status: r.status }));

  return (
    <div>
      <PageHeader title="Fund Demand Processing" subtitle="Approval system for unit fund demands">
        <ExportMenu filename="demand-processing" data={exportData} />
      </PageHeader>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{list.length} records</p>
      </div>

      <div className="space-y-3">
        {list.length === 0 && <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 shadow-sm">No demands to process</div>}
        {list.map(row => (
          <div key={row.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
              <div>
                <p className="font-semibold text-slate-800">{row.unit} <span className="text-slate-400 font-normal text-sm">— {row.codeHead}</span></p>
                <p className="text-xs text-slate-500 mt-0.5">{row.purpose}</p>
                <p className="text-sm font-bold text-blue-700 mt-1">₹{row.amount.toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={row.status} />
                <button onClick={() => setEditRow(row)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Edit2 size={13} /></button>
              </div>
            </div>
            {/* Approval levels */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              {[["CO","coApproval"],["Supdt","supdtApproval"],["SO","soApproval"],["Cdr","cdrApproval"]].map(([label, key]) => (
                <div key={key} className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                  <p className="text-xs text-slate-500 mb-1">{label}</p>
                  <ApprovalChip val={(row as any)[key]} />
                </div>
              ))}
            </div>
            {/* Quick actions */}
            <div className="flex flex-wrap gap-2">
              <button onClick={() => quickApprove(row.id, "cdrApproval", "Approved")} className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-green-50 text-green-600 hover:bg-green-100"><CheckCircle size={12} /> Approve (R)</button>
              <button onClick={() => quickApprove(row.id, "cdrApproval", "NR")} className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><XCircle size={12} /> Not Recommended (NR)</button>
            </div>
            {row.comments && <p className="text-xs text-slate-500 mt-2 border-t border-slate-100 pt-2">💬 {row.comments}</p>}
          </div>
        ))}
      </div>

      {editRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-slate-800 font-bold mb-4">Update Demand</h2>
            <div className="space-y-3">
              <div><label className="text-xs text-slate-500 mb-1 block">Amount (₹)</label>
                <input type="number" value={editRow.amount} onChange={e => setEditRow({ ...editRow, amount: +e.target.value })} className={inp} />
              </div>
              {[["CO Approval","coApproval"],["Supdt Approval","supdtApproval"],["SO Approval","soApproval"],["Cdr Approval","cdrApproval"]].map(([label, key]) => (
                <div key={key}><label className="text-xs text-slate-500 mb-1 block">{label}</label>
                  <select value={(editRow as any)[key] ?? ""} onChange={e => setEditRow({ ...editRow, [key]: e.target.value } as Demand)} className={inp}>
                    <option value="">Pending</option><option>Approved</option><option>NR</option>
                  </select>
                </div>
              ))}
              <div><label className="text-xs text-slate-500 mb-1 block">Comments</label>
                <textarea value={editRow.comments ?? ""} onChange={e => setEditRow({ ...editRow, comments: e.target.value })} rows={2} className={inp + " resize-none"} />
              </div>
              <div><label className="text-xs text-slate-500 mb-1 block">Status</label>
                <select value={editRow.status} onChange={e => setEditRow({ ...editRow, status: e.target.value })} className={inp}>
                  {["Pending","Approved","Rejected","Disposed"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSave} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 text-sm font-medium">Save</button>
              <button onClick={() => setEditRow(null)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-lg py-2 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
