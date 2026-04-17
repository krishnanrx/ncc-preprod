"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import StatusBadge from "@/components/StatusBadge";
import Link from "next/link";

interface Dist { id: string; unit: string; codeHead: string; amount: number; distributedBy: string; status: string; createdAt: string }

export default function GpHQDistributionPage() {
  const [list, setList] = useState<Dist[]>([]);

  useEffect(() => {
    fetch("/api/funds/distributions").then(r => r.json()).then(j => setList(j.data));
  }, []);

  const exportData = list.map(r => ({ "Code Head": r.codeHead, "Amount (₹)": r.amount, "Date Allotted": new Date(r.createdAt).toLocaleDateString(), Unit: r.unit, Status: r.status }));

  return (
    <div>
      <PageHeader title="Funds Distribution to GP HQ" subtitle="GP HQ level fund distribution">
        <ExportMenu filename="gp-hq-distribution" data={exportData} />
        <Link href="/funds/expenditure" className="px-3 py-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200 text-sm">Unit Fund Expenditure</Link>
        <Link href="/funds/expenditure" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ Add Expenditure</Link>
      </PageHeader>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Code Head","Amount (₹)","Date Allotted","Unit","Status","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No distributions</td></tr>}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800 max-w-[180px] truncate">{row.codeHead}</td>
                  <td className="px-4 py-3 font-semibold text-blue-700">₹{row.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.unit}</td>
                  <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Link href="/funds/request" className="px-2 py-1 text-xs rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 whitespace-nowrap">Demand Funds</Link>
                      <Link href="/funds/expenditure" className="px-2 py-1 text-xs rounded-lg bg-green-50 text-green-600 hover:bg-green-100 whitespace-nowrap">Add Expenditure</Link>
                    </div>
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
