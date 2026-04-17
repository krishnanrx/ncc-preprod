"use client";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/useSession";
import { Shield, User, Lock, Save, CheckCircle } from "lucide-react";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";

const ROLES = ["Viewer", "CO", "AO", "Admin"];
const ROLE_COLORS: Record<string, string> = {
  Admin:  "bg-purple-100 text-purple-700 border-purple-200",
  AO:     "bg-blue-100   text-blue-700   border-blue-200",
  CO:     "bg-green-100  text-green-700  border-green-200",
  Viewer: "bg-slate-100  text-slate-600  border-slate-200",
};

const ROLE_PERMS: Record<string, string[]> = {
  Admin:  ["All Modules", "User Management", "Master Data", "Audit Trail", "Access Control"],
  AO:     ["Movement", "Funds Approval", "Camp Budget", "Charge Handover"],
  CO:     ["Movement", "Fund Demands", "Camp", "Leave"],
  Viewer: ["View Only — All Modules"],
};

interface Member { id: string; username: string; name: string; rank: string; unit: string; role: string; status: string; lastLogin: string | null }

export default function AdminUsersPage() {
  const { user, loading } = useSession();
  const [members, setMembers] = useState<Member[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/members").then(r => r.json()).then(j => setMembers(j.data ?? []));
  }, []);

  const handleRoleSave = async (id: string) => {
    setSaving(true);
    await fetch(`/api/members/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: editRole }),
    });
    setSaving(false); setSaved(id); setEditId(null);
    setTimeout(() => setSaved(null), 2000);
    setMembers(m => m.map(x => x.id === id ? { ...x, role: editRole } : x));
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  if (!user || user.role !== "Admin") return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center"><Lock size={28} className="text-red-500" /></div>
      <p className="text-slate-800 font-semibold text-lg">Access Denied</p>
      <p className="text-slate-500 text-sm text-center max-w-xs">This page is restricted to Admin users only.</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="User Management" subtitle="Manage roles and access for all system users">
        <Link href="/admin/access-control"
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium shadow-sm">
          <Shield size={14} /> Access Control Matrix
        </Link>
      </PageHeader>

      {/* Role reference */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {ROLES.map(role => (
          <div key={role} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${ROLE_COLORS[role]}`}>{role}</span>
            <ul className="mt-2 space-y-1">
              {ROLE_PERMS[role].map(p => <li key={p} className="text-xs text-slate-500">· {p}</li>)}
            </ul>
          </div>
        ))}
      </div>

      {/* DB Members */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6">
        <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-2">
          <User size={14} className="text-slate-500" />
          <p className="text-sm font-semibold text-slate-700">Registered Members ({members.length})</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {["Member","Unit","Current Role","Status","Last Login","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No members found</td></tr>}
              {members.map(m => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{m.rank} {m.name}</p>
                    <p className="text-xs text-slate-400 font-mono">@{m.username}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs whitespace-nowrap">{m.unit}</td>
                  <td className="px-4 py-3">
                    {editId === m.id ? (
                      <select value={editRole} onChange={e => setEditRole(e.target.value)}
                        className="bg-white border border-blue-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100">
                        {ROLES.map(r => <option key={r}>{r}</option>)}
                      </select>
                    ) : (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${ROLE_COLORS[m.role] ?? ROLE_COLORS.Viewer}`}>{m.role}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.status === "Active" ? "bg-green-100 text-green-700" : m.status === "Inactive" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-600"}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {m.lastLogin ? new Date(m.lastLogin).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Never"}
                  </td>
                  <td className="px-4 py-3">
                    {saved === m.id ? (
                      <span className="flex items-center gap-1 text-xs text-green-600"><CheckCircle size={13} /> Saved</span>
                    ) : editId === m.id ? (
                      <div className="flex gap-1.5">
                        <button onClick={() => handleRoleSave(m.id)} disabled={saving}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-60">
                          <Save size={11} /> Save
                        </button>
                        <button onClick={() => setEditId(null)} className="px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs">Cancel</button>
                      </div>
                    ) : (
                      <button onClick={() => { setEditId(m.id); setEditRole(m.role); }}
                        className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600 text-xs">
                        Edit Role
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
