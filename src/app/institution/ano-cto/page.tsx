"use client";
import { useEffect, useState } from "react";
import { Trash2, Pencil } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Link from "next/link";

interface AnoCto {
  id: string; category: string; number: string; rank: string; name: string;
  mobile?: string; unit?: string;
  institution: { name: string; unit: string };
}

export default function AnoCtoListPage() {
  const [data, setData] = useState<AnoCto[]>([]);
  const [editRow, setEditRow] = useState<AnoCto | null>(null);

  const fetchData = () => fetch("/api/ano-ctos").then(r => r.json()).then(j => setData(j.data));
  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    await fetch(`/api/ano-ctos/${id}`, { method: "DELETE" });
    fetchData();
  };

  const handleUpdate = async () => {
    if (!editRow) return;
    await fetch(`/api/ano-ctos/${editRow.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rank: editRow.rank, name: editRow.name, mobile: editRow.mobile, unit: editRow.unit }),
    });
    setEditRow(null); fetchData();
  };

  const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 text-sm focus:outline-none focus:border-blue-500";

  return (
    <div>
      <PageHeader title="ANO / CTO List" subtitle="All ANOs and CTOs">
        <Link href="/institution/add-ano" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ Add ANO/CTO</Link>
      </PageHeader>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["ID/Number","Category","Rank","Name","Unit","Institute","Mobile","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No ANO/CTO records found</td></tr>}
              {data.map(row => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-slate-600 text-xs">{row.number}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${row.category === "ANO" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>{row.category}</span></td>
                  <td className="px-4 py-3 text-slate-600">{row.rank}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
                  <td className="px-4 py-3 text-slate-600">{row.unit ?? row.institution.unit}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-[160px] truncate">{row.institution.name}</td>
                  <td className="px-4 py-3 text-slate-500">{row.mobile ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setEditRow(row)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Pencil size={13} /></button>
                      <button onClick={() => handleDelete(row.id)} className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="text-slate-800 font-bold mb-4">Update ANO/CTO</h2>
            <div className="space-y-3">
              {[["Rank","rank"],["Name","name"],["Mobile","mobile"],["Unit","unit"]].map(([label, key]) => (
                <div key={key}>
                  <label className="text-xs text-slate-500 mb-1 block">{label}</label>
                  <input value={(editRow as any)[key] ?? ""} onChange={e => setEditRow({ ...editRow, [key]: e.target.value } as AnoCto)} className={inp} />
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
