"use client";
import { useEffect, useState, useCallback } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import { Search, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

const UNITS = ["All", "1 NCC BN", "2 NCC BN", "3 NCC BN", "4 NCC BN", "5 NCC BN", "Naval Unit", "Air Sqn"];
const PAGE_SIZE = 10;

const STATUS_COLORS: Record<string, string> = {
  Active:   "bg-green-100 text-green-700 border-green-200",
  Inactive: "bg-amber-100 text-amber-700 border-amber-200",
  Rejected: "bg-red-100   text-red-600   border-red-200",
};

interface Member {
  id: string; username: string; name: string; rank: string;
  unit: string; appointment: string; role: string; status: string;
  lastLogin: string | null; lastLoginIp: string | null;
  lastLoginLat: number | null; lastLoginLng: number | null; createdAt: string;
}

function fmt(d: string | null) {
  if (!d) return "Never";
  return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function MembersPage() {
  const [list, setList] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [unit, setUnit] = useState("All");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchList = useCallback(() => {
    const params = new URLSearchParams();
    if (unit !== "All") params.set("unit", unit);
    if (search.trim()) params.set("search", search.trim());
    fetch(`/api/members?${params}`).then(r => r.json()).then(j => { setList(j.data ?? []); setPage(1); });
  }, [unit, search]);

  useEffect(() => {
    const t = setTimeout(fetchList, 300);
    return () => clearTimeout(t);
  }, [fetchList]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this member?")) return;
    setDeleting(id);
    await fetch(`/api/members/${id}`, { method: "DELETE" });
    setDeleting(null);
    fetchList();
  };

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const paged = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportData = list.map(m => ({
    Unit: m.unit, Rank: m.rank, Name: m.name, Appointment: m.appointment,
    Role: m.role, Status: m.status, "Last Login": fmt(m.lastLogin),
    "IP Address": m.lastLoginIp ?? "",
    "Coordinates": m.lastLoginLat != null ? `${m.lastLoginLat}, ${m.lastLoginLng}` : "",
  }));

  return (
    <div>
      <PageHeader title="All Members" subtitle="Search, filter and manage system members">
        <ExportMenu filename="members" data={exportData} />
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name..."
            className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400" />
        </div>
        <select value={unit} onChange={e => setUnit(e.target.value)}
          className="bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer">
          {UNITS.map(u => <option key={u}>{u}</option>)}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {["Unit", "Rank & Name", "Appointment", "Role", "Status", "Last Login", "IP Address", "Coordinates", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-slate-400 text-sm">No members found</td></tr>
              )}
              {paged.map(m => (
                <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-600 text-xs whitespace-nowrap">{m.unit}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{m.rank} {m.name}</p>
                    <p className="text-xs text-slate-400 font-mono">@{m.username}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{m.appointment}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full font-medium">{m.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${STATUS_COLORS[m.status] ?? STATUS_COLORS.Inactive}`}>{m.status}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{fmt(m.lastLogin)}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs font-mono whitespace-nowrap">
                    {m.lastLoginIp ?? <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                    {m.lastLoginLat != null && m.lastLoginLng != null ? (
                      <a
                        href={`https://maps.google.com/?q=${m.lastLoginLat},${m.lastLoginLng}`}
                        target="_blank" rel="noopener noreferrer"
                        className="text-blue-600 hover:underline font-mono"
                      >
                        {m.lastLoginLat.toFixed(4)}, {m.lastLoginLng.toFixed(4)}
                      </a>
                    ) : <span className="text-slate-300">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(m.id)} disabled={deleting === m.id}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors disabled:opacity-40">
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, list.length)} of {list.length}
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-40">
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${n === page ? "bg-blue-600 text-white" : "hover:bg-slate-100 text-slate-600"}`}>
                  {n}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 disabled:opacity-40">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
