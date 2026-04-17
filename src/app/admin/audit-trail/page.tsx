"use client";
import React, { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import { Shield, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";

interface AuditLog {
  id: string; actor: string; actorRole: string; action: string;
  module: string; recordId?: string; detail?: string;
  oldValue?: string; newValue?: string; ip?: string; createdAt: string;
}

const ACTION_COLORS: Record<string, string> = {
  CREATE:  "bg-green-100 text-green-700",
  UPDATE:  "bg-blue-100 text-blue-700",
  APPROVE: "bg-emerald-100 text-emerald-700",
  REJECT:  "bg-red-100 text-red-600",
  DELETE:  "bg-rose-100 text-rose-700",
  LOGIN:   "bg-slate-100 text-slate-600",
  LOGOUT:  "bg-slate-100 text-slate-500",
};

const MODULES = ["All","Auth","TDRequisition","GCITDRequisition","LeaveApplication","FundDemand","FundDistribution","CampBudget","Camp","Member","ChargeHandover","Ticket","Message","MasterData"];
const ACTIONS = ["All","CREATE","UPDATE","APPROVE","REJECT","DELETE","LOGIN","LOGOUT"];

function fmt(d: string) {
  return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filters, setFilters] = useState({ module: "All", action: "All", actor: "", from: "", to: "" });

  const fetchLogs = useCallback(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (filters.module !== "All") p.set("module", filters.module);
    if (filters.action !== "All") p.set("action", filters.action);
    if (filters.actor) p.set("actor", filters.actor);
    if (filters.from) p.set("from", filters.from);
    if (filters.to) p.set("to", filters.to);
    fetch(`/api/admin/audit-logs?${p}`).then(r => r.json()).then(j => {
      setLogs(j.data ?? []); setTotal(j.total ?? 0); setPages(j.pages ?? 1);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.module, filters.action, filters.actor, filters.from, filters.to]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const set = (k: string, v: string) => { setFilters(f => ({ ...f, [k]: v })); setPage(1); };

  const inp = "bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100";

  const exportData = logs.map(l => ({
    Time: fmt(l.createdAt), Actor: l.actor, Role: l.actorRole,
    Action: l.action, Module: l.module, Detail: l.detail ?? "",
    "Record ID": l.recordId ?? "", IP: l.ip ?? "",
  }));

  return (
    <div>
      <PageHeader title="Audit Trail" subtitle={`${total} total events logged`}>
        <ExportMenu filename="audit-trail" data={exportData} />
      </PageHeader>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 mb-5 shadow-sm">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <select value={filters.module} onChange={e => set("module", e.target.value)} className={inp}>
            {MODULES.map(m => <option key={m}>{m}</option>)}
          </select>
          <select value={filters.action} onChange={e => set("action", e.target.value)} className={inp}>
            {ACTIONS.map(a => <option key={a}>{a}</option>)}
          </select>
          <input value={filters.actor} onChange={e => set("actor", e.target.value)}
            placeholder="Search actor..." className={inp} />
          <input type="date" value={filters.from} onChange={e => set("from", e.target.value)} className={inp} />
          <input type="date" value={filters.to} onChange={e => set("to", e.target.value)} className={inp} />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {["Time", "Actor", "Action", "Module", "Detail", "IP", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No audit logs found</td></tr>
              )}
              {logs.map(log => (
                <React.Fragment key={log.id}>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{fmt(log.createdAt)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 text-xs">{log.actor}</p>
                      <p className="text-xs text-slate-400">{log.actorRole}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${ACTION_COLORS[log.action] ?? "bg-slate-100 text-slate-600"}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{log.module}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">{log.detail ?? "—"}</td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-400 whitespace-nowrap">{log.ip ?? "—"}</td>
                    <td className="px-4 py-3">
                      {(log.oldValue || log.newValue) && (
                        <button onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                          className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                          {expanded === log.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </td>
                  </tr>
                  {expanded === log.id && (
                    <tr className="bg-slate-50">
                      <td colSpan={7} className="px-4 py-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {log.oldValue && (
                            <div>
                              <p className="text-xs font-semibold text-slate-500 mb-1">Before</p>
                              <pre className="text-xs bg-red-50 border border-red-100 rounded-lg p-3 overflow-x-auto text-slate-700 max-h-40">
                                {JSON.stringify(JSON.parse(log.oldValue), null, 2)}
                              </pre>
                            </div>
                          )}
                          {log.newValue && (
                            <div>
                              <p className="text-xs font-semibold text-slate-500 mb-1">After</p>
                              <pre className="text-xs bg-green-50 border border-green-100 rounded-lg p-3 overflow-x-auto text-slate-700 max-h-40">
                                {JSON.stringify(JSON.parse(log.newValue), null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">Page {page} of {pages} — {total} events</p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-40">
                <ChevronLeft size={14} />
              </button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-40">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
