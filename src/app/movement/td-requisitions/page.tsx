"use client";
import React, { useEffect, useState } from "react";
import { Trash2, BarChart2, FileText, Clock, CheckCircle, Archive, ChevronDown, ChevronUp } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import ExportMenu from "@/components/ExportMenu";
import ApprovalTimeline, { ApprovalStep } from "@/components/ApprovalTimeline";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import Link from "next/link";
import { useSession } from "@/lib/useSession";

interface TDReq {
  id: string; name: string; appointment: string; submittedOn: string;
  fromUnit: string; toUnit: string; dateFrom: string; dateTo: string;
  purpose: string; trRule: string;
  coOcRemark?: string; coOcBy?: string; coOcAt?: string;
  supdt?: string; supdtBy?: string; supdtAt?: string;
  aoAction?: string; aoBy?: string; aoAt?: string;
  cdrStatus: string; cdrBy?: string; cdrAt?: string;
  status: string;
}
interface Stats { total: number; pending: number; disposed: number; completed: number }

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500";

function fmt(d: string) { return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }

export default function TDRequisitionsPage() {
  const { user } = useSession();
  const [data, setData] = useState<TDReq[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, disposed: 0, completed: 0 });
  const [filter, setFilter] = useState("All");
  const [showChart, setShowChart] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<TDReq | null>(null);

  const fetchData = async (status = "All") => {
    const res = await fetch(`/api/td-requisitions?status=${status}`);
    const json = await res.json();
    setData(json.data ?? []); setStats(json.stats ?? { total: 0, pending: 0, disposed: 0, completed: 0 });
  };

  useEffect(() => { fetchData(filter); }, [filter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    await fetch(`/api/td-requisitions/${id}`, { method: "DELETE" });
    fetchData(filter);
  };

  const handleUpdate = async () => {
    if (!editRow) return;
    const now = new Date().toISOString();
    const actorName = user ? `${user.name} (${user.role})` : "System";
    const payload: Record<string, string> = { status: editRow.status, cdrStatus: editRow.cdrStatus };
    // Always stamp by+at when a field has a value (covers both Approved and Rejected)
    if (editRow.coOcRemark !== undefined) { payload.coOcRemark = editRow.coOcRemark; payload.coOcBy = actorName; payload.coOcAt = now; }
    if (editRow.supdt !== undefined)      { payload.supdt = editRow.supdt;           payload.supdtBy = actorName; payload.supdtAt = now; }
    if (editRow.aoAction !== undefined)   { payload.aoAction = editRow.aoAction;     payload.aoBy = actorName;    payload.aoAt = now; }
    payload.cdrBy = actorName; payload.cdrAt = now;
    await fetch(`/api/td-requisitions/${editRow.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    setEditRow(null); fetchData(filter);
  };

  const getTimeline = (row: TDReq): ApprovalStep[] => [
    { label: "CO / OC",  value: row.coOcRemark ?? null, by: row.coOcBy ?? null, at: row.coOcAt ?? null },
    { label: "Supdt",    value: row.supdt ?? null,       by: row.supdtBy ?? null, at: row.supdtAt ?? null },
    { label: "AO",       value: row.aoAction ?? null,    by: row.aoBy ?? null,    at: row.aoAt ?? null },
    { label: "Cdr",      value: row.cdrStatus === "Pending" ? null : row.cdrStatus, by: row.cdrBy ?? null, at: row.cdrAt ?? null },
  ];

  const chartData = [
    { name: "Pending", value: stats.pending },
    { name: "Disposed", value: stats.disposed },
    { name: "Completed", value: stats.completed },
  ];

  const exportData = data.map(r => ({
    Name: r.name, Appointment: r.appointment, "From": r.fromUnit, "To": r.toUnit,
    "Date From": fmt(r.dateFrom), "Date To": fmt(r.dateTo), Purpose: r.purpose,
    "CO/OC": r.coOcRemark ?? "", "CO By": r.coOcBy ?? "", "CO At": r.coOcAt ?? "",
    "Supdt": r.supdt ?? "", "AO Action": r.aoAction ?? "", "Cdr Status": r.cdrStatus,
    Status: r.status,
  }));

  return (
    <div>
      <PageHeader title="TD Requisitions" subtitle="Temporary Duty movement requests">
        <ExportMenu filename="td-requisitions" data={exportData} />
        <button onClick={() => setShowChart(!showChart)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm shadow-sm">
          <BarChart2 size={15} /> Stats
        </button>
        <Link href="/movement/make-td-request"
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          + New Request
        </Link>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard label="Total" value={stats.total} color="blue" icon={<FileText size={16} />} />
        <StatCard label="Pending" value={stats.pending} color="yellow" icon={<Clock size={16} />} />
        <StatCard label="Disposed" value={stats.disposed} color="red" icon={<Archive size={16} />} />
        <StatCard label="Completed" value={stats.completed} color="green" icon={<CheckCircle size={16} />} />
      </div>

      {showChart && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-3">TD Stats Overview</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Name","Appointment","Submitted","From → To","Date Range","Purpose","TR Rule","Status",""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-slate-400">No records found</td></tr>
              )}
              {data.map(row => (
                <React.Fragment key={row.id}>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.name}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.appointment}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">{fmt(row.submittedOn)}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap text-xs">{row.fromUnit} → {row.toUnit}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-xs">{fmt(row.dateFrom)} – {fmt(row.dateTo)}</td>
                    <td className="px-4 py-3 text-slate-600 max-w-[140px] truncate">{row.purpose}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{row.trRule}</td>
                    <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => setExpanded(expanded === row.id ? null : row.id)}
                          className="p-1.5 rounded-lg bg-slate-50 text-slate-500 hover:bg-blue-50 hover:text-blue-600">
                          {expanded === row.id ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                        <button onClick={() => setEditRow(row)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium px-2">Update</button>
                        <button onClick={() => handleDelete(row.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                  {expanded === row.id && (
                    <tr className="bg-slate-50">
                      <td colSpan={9} className="px-4 pb-4 bg-slate-50 border-b border-slate-200">
                        <div className="pt-3 max-w-sm">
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
          <div className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-slate-800 font-bold mb-1">Update TD Requisition</h2>
            <p className="text-xs text-slate-400 mb-4">{editRow.name} — {editRow.appointment}</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">CO / OC Remark</label>
                <input value={editRow.coOcRemark ?? ""} onChange={e => setEditRow({ ...editRow, coOcRemark: e.target.value })} className={inp} placeholder="Approved / Rejected / Remark" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Supdt Action</label>
                <input value={editRow.supdt ?? ""} onChange={e => setEditRow({ ...editRow, supdt: e.target.value })} className={inp} placeholder="Approved / Rejected / Remark" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">AO Action</label>
                <input value={editRow.aoAction ?? ""} onChange={e => setEditRow({ ...editRow, aoAction: e.target.value })} className={inp} placeholder="Approved / Rejected / Remark" />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Cdr Status</label>
                <select value={editRow.cdrStatus} onChange={e => setEditRow({ ...editRow, cdrStatus: e.target.value })} className={inp}>
                  {["Pending","Approved","Rejected","Disposed","Completed"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Overall Status</label>
                <select value={editRow.status} onChange={e => setEditRow({ ...editRow, status: e.target.value })} className={inp}>
                  {["Pending","Disposed","Completed","Archived"].map(s => <option key={s}>{s}</option>)}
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
