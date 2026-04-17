"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { CheckCircle, Bell } from "lucide-react";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const BRANCHES = ["All","Training","Admin","Logistics","Medical","Signal","Other"];

interface Message { id: string; subject: string; postedBy: string; unit?: string; createdAt: string }

export default function CreateMessagePage() {
  const router = useRouter();
  const [recent, setRecent] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ subject: "", content: "", branch: "All", postToCadets: false, documentName: "", postedBy: "", unit: "" });
  const set = (k: string, v: string | boolean) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    fetch("/api/messages?status=Active").then(r => r.json()).then(j => setRecent(j.data?.slice(0, 6) ?? []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, documentName: form.documentName || null, unit: form.unit || null }) });
    setLoading(false); setSuccess(true);
    setTimeout(() => router.push("/messages/all"), 1500);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle size={32} className="text-green-600" /></div>
      <p className="text-slate-800 font-semibold text-lg">Message Broadcast</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="Create Message" subtitle="Broadcast communication to units" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div><label className={lbl}>Subject *</label><input required value={form.subject} onChange={e => set("subject", e.target.value)} placeholder="Message subject" className={inp} /></div>
            <div>
              <label className={lbl}>Content *</label>
              <textarea required value={form.content} onChange={e => set("content", e.target.value)} rows={6} placeholder="Message content (supports rich text formatting)..." className={inp + " resize-none"} />
              <p className="text-xs text-slate-400 mt-1">Tip: Use **bold**, *italic*, and line breaks for formatting</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={lbl}>Branch</label><select value={form.branch} onChange={e => set("branch", e.target.value)} className={inp}>{BRANCHES.map(b => <option key={b}>{b}</option>)}</select></div>
              <div><label className={lbl}>Posted By *</label><input required value={form.postedBy} onChange={e => set("postedBy", e.target.value)} placeholder="Your name / appointment" className={inp} /></div>
              <div><label className={lbl}>Unit</label><input value={form.unit} onChange={e => set("unit", e.target.value)} placeholder="Unit name (optional)" className={inp} /></div>
              <div><label className={lbl}>Document Name</label><input value={form.documentName} onChange={e => set("documentName", e.target.value)} placeholder="Attached document name" className={inp} /></div>
            </div>
            <label className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer">
              <input type="checkbox" checked={form.postToCadets} onChange={e => set("postToCadets", e.target.checked)} className="rounded" />
              <div>
                <p className="text-sm font-medium text-blue-700">Post to Cadets Page</p>
                <p className="text-xs text-blue-500">This message will also appear on the cadets notice board</p>
              </div>
            </label>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm">
              {loading ? "Broadcasting..." : "Broadcast Message"}
            </button>
          </form>
        </div>

        {/* Right panel */}
        <div>
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
              <Bell size={14} className="text-blue-600" />
              <p className="text-sm font-semibold text-slate-700">Recent Messages</p>
            </div>
            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
              {recent.length === 0 && <p className="px-4 py-6 text-center text-slate-400 text-sm">No messages yet</p>}
              {recent.map(m => (
                <div key={m.id} className="px-4 py-3 hover:bg-slate-50">
                  <p className="text-sm font-medium text-slate-800 truncate">{m.subject}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{m.postedBy} · {new Date(m.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
