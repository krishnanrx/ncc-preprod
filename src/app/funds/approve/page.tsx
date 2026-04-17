"use client";
import React, { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import StatusBadge from "@/components/StatusBadge";
import FilterTabs from "@/components/FilterTabs";
import ApprovalTimeline, { ApprovalStep } from "@/components/ApprovalTimeline";
import { CheckCircle, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useSession } from "@/lib/useSession";

interface Dist {
  id: string; unit: string; codeHead: string; amount: number; distributedBy: string;
  supdtApproval?: string; supdtApprovalBy?: string; supdtApprovalAt?: string;
  aoApproval?: string; aoApprovalBy?: string; aoApprovalAt?: string;
  cdrApproval?: string; cdrApprovalBy?: string; cdrApprovalAt?: string;
  status: string; createdAt: string;
}

export default function ApproveFundsPage() {
  const { user } = useSession();
  const [list, setList] = useState<Dist[]>([]);
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchList = () => fetch(`/api/funds/distributions?status=${filter}`).then(r => r.json()).then(j => setList(j.data ?? []));
  useEffect(() => { fetchList(); }, [filter]);

  const handleApprove = async (id: string, level: "supdtApproval" | "aoApproval" | "cdrApproval", val: string) => {
    const now = new Date().toISOString();
    const actorName = user ? `${user.name} (${user.role})` : "System";
    const byKey = level.replace("Approval", "ApprovalBy");
    const atKey = level.replace("Approval", "ApprovalAt");
    await fetch(`/api/funds/distributions/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [level]: val, [byKey]: actorName, [atKey]: now }),
    });
    fetchList();
  };

  const getTimeline = (row: Dist): ApprovalStep[] => [
    { label: "Supdt", value: row.supdtApproval ?? null, by: row.supdtApprovalBy ?? null, at: row.supdtApprovalAt ?? null },
    { label: "AO",    value: row.aoApproval ?? null,    by: row.aoApprovalBy ?? null,    at: row.aoApprovalAt ?? null },
    { label: "Cdr",   value: row.cdrApproval ?? null,   by: row.cdrApprovalBy ?? null,   at: row.cdrApprovalAt ?? null },
  ];

  const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500";
  const exportData = list.map(r => ({
    Unit: r.unit, "Code Head": r.codeHead, "Amount (₹)": r.amount,
    Supdt: r.supdtApproval ?? "Pending", "Supdt By": r.supdtApprovalBy ?? "", "Supdt At": r.supdtApprovalAt ?? "",
    AO: r.aoApproval ?? "Pending", "AO By": r.aoApprovalBy ?? "",
    Cdr: r.cdrApproval ?? "Pending", Status: r.status,
  }));

  return (
    <div>
      <PageHeader title="Approve Fund Distribution" subtitle="Multi-level approval workflow">
        <ExportMenu filename="fund-approvals" data={exportData} />
      </PageHeader>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <FilterTabs value={filter} onChange={setFilter} />
        <p className="text-xs text-slate-400">{list.length} records</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Unit","Code Head","Amount","Distributed By","Supdt","AO","Cdr","Status","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-slate-400">No distributions pending approval</td></tr>}
              {list.map(row => (
                <React.Fragment key={row.id}>
                  <tr className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{row.unit}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 max-w-[160px] truncate">{row.codeHead}</td>
                    <td className="px-4 py-3 font-semibold text-blue-700">₹{row.amount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-500">{row.distributedBy}</td>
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
                        <button onClick={() => handleApprove(row.id, "cdrApproval", "Approved")} className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"><CheckCircle size={13} /></button>
                        <button onClick={() => handleApprove(row.id, "cdrApproval", "Rejected")} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><XCircle size={13} /></button>
                      </div>
                    </td>
                  </tr>
                  {expanded === row.id && (
                    <tr key={row.id + "-exp"}>
                      <td colSpan={9} className="px-4 pb-4 bg-slate-50 border-b border-slate-200">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                          <div className="max-w-xs">
                            <p className="text-xs font-semibold text-slate-600 mb-3">Approval Timeline</p>
                            <ApprovalTimeline steps={getTimeline(row)} />
                          </div>
                          <div className="flex flex-col gap-2">
                            <p className="text-xs font-semibold text-slate-600">Quick Approve</p>
                            {(["supdtApproval","aoApproval","cdrApproval"] as const).map(k => (
                              <div key={k} className="flex items-center gap-2">
                                <span className="text-xs text-slate-500 w-16">{k.replace("Approval","")}</span>
                                <button onClick={() => handleApprove(row.id, k, "Approved")} className="px-2 py-1 rounded bg-green-50 text-green-700 text-xs hover:bg-green-100">Approve</button>
                                <button onClick={() => handleApprove(row.id, k, "Rejected")} className="px-2 py-1 rounded bg-red-50 text-red-600 text-xs hover:bg-red-100">Reject</button>
                              </div>
                            ))}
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

