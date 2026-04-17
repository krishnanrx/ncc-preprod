"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { CheckCircle, AlertCircle, AlertTriangle, Info, Ticket as TicketIcon } from "lucide-react";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const ATTENTION = ["Gp AO","Gp Cdr","Gp Supdt","CO","OC","Admin Branch","Training Branch","HQ"];
const PRIORITIES = [
  { value: "Low", icon: Info, color: "text-blue-600 bg-blue-50 border-blue-200" },
  { value: "Moderate", icon: AlertTriangle, color: "text-yellow-600 bg-yellow-50 border-yellow-200" },
  { value: "High", icon: AlertCircle, color: "text-red-600 bg-red-50 border-red-200" },
];

interface Ticket { id: string; subject: string; raisedBy: string; unit: string; priority: string; status: string; createdAt: string; responses: unknown[] }

export default function CreateTicketPage() {
  const router = useRouter();
  const [recent, setRecent] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ subject: "", content: "", attention: ATTENTION[0], priority: "Moderate", raisedBy: "", unit: "" });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    fetch("/api/tickets?status=Active").then(r => r.json()).then(j => setRecent(j.data?.slice(0, 8) ?? []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/tickets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setLoading(false); setSuccess(true);
    setTimeout(() => router.push("/tickets/active"), 1500);
  };

  const priorityColor = (p: string) => p === "High" ? "bg-red-100 text-red-700" : p === "Moderate" ? "bg-yellow-100 text-yellow-700" : "bg-blue-100 text-blue-700";

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle size={32} className="text-green-600" /></div>
      <p className="text-slate-800 font-semibold text-lg">Ticket Submitted</p>
      <p className="text-slate-500 text-sm">Redirecting to active tickets...</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="Create Ticket" subtitle="Raise an internal issue for resolution" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div><label className={lbl}>Subject *</label><input required value={form.subject} onChange={e => set("subject", e.target.value)} placeholder="Brief issue title" className={inp} /></div>
            <div><label className={lbl}>Content (Detailed Issue) *</label><textarea required value={form.content} onChange={e => set("content", e.target.value)} rows={5} placeholder="Describe the issue in detail..." className={inp + " resize-none"} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={lbl}>Raised By *</label><input required value={form.raisedBy} onChange={e => set("raisedBy", e.target.value)} placeholder="Your name" className={inp} /></div>
              <div><label className={lbl}>Unit *</label><input required value={form.unit} onChange={e => set("unit", e.target.value)} placeholder="Your unit" className={inp} /></div>
              <div><label className={lbl}>Attention *</label><select required value={form.attention} onChange={e => set("attention", e.target.value)} className={inp}>{ATTENTION.map(a => <option key={a}>{a}</option>)}</select></div>
            </div>
            {/* Priority selector */}
            <div>
              <label className={lbl}>Priority *</label>
              <div className="flex gap-2 mt-1">
                {PRIORITIES.map(p => {
                  const Icon = p.icon;
                  return (
                    <button key={p.value} type="button" onClick={() => set("priority", p.value)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-sm font-medium transition-all ${form.priority === p.value ? p.color + " border-current" : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"}`}>
                      <Icon size={14} /> {p.value}
                    </button>
                  );
                })}
              </div>
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm">
              {loading ? "Submitting..." : "Submit Query"}
            </button>
          </form>
        </div>

        {/* Right panel — current tickets */}
        <div>
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
              <TicketIcon size={14} className="text-blue-600" />
              <p className="text-sm font-semibold text-slate-700">Current Tickets</p>
            </div>
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {recent.length === 0 && <p className="px-4 py-6 text-center text-slate-400 text-sm">No active tickets</p>}
              {recent.map(t => (
                <div key={t.id} className="px-4 py-3 hover:bg-slate-50 cursor-pointer" onClick={() => router.push("/tickets/active")}>
                  <p className="text-sm font-medium text-slate-800 truncate">{t.subject}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-slate-500">{t.unit}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${priorityColor(t.priority)}`}>{t.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
