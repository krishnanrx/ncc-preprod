"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

interface Ticket { id: string; subject: string; raisedBy: string; unit: string; priority: string; createdAt: string; closedAt?: string; responses: unknown[] }

const priorityBadge = (p: string) => p === "High" ? "bg-red-100 text-red-700" : p === "Moderate" ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700";

export default function ClosedTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    fetch("/api/tickets?status=Closed").then(r => r.json()).then(j => setTickets(j.data ?? []));
  }, []);

  const exportData = tickets.map(t => ({ Subject: t.subject, "Raised By": t.raisedBy, Unit: t.unit, Priority: t.priority, "Created": new Date(t.createdAt).toLocaleDateString(), "Closed": t.closedAt ? new Date(t.closedAt).toLocaleDateString() : "", Responses: t.responses.length }));

  return (
    <div>
      <PageHeader title="Closed Tickets" subtitle="Resolved issues — audit trail">
        <ExportMenu filename="closed-tickets" data={exportData} />
        <Link href="/tickets/create" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ New Ticket</Link>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tickets.length === 0 && <div className="col-span-3 bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 shadow-sm">No closed tickets</div>}
        {tickets.map(t => (
          <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-2">
              <p className="font-semibold text-slate-800 text-sm line-clamp-2">{t.subject}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${priorityBadge(t.priority)}`}>{t.priority}</span>
            </div>
            <p className="text-xs text-slate-500 mb-3">{t.raisedBy} — {t.unit}</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 mb-3">
              <div><p className="text-slate-400">Created</p><p className="font-medium text-slate-600">{new Date(t.createdAt).toLocaleDateString()}</p></div>
              <div><p className="text-slate-400">Closed</p><p className="font-medium text-green-600">{t.closedAt ? new Date(t.closedAt).toLocaleDateString() : "—"}</p></div>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400 border-t border-slate-100 pt-2">
              <MessageCircle size={11} /> {t.responses.length} response{t.responses.length !== 1 ? "s" : ""}
              <span className="ml-auto bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Closed</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
