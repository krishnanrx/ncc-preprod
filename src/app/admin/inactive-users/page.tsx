"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { UserCheck, UserX, ShieldAlert } from "lucide-react";

const UNITS = ["All", "1 NCC BN", "2 NCC BN", "3 NCC BN", "4 NCC BN", "5 NCC BN", "Naval Unit", "Air Sqn"];

interface Member {
  id: string; username: string; name: string; rank: string;
  unit: string; appointment: string; role: string; status: string; createdAt: string;
}

export default function InactiveUsersPage() {
  const [list, setList] = useState<Member[]>([]);
  const [acting, setActing] = useState<string | null>(null);

  const fetchList = () =>
    fetch("/api/members?status=Inactive").then(r => r.json()).then(j => setList(j.data ?? []));

  useEffect(() => { fetchList(); }, []);

  const handleAction = async (id: string, action: "Active" | "Rejected") => {
    setActing(id);
    await fetch(`/api/members/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: action }),
    });
    setActing(null);
    fetchList();
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Inactive Users" subtitle="Approve or reject pending user registrations" />

      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
            <ShieldAlert size={24} className="text-green-600" />
          </div>
          <p className="text-slate-700 font-semibold">No pending activations</p>
          <p className="text-slate-400 text-sm">All registered users have been processed.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-amber-50 border-b border-amber-100 flex items-center gap-2">
            <ShieldAlert size={14} className="text-amber-600" />
            <p className="text-xs font-semibold text-amber-700">{list.length} user{list.length !== 1 ? "s" : ""} awaiting activation</p>
          </div>
          <div className="divide-y divide-slate-100">
            {list.map(m => (
              <div key={m.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-xs font-bold text-slate-500">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{m.rank} {m.name}</p>
                    <p className="text-xs text-slate-500 font-mono">@{m.username}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-400">{m.unit}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-slate-400">{m.appointment}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">{m.role}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleAction(m.id, "Active")} disabled={acting === m.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium disabled:opacity-60 transition-colors">
                    <UserCheck size={13} /> Activate
                  </button>
                  <button onClick={() => handleAction(m.id, "Rejected")} disabled={acting === m.id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-medium disabled:opacity-60 transition-colors">
                    <UserX size={13} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
