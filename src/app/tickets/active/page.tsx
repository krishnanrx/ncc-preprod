"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import Link from "next/link";
import { MessageCircle, Eye, CheckCircle, AlertCircle, AlertTriangle, Info, Send } from "lucide-react";

interface TicketResp { id: string; content: string; respondedBy: string; createdAt: string }
interface Ticket { id: string; subject: string; content: string; attention: string; priority: string; raisedBy: string; unit: string; status: string; createdAt: string; responses: TicketResp[] }

const priorityIcon = (p: string) => p === "High" ? <AlertCircle size={13} className="text-red-500" /> : p === "Moderate" ? <AlertTriangle size={13} className="text-yellow-500" /> : <Info size={13} className="text-blue-500" />;
const priorityBadge = (p: string) => p === "High" ? "bg-red-100 text-red-700 border-red-200" : p === "Moderate" ? "bg-yellow-100 text-yellow-700 border-yellow-200" : "bg-blue-100 text-blue-700 border-blue-200";

export default function ActiveTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [response, setResponse] = useState("");
  const [respondedBy, setRespondedBy] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchTickets = () => fetch("/api/tickets?status=Active").then(r => r.json()).then(j => setTickets(j.data ?? []));
  useEffect(() => { fetchTickets(); }, []);

  const handleRespond = async () => {
    if (!selected || !response.trim()) return;
    setSubmitting(true);
    await fetch(`/api/tickets/${selected.id}/respond`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: response, respondedBy: respondedBy || "HQ" }),
    });
    setResponse(""); setSubmitting(false);
    const updated = await fetch(`/api/tickets/${selected.id}`).then(r => r.json());
    setSelected(updated); fetchTickets();
  };

  const handleClose = async (id: string) => {
    await fetch(`/api/tickets/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "Closed", closedAt: new Date() }) });
    setSelected(null); fetchTickets();
  };

  const exportData = tickets.map(t => ({ Subject: t.subject, "Raised By": t.raisedBy, Unit: t.unit, Priority: t.priority, Attention: t.attention, Responses: t.responses.length, Date: new Date(t.createdAt).toLocaleDateString() }));

  return (
    <div>
      <PageHeader title="Active Tickets" subtitle={`${tickets.length} open issues`}>
        <ExportMenu filename="active-tickets" data={exportData} />
        <Link href="/tickets/create" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ New Ticket</Link>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Ticket cards */}
        <div className="space-y-3">
          {tickets.length === 0 && <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-400 shadow-sm">No active tickets</div>}
          {tickets.map(t => (
            <div key={t.id} onClick={() => setSelected(t)}
              className={`bg-white border rounded-xl p-4 shadow-sm cursor-pointer transition-all hover:shadow-md ${selected?.id === t.id ? "border-blue-400 ring-2 ring-blue-100" : "border-slate-200"}`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="font-semibold text-slate-800 text-sm">{t.subject}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium border flex items-center gap-1 shrink-0 ${priorityBadge(t.priority)}`}>
                  {priorityIcon(t.priority)} {t.priority}
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 mb-3">{t.content}</p>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{t.raisedBy} — {t.unit}</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><MessageCircle size={11} /> {t.responses.length}</span>
                  <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={e => { e.stopPropagation(); setSelected(t); }} className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Eye size={11} /> View</button>
                <button onClick={e => { e.stopPropagation(); setSelected(t); }} className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-green-50 text-green-600 hover:bg-green-100"><Send size={11} /> Respond</button>
                <button onClick={e => { e.stopPropagation(); handleClose(t.id); }} className="flex items-center gap-1 px-2 py-1 text-xs rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100"><CheckCircle size={11} /> Close</button>
              </div>
            </div>
          ))}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50">
              <p className="font-semibold text-slate-800">{selected.subject}</p>
              <p className="text-xs text-slate-500 mt-0.5">Attention: {selected.attention} | {selected.raisedBy} — {selected.unit}</p>
            </div>
            <div className="p-5 flex-1 overflow-y-auto">
              <div className="bg-slate-50 rounded-lg p-3 mb-4 text-sm text-slate-700">{selected.content}</div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Responses ({selected.responses.length})</p>
              <div className="space-y-2 mb-4">
                {selected.responses.length === 0 && <p className="text-xs text-slate-400">No responses yet</p>}
                {selected.responses.map(r => (
                  <div key={r.id} className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                    <p className="text-sm text-slate-700">{r.content}</p>
                    <p className="text-xs text-slate-400 mt-1">{r.respondedBy} · {new Date(r.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <input value={respondedBy} onChange={e => setRespondedBy(e.target.value)} placeholder="Your name" className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500" />
                <textarea value={response} onChange={e => setResponse(e.target.value)} rows={3} placeholder="Type your response..." className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500 resize-none" />
                <button onClick={handleRespond} disabled={submitting || !response.trim()} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2 rounded-lg text-sm">
                  {submitting ? "Sending..." : "Send Response"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
