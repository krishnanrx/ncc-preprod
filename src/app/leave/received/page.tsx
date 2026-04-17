"use client";
import React, { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import ExportMenu from "@/components/ExportMenu";
import ApprovalTimeline, { ApprovalStep } from "@/components/ApprovalTimeline";
import { CheckCircle, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useSession } from "@/lib/useSession";

const inp = "bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const APPROVAL_LEVELS = ["CO / OC", "Supdt", "Gp AO", "Gp Cdr"];
const APPROVAL_KEYS: Record<string, { val: string; by: string; at: string }> = {
  "CO / OC": { val: "coApproval",    by: "coApprovalBy",    at: "coApprovalAt" },
  "Supdt":   { val: "supdtApproval", by: "supdtApprovalBy", at: "supdtApprovalAt" },
  "Gp AO":   { val: "gpAoApproval",  by: "gpAoApprovalBy",  at: "gpAoApprovalAt" },
  "Gp Cdr":  { val: "gpCdrApproval", by: "gpCdrApprovalBy", at: "gpCdrApprovalAt" },
};

interface Application {
  id: string; officerName: string; appointment: string; unit: string;
  leaveType: string; dateFrom: string; dateTo: string;
  alAvailable: number; clAvailable: number; rhAvailable: number;
  dutyArrangement: string; addressDuringLeave: string;
  coApproval: string | null; coApprovalBy: string | null; coApprovalAt: string | null;
  supdtApproval: string | null; supdtApprovalBy: string | null; supdtApprovalAt: string | null;
  gpAoApproval: string | null; gpAoApprovalBy: string | null; gpAoApprovalAt: string | null;
  gpCdrApproval: string | null; gpCdrApprovalBy: string | null; gpCdrApprovalAt: string | null;
  sanctionLevel: string | null; status: string; createdAt: string;
  prefix1?: string; prefix2?: string; suffix1?: string; suffix2?: string;
  prefixReason?: string; suffixReason?: string; offrsRemaining?: number;
}

function fmt(d: string) { return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }
function days(from: string, to: string) { return Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86400000) + 1; }

export default function LeaveReceivedPage() {
  const { user } = useSession();
  const [list, setList] = useState<Application[]>([]);
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [approving, setApproving] = useState<string | null>(null);
  const [sanctionLevel, setSanctionLevel] = useState("CO / OC");
  const [remark, setRemark] = useState("");

  const fetchList = () =>
    fetch(`/api/leave/applications?status=${filter}`).then(r => r.json()).then(j => setList(j.data ?? []));

  useEffect(() => { fetchList(); }, [filter]);

  const handleApprove = async (app: Application, action: "Approved" | "Rejected") => {
    setApproving(app.id);
    const keys = APPROVAL_KEYS[sanctionLevel];
    const now = new Date().toISOString();
    const actorName = user ? `${user.name} (${user.role})` : sanctionLevel;
    await fetch(`/api/leave/applications/${app.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        [keys.val]: `${action}${remark ? ` — ${remark}` : ""}`,
        [keys.by]: actorName,
        [keys.at]: now,
        sanctionLevel,
        status: action === "Approved" ? "Disposed" : "Pending",
      }),
    });
    setApproving(null); setExpanded(null); setRemark(""); fetchList();
  };

  const getTimeline = (app: Application): ApprovalStep[] => [
    { label: "CO / OC",  value: app.coApproval,    by: app.coApprovalBy,    at: app.coApprovalAt },
    { label: "Supdt",    value: app.supdtApproval,  by: app.supdtApprovalBy, at: app.supdtApprovalAt },
    { label: "Gp AO",    value: app.gpAoApproval,   by: app.gpAoApprovalBy,  at: app.gpAoApprovalAt },
    { label: "Gp Cdr",   value: app.gpCdrApproval,  by: app.gpCdrApprovalBy, at: app.gpCdrApprovalAt },
  ];

  const exportData = list.map(a => ({
    "Officer": a.officerName, "Appointment": a.appointment, "Unit": a.unit,
    "Leave Type": a.leaveType, "From": fmt(a.dateFrom), "To": fmt(a.dateTo),
    "Days": days(a.dateFrom, a.dateTo), "Status": a.status,
    "CO Approval": a.coApproval ?? "", "CO By": a.coApprovalBy ?? "", "CO At": a.coApprovalAt ?? "",
    "Supdt Approval": a.supdtApproval ?? "", "Gp AO": a.gpAoApproval ?? "", "Gp Cdr": a.gpCdrApproval ?? "",
  }));

  return (
    <div>
      <PageHeader title="Leave Applications Received" subtitle="Review and approve leave requests">
        <ExportMenu filename="leave-received" data={exportData} />
      </PageHeader>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-5">
        <FilterTabs value={filter} onChange={setFilter} options={["All", "Pending", "Disposed", "Completed"]} />
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-slate-500">Sanction Level:</span>
          <select value={sanctionLevel} onChange={e => setSanctionLevel(e.target.value)} className={inp}>
            {APPROVAL_LEVELS.map(l => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {["Officer","Appointment","Leave","Dates","Days","Balance","Status",""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400 text-sm">No applications found</td></tr>
              )}
              {list.map(app => (
                <React.Fragment key={app.id}>
                  <tr className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{app.officerName}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{app.appointment}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">{app.leaveType}</span></td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap text-xs">{fmt(app.dateFrom)} – {fmt(app.dateTo)}</td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{days(app.dateFrom, app.dateTo)}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">AL:{app.alAvailable} CL:{app.clAvailable} RH:{app.rhAvailable}</td>
                    <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                    <td className="px-4 py-3">
                      <button onClick={() => setExpanded(expanded === app.id ? null : app.id)}
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                        {expanded === app.id ? <><ChevronUp size={13} /> Hide</> : <><ChevronDown size={13} /> Review</>}
                      </button>
                    </td>
                  </tr>
                  {expanded === app.id && (
                    <tr key={app.id + "-exp"}>
                      <td colSpan={8} className="px-4 pb-4 bg-slate-50 border-b border-slate-200">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                          <div className="bg-white border border-slate-200 rounded-lg p-3">
                            <p className="text-xs font-semibold text-slate-600 mb-2">Details</p>
                            <div className="space-y-1 text-xs text-slate-600">
                              <p>Duty: {app.dutyArrangement || "—"}</p>
                              <p>Address: {app.addressDuringLeave || "—"}</p>
                              {app.prefix1 && <p>Prefix 1: {app.prefix1}</p>}
                              {app.suffix1 && <p>Suffix 1: {app.suffix1}</p>}
                              <p className="text-slate-400 text-xs">Submitted: {fmt(app.createdAt)}</p>
                            </div>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-lg p-3">
                            <p className="text-xs font-semibold text-slate-600 mb-3">Approval Timeline</p>
                            <ApprovalTimeline steps={getTimeline(app)} />
                          </div>
                          <div className="bg-white border border-slate-200 rounded-lg p-3">
                            <p className="text-xs font-semibold text-slate-600 mb-2">Action — {sanctionLevel}</p>
                            <textarea value={remark} onChange={e => setRemark(e.target.value)} rows={2}
                              placeholder="Remarks (optional)" className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 mb-2 focus:outline-none focus:border-blue-400 resize-none" />
                            <div className="flex gap-2">
                              <button onClick={() => handleApprove(app, "Approved")} disabled={!!approving}
                                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium disabled:opacity-60">
                                <CheckCircle size={12} /> Approve
                              </button>
                              <button onClick={() => handleApprove(app, "Rejected")} disabled={!!approving}
                                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-medium disabled:opacity-60">
                                <XCircle size={12} /> Reject
                              </button>
                            </div>
                          </div>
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
    </div>
  );
}
