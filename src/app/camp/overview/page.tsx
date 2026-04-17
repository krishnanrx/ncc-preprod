"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { MapPin, Calendar, Users, Tent } from "lucide-react";

interface Camp {
  id: string; campType: string; catcNo: string; location: string;
  govtCadets: number; sfCadets: number; fsfsCadets: number;
  govtAno: number; sfAno: number; fsfsAno: number;
  dateFrom: string; dateTo: string; details?: string; status: string;
}

export default function CampOverviewPage() {
  const [camps, setCamps] = useState<Camp[]>([]);

  useEffect(() => {
    fetch("/api/camps").then(r => r.json()).then(j => setCamps(j.data));
  }, []);

  const now = new Date();
  const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const active = camps.filter(c => c.status === "Active");
  const next30 = camps.filter(c => {
    const d = new Date(c.dateFrom);
    return d >= now && d <= in30;
  });

  const totalCadets = (c: Camp) => c.govtCadets + c.sfCadets + c.fsfsCadets;

  const CampCard = ({ c }: { c: Camp }) => (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="font-semibold text-slate-800">{c.campType} — {c.catcNo}</p>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={11} /> {c.location}</p>
        </div>
        <StatusBadge status={c.status} />
      </div>
      <div className="flex items-center gap-1 text-xs text-slate-500 mb-3">
        <Calendar size={11} /> {new Date(c.dateFrom).toLocaleDateString()} – {new Date(c.dateTo).toLocaleDateString()}
      </div>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-blue-50 rounded-lg p-2 border border-blue-100">
          <p className="text-xs text-blue-600 font-medium">Planned Strength</p>
          <p className="text-lg font-bold text-blue-700">{totalCadets(c)}</p>
          <p className="text-xs text-blue-500">Govt {c.govtCadets} | SF {c.sfCadets} | FSFS {c.fsfsCadets}</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
          <p className="text-xs text-slate-600 font-medium flex items-center gap-1"><Users size={11} /> ANO Count</p>
          <p className="text-lg font-bold text-slate-700">{c.govtAno + c.sfAno + c.fsfsAno}</p>
          <p className="text-xs text-slate-500">Govt {c.govtAno} | SF {c.sfAno} | FSFS {c.fsfsAno}</p>
        </div>
      </div>
      {c.details && <p className="text-xs text-slate-500 border-t border-slate-100 pt-2">{c.details}</p>}
    </div>
  );

  return (
    <div>
      <PageHeader title="Camp Overview" subtitle="CATC planned across all units" />

      {/* Active */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <p className="text-sm font-semibold text-slate-700">Current CATCs — Active ({active.length})</p>
        </div>
        {active.length === 0
          ? <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 shadow-sm">No active camps</div>
          : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{active.map(c => <CampCard key={c.id} c={c} />)}</div>
        }
      </div>

      {/* Next 30 days */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Tent size={15} className="text-blue-600" />
          <p className="text-sm font-semibold text-slate-700">CATCs in Next 30 Days ({next30.length})</p>
        </div>
        {next30.length === 0
          ? <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 shadow-sm">No camps in next 30 days</div>
          : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm mb-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      {["Unit/CATC No","Group","From → To","Location","Planned Strength","Status"].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {next30.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-800">{c.catcNo}</td>
                        <td className="px-4 py-3 text-slate-600">{c.campType}</td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(c.dateFrom).toLocaleDateString()} – {new Date(c.dateTo).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-slate-600">{c.location}</td>
                        <td className="px-4 py-3 text-slate-700 font-medium">{totalCadets(c)}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        }
      </div>

      {/* All camps grid */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-3">All Unit-wise Camp Cards ({camps.length})</p>
        {camps.length === 0
          ? <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 shadow-sm">No camps found</div>
          : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{camps.map(c => <CampCard key={c.id} c={c} />)}</div>
        }
      </div>
    </div>
  );
}
