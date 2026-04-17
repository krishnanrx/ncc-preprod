"use client";
import { useEffect, useState } from "react";
import { Trash2, Pencil, MapPin, Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Link from "next/link";

interface Institution {
  id: string; unit: string; group?: string; name: string; type: string;
  govtVacancy: number; sfVacancy: number; fsfsVacancy: number; totalVacancy: number;
  latitude?: number; longitude?: number;
}

const ITEMS_PER_PAGE = 10;

export default function InstitutionListPage() {
  const [data, setData] = useState<Institution[]>([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editRow, setEditRow] = useState<Institution | null>(null);

  const fetchData = (search = "") => fetch(`/api/institutions?q=${search}`).then(r => r.json()).then(j => setData(j.data));
  useEffect(() => { fetchData(q); }, [q]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this institution?")) return;
    await fetch(`/api/institutions/${id}`, { method: "DELETE" });
    fetchData(q);
  };

  const handleUpdate = async () => {
    if (!editRow) return;
    await fetch(`/api/institutions/${editRow.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ govtVacancy: editRow.govtVacancy, sfVacancy: editRow.sfVacancy, fsfsVacancy: editRow.fsfsVacancy, totalVacancy: editRow.totalVacancy }),
    });
    setEditRow(null); fetchData(q);
  };

  const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500";
  const paginated = data.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);

  return (
    <div>
      <PageHeader title="Educational Institutions" subtitle="All registered institutions">
        <Link href="/institution/add" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ Add Institution</Link>
      </PageHeader>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Search institutions..." className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500" />
        </div>
        <p className="text-xs text-slate-400">{data.length} records</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Unit","Group","Institute Name","Type","Govt Vacancy","SF Vacancy","FSFS Vacancy","Total","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-slate-400">No institutions found</td></tr>}
              {paginated.map(row => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.unit}</td>
                  <td className="px-4 py-3 text-slate-600">{row.group ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-800 font-medium">{row.name}</td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">{row.type}</span></td>
                  <td className="px-4 py-3 text-center text-slate-700">{row.govtVacancy}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{row.sfVacancy}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{row.fsfsVacancy}</td>
                  <td className="px-4 py-3 text-center font-semibold text-blue-600">{row.totalVacancy}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setEditRow(row)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Pencil size={13} /></button>
                      <button onClick={() => handleDelete(row.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><Trash2 size={13} /></button>
                      {row.latitude && row.longitude && (
                        <a href={`https://maps.google.com/?q=${row.latitude},${row.longitude}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"><MapPin size={13} /></a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50">
            <p className="text-xs text-slate-500">Page {page} of {totalPages}</p>
            <div className="flex gap-1">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 rounded-lg text-xs bg-white border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50">Prev</button>
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 rounded-lg text-xs bg-white border border-slate-200 text-slate-600 disabled:opacity-40 hover:bg-slate-50">Next</button>
            </div>
          </div>
        )}
      </div>

      {editRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-slate-800 font-bold mb-1">Update Vacancies</h2>
            <p className="text-xs text-slate-500 mb-4">{editRow.name}</p>
            <div className="space-y-3">
              {[["Govt Vacancy","govtVacancy"],["SF Vacancy","sfVacancy"],["FSFS Vacancy","fsfsVacancy"],["Total Vacancy","totalVacancy"]].map(([label, key]) => (
                <div key={key}>
                  <label className="text-xs text-slate-500 mb-1 block">{label}</label>
                  <input type="number" min="0" value={(editRow as any)[key]} onChange={e => setEditRow({ ...editRow, [key]: +e.target.value } as Institution)} className={inp} />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleUpdate} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 text-sm font-medium">Save</button>
              <button onClick={() => setEditRow(null)} className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-lg py-2 text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
