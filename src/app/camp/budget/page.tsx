"use client";
import React, { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import ApprovalTimeline, { ApprovalStep } from "@/components/ApprovalTimeline";
import { Pencil, ChevronDown, ChevronUp } from "lucide-react";
import { useSession } from "@/lib/useSession";

interface Budget {
  id: string; unit: string; amount: number;
  supdtApproval?: string; supdtApprovalBy?: string; supdtApprovalAt?: string;
  aoApproval?: string; aoApprovalBy?: string; aoApprovalAt?: string;
  cdrApproval?: string; cdrApprovalBy?: string; cdrApprovalAt?: string;
  status: string; submittedOn: string;
  camp: { campType: string; catcNo: string; location: string; dateFrom: string; dateTo: string };
}

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500";

export default function CampBudgetPage() {
  const { user } = useSession();
  const [data, setData] = useState<Budget[]>([]);
  const [filter, setFilter] = useState("All");
  const [editRow, setEditRow] = useState<Budget | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchData = () => fetch(`/api/camp-budgets?status=${filter}`).then(r => r.json()).then(j => setData(j.data ?? []));
  useEffect(() => { fetchData(); }, [filter]);

  const handleUpdate = async () => {
    if (!editRow) return;
    const now = new Date().toISOString();
    const actorName = user ? `${user.name} (${user.role})` : "System";
    const payload: Record<string, string> = { status: editRow.status };
    // Always stamp by+at for every approval field that has been set
    if (editRow.supdtApproval !== undefined) {
      payload.supdtApproval = editRow.supdtApproval;
      payload.supdtApprovalBy = actorName;
      payload.supdtApprovalAt = now;
    }
    if (editRow.aoApproval !== undefined) {
      payload.aoApproval = editRow.aoApproval;
      payload.aoApprovalBy = actorName;
      payload.aoApprovalAt = now;
    }
    if (editRow.cdrApproval !== undefined) {
      payload.cdrApproval = editRow.cdrApproval;
      payload.cdrApprovalBy = actorName;
      payload.cdrApprovalAt = now;
    }
    await fetch(`/api/camp-budgets/${editRow.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setEditRow(null); fetchData();
  };

  const getTimeline = (row: Budget): ApprovalStep[] => [
    { label: "Supdt", value: row.supdtApproval ?? null, by: row.supdtApprovalBy ?? null, at: row.supdtApprovalAt ?? null },
    { label: "AO",    value: row.aoApproval ?? null,    by: row.aoApprovalBy ?? null,    at: row.aoApprovalAt ?? null },
    { label: "Cdr",   value: row.cdrApproval ?? null,   by: row.cdrApprovalBy ?? null,   at: row.cdrApprovalAt ?? null },
  ];

  return (
    <div>
      <PageHeader title="Camp Budget Demands" subtitle="Budget approval tracking for camps" />
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Unit","Camp","Dates","Amount","Supdt","AO","Cdr","Status",""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-slate-400">No budget demands found</td></tr>}
              {data.map(row => (
                <React.Fragment key={row.id}>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800">{row.unit}</td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{row.camp.campType} — {row.camp.catcNo}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">{new Date(row.camp.dateFrom).toLocaleDateString()} – {new Date(row.camp.dateTo).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-semibold text-blue-700">₹{row.amount.toLocaleString()}</td>
                    {(["supdtApproval","aoApproval","cdrApproval"] as const).map(k => (
                      <td key={k} className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${row[k] === "Approved" ? "bg-green-100 text-green-700" : row[k] === "Rejected" ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-500"}`}>
                          {row[k] ?? "Pending"}
                        </span>
                      </td>
                    ))}
                    <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => setExpanded(expanded === row.id ? null : row.id)} className="p-1.5 rounded-lg bg-slate-50 text-slate-500 hover:bg-blue-50 hover:text-blue-600">
                          {expanded === row.id ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                        <button onClick={() => setEditRow(row)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Pencil size={13} /></button>
                      </div>
                    </td>
                  </tr>
                  {expanded === row.id && (
                    <tr key={row.id + "-exp"}>
                      <td colSpan={9} className="px-4 pb-4 bg-slate-50 border-b border-slate-200">
                        <div className="pt-3 max-w-xs">
                          <p className="text-xs font-semibold text-slate-600 mb-3">Approval Timeline</p>
                          <ApprovalTimeline steps={getTimeline(row)} />
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-slate-800 font-bold mb-4">Update Budget Approval</h2>
            <div className="space-y-3">
              {([["Supdt Approval","supdtApproval"],["AO Approval","aoApproval"],["Cdr Approval","cdrApproval"]] as const).map(([label, key]) => (
                <div key={key}>
                  <label className="text-xs text-slate-500 mb-1 block">{label}</label>
                  <select value={(editRow as unknown as Record<string, string>)[key] ?? ""} onChange={e => setEditRow({ ...editRow, [key]: e.target.value } as Budget)} className={inp}>
                    <option value="">Pending</option><option>Approved</option><option>Rejected</option>
                  </select>
                </div>
              ))}
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Status</label>
                <select value={editRow.status} onChange={e => setEditRow({ ...editRow, status: e.target.value })} className={inp}>
                  {["Pending","Disposed","Completed"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleUpdate} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 text-sm font-medium">Save</button>
              <button onClick={() => setEditRow(null)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-lg py-2 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



