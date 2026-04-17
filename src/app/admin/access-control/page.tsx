"use client";
import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import { Shield, Save, RotateCcw, User, CheckCircle } from "lucide-react";

const MODULES = [
  "TDRequisition","GCITDRequisition","LeaveApplication",
  "FundDemand","FundDistribution","CampBudget","Camp",
  "ChargeHandover","Ticket","Message","MasterData",
];

const MODULE_LABELS: Record<string, string> = {
  TDRequisition: "TD Requisitions", GCITDRequisition: "GCI TD",
  LeaveApplication: "Leave", FundDemand: "Fund Demands",
  FundDistribution: "Fund Distribution", CampBudget: "Camp Budget",
  Camp: "Camps", ChargeHandover: "Charge Handover",
  Ticket: "Tickets", Message: "Messages", MasterData: "Master Data",
};

const ROLE_COLORS: Record<string, string> = {
  Admin: "bg-purple-100 text-purple-700", AO: "bg-blue-100 text-blue-700",
  CO: "bg-green-100 text-green-700", Viewer: "bg-slate-100 text-slate-600",
};

interface Member { id: string; username: string; name: string; rank: string; role: string; unit: string; status: string }
interface PermRow { module: string; canRead: boolean; canWrite: boolean; canApprove: boolean; isOverride: boolean }

export default function AccessControlPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<Member | null>(null);
  const [perms, setPerms] = useState<Record<string, PermRow>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/members").then(r => r.json()).then(j => setMembers(j.data ?? []));
  }, []);

  const loadPerms = useCallback(async (member: Member) => {
    setSelected(member);
    const res = await fetch(`/api/admin/permissions?username=${member.username}`);
    const j = await res.json();
    const map: Record<string, PermRow> = {};
    // Init all modules with defaults (no override)
    MODULES.forEach(m => { map[m] = { module: m, canRead: true, canWrite: false, canApprove: false, isOverride: false }; });
    // Apply DB overrides
    (j.data ?? []).forEach((p: { module: string; canRead: boolean; canWrite: boolean; canApprove: boolean }) => {
      map[p.module] = { module: p.module, canRead: p.canRead, canWrite: p.canWrite, canApprove: p.canApprove, isOverride: true };
    });
    setPerms(map);
  }, []);

  const toggle = (module: string, field: "canRead" | "canWrite" | "canApprove") => {
    setPerms(p => ({ ...p, [module]: { ...p[module], [field]: !p[module][field], isOverride: true } }));
  };

  const savePerms = async () => {
    if (!selected) return;
    setSaving(true);
    await Promise.all(
      Object.values(perms).filter(p => p.isOverride).map(p =>
        fetch("/api/admin/permissions", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: selected.username, module: p.module, canRead: p.canRead, canWrite: p.canWrite, canApprove: p.canApprove }),
        })
      )
    );
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const resetModule = async (module: string) => {
    if (!selected) return;
    await fetch("/api/admin/permissions", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: selected.username, module }),
    });
    setPerms(p => ({ ...p, [module]: { ...p[module], isOverride: false } }));
  };

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.username.toLowerCase().includes(search.toLowerCase()) ||
    m.unit.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader title="Access Control" subtitle="Manage per-user module permissions">
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
          <Shield size={14} className="text-amber-600" />
          <span className="text-xs text-amber-700 font-medium">Admin only</span>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Member list */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-3 border-b border-slate-100">
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search members..." className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400" />
          </div>
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {filtered.length === 0 && <p className="px-4 py-8 text-center text-slate-400 text-sm">No active members</p>}
            {filtered.map(m => (
              <button key={m.id} onClick={() => loadPerms(m)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors ${selected?.id === m.id ? "bg-blue-50 border-l-2 border-blue-500" : ""}`}>
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                  <User size={14} className="text-slate-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{m.rank} {m.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${ROLE_COLORS[m.role] ?? "bg-slate-100 text-slate-600"}`}>{m.role}</span>
                    <span className="text-xs text-slate-400 truncate">{m.unit}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Permission matrix */}
        <div className="lg:col-span-2">
          {!selected ? (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex items-center justify-center h-64">
              <div className="text-center">
                <Shield size={32} className="text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">Select a member to manage permissions</p>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div>
                  <p className="font-semibold text-slate-800">{selected.rank} {selected.name}</p>
                  <p className="text-xs text-slate-400 font-mono">@{selected.username} · {selected.unit}</p>
                </div>
                <div className="flex items-center gap-2">
                  {saved && <span className="flex items-center gap-1 text-xs text-green-600"><CheckCircle size={13} /> Saved</span>}
                  <button onClick={savePerms} disabled={saving}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-60">
                    <Save size={13} /> {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Module</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Read</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Write</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Approve</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Override</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Reset</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MODULES.map(mod => {
                      const p = perms[mod] ?? { canRead: true, canWrite: false, canApprove: false, isOverride: false };
                      return (
                        <tr key={mod} className={`hover:bg-slate-50 ${p.isOverride ? "bg-amber-50/40" : ""}`}>
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-slate-700">{MODULE_LABELS[mod] ?? mod}</p>
                          </td>
                          {(["canRead","canWrite","canApprove"] as const).map(field => (
                            <td key={field} className="px-4 py-3 text-center">
                              <button onClick={() => toggle(mod, field)}
                                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                                  p[field]
                                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                    : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                                }`}>
                                {p[field] ? "Yes" : "No"}
                              </button>
                            </td>
                          ))}
                          <td className="px-4 py-3 text-center">
                            {p.isOverride
                              ? <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">Custom</span>
                              : <span className="text-xs text-slate-400">Role default</span>}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {p.isOverride && (
                              <button onClick={() => resetModule(mod)} title="Reset to role default"
                                className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600">
                                <RotateCcw size={13} />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
                <p className="text-xs text-slate-400">
                  Amber rows have custom overrides. "Reset" removes the override and reverts to role default.
                  Changes only apply to DB members — demo users always use role defaults.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
