"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { LogOut, Monitor, RefreshCw } from "lucide-react";

interface Session {
  id: string; username: string; name: string; role: string;
  ip: string | null; userAgent: string | null;
  loginAt: string; lastSeenAt: string; logoutAt: string | null; active: boolean;
}

const ROLE_COLORS: Record<string, string> = {
  Admin: "bg-purple-100 text-purple-700", AO: "bg-blue-100 text-blue-700",
  CO: "bg-green-100 text-green-700", Viewer: "bg-slate-100 text-slate-600",
};

function fmt(d: string) {
  return new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function parseUA(ua: string | null) {
  if (!ua) return "Unknown";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Safari")) return "Safari";
  if (ua.includes("Edge")) return "Edge";
  return ua.slice(0, 30);
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("active");
  const [forcing, setForcing] = useState<string | null>(null);

  const fetchSessions = () => {
    const q = filter === "all" ? "" : filter === "active" ? "?active=true" : "?active=false";
    fetch(`/api/admin/sessions${q}`).then(r => r.json()).then(j => setSessions(j.data ?? []));
  };

  useEffect(() => { fetchSessions(); }, [filter]); // eslint-disable-line

  const forceLogout = async (id: string) => {
    if (!confirm("Force logout this session?")) return;
    setForcing(id);
    await fetch("/api/admin/sessions", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: id }),
    });
    setForcing(null);
    fetchSessions();
  };

  const active = sessions.filter(s => s.active).length;

  return (
    <div>
      <PageHeader title="Session Management" subtitle={`${active} active session${active !== 1 ? "s" : ""}`}>
        <button onClick={fetchSessions} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm shadow-sm">
          <RefreshCw size={14} /> Refresh
        </button>
      </PageHeader>

      <div className="flex gap-2 mb-5">
        {(["active","inactive","all"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${filter === f ? "bg-blue-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-400"}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {["User","Role","IP Address","Browser","Login Time","Last Seen","Status","Action"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No sessions found</td></tr>
              )}
              {sessions.map(s => (
                <tr key={s.id} className={`hover:bg-slate-50 ${s.active ? "" : "opacity-60"}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{s.name}</p>
                    <p className="text-xs text-slate-400 font-mono">@{s.username}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[s.role] ?? "bg-slate-100 text-slate-600"}`}>{s.role}</span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-600">{s.ip ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Monitor size={12} className="text-slate-400" />
                      {parseUA(s.userAgent)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{fmt(s.loginAt)}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{fmt(s.lastSeenAt)}</td>
                  <td className="px-4 py-3">
                    {s.active
                      ? <span className="flex items-center gap-1 text-xs text-green-600 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />Active</span>
                      : <span className="text-xs text-slate-400">Ended {s.logoutAt ? fmt(s.logoutAt) : ""}</span>}
                  </td>
                  <td className="px-4 py-3">
                    {s.active && (
                      <button onClick={() => forceLogout(s.id)} disabled={forcing === s.id}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium disabled:opacity-60">
                        <LogOut size={12} /> Force Logout
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
