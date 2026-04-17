"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";

interface Summary {
  totalAllotted: number; totalDistributed: number; totalExpended: number; balance: number;
  byCodeHead: Record<string, { allotted: number; distributed: number; expended: number }>;
}

const CODE_HEAD_LABELS: Record<string, string> = {
  "Movement of Personnel & GCI Claims": "Movement of Personnel & GCI Claims",
  "Stores": "Stores",
  "Clothing": "Clothing",
  "Stitching Charges": "Stitching Charges",
  "Equipment Maintenance": "Equipment Maintenance",
  "Ammunition": "Ammunition",
  "Vehicle Maintenance": "Vehicle Maintenance",
  "Currency Conversion": "Currency Conversion",
  "Other Stores": "Other Stores",
  "IT Hardware / Software / Training": "IT Hardware / Software / Training",
  "Camps / Training": "Camps / Training",
};

export default function StateOfAllotmentPage() {
  const [data, setData] = useState<Summary | null>(null);

  useEffect(() => {
    fetch("/api/funds/summary").then(r => r.json()).then(setData);
  }, []);

  if (!data) return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>;

  const rows = Object.keys(CODE_HEAD_LABELS).map(ch => {
    const v = data.byCodeHead[ch] ?? { allotted: 0, distributed: 0, expended: 0 };
    const withdrawn = v.distributed;
    const surrendered = Math.max(0, v.allotted - v.distributed - v.expended);
    const balance = v.allotted - v.expended - surrendered;
    return { category: ch, allotted: v.allotted, withdrawn, expended: v.expended, surrender: surrendered, balance };
  });

  const totals = rows.reduce((acc, r) => ({
    allotted: acc.allotted + r.allotted,
    withdrawn: acc.withdrawn + r.withdrawn,
    expended: acc.expended + r.expended,
    surrender: acc.surrender + r.surrender,
    balance: acc.balance + r.balance,
  }), { allotted: 0, withdrawn: 0, expended: 0, surrender: 0, balance: 0 });

  const exportData = rows.map(r => ({
    Category: r.category,
    "Allotted (₹)": r.allotted,
    "Withdrawn (₹)": r.withdrawn,
    "Expended (₹)": r.expended,
    "Surrender (₹)": r.surrender,
    "Balance (₹)": r.balance,
  }));

  const fmt = (v: number) => v === 0 ? "—" : `₹${v.toLocaleString()}`;

  return (
    <div>
      <PageHeader title="State of Allotment & Expenditure" subtitle="Financial overview — all code heads">
        <ExportMenu filename="state-of-allotment" data={exportData} />
      </PageHeader>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category / Description</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-blue-600 uppercase tracking-wider whitespace-nowrap">Allotted</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-purple-600 uppercase tracking-wider whitespace-nowrap">Withdrawn</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-red-600 uppercase tracking-wider whitespace-nowrap">Expended</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-orange-600 uppercase tracking-wider whitespace-nowrap">Surrender</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-green-600 uppercase tracking-wider whitespace-nowrap">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(row => (
                <tr key={row.category} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{row.category}</td>
                  <td className="px-4 py-3 text-right text-blue-700 font-semibold">{fmt(row.allotted)}</td>
                  <td className="px-4 py-3 text-right text-purple-700">{fmt(row.withdrawn)}</td>
                  <td className="px-4 py-3 text-right text-red-600">{fmt(row.expended)}</td>
                  <td className="px-4 py-3 text-right text-orange-600">{fmt(row.surrender)}</td>
                  <td className="px-4 py-3 text-right font-bold text-green-700">{fmt(row.balance)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 bg-slate-50">
                <td className="px-4 py-3 font-bold text-slate-800">TOTAL</td>
                <td className="px-4 py-3 text-right font-bold text-blue-700">₹{totals.allotted.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-bold text-purple-700">₹{totals.withdrawn.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-bold text-red-600">₹{totals.expended.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-bold text-orange-600">₹{totals.surrender.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-bold text-green-700">₹{totals.balance.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <p className="text-xs font-semibold text-slate-600 mb-2">Column Definitions</p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs text-slate-500">
          <div><span className="font-semibold text-blue-600">Allotted</span> — Total funds received</div>
          <div><span className="font-semibold text-purple-600">Withdrawn</span> — Funds transferred</div>
          <div><span className="font-semibold text-red-600">Expended</span> — Used funds</div>
          <div><span className="font-semibold text-orange-600">Surrender</span> — Returned funds</div>
          <div><span className="font-semibold text-green-600">Balance</span> — Remaining</div>
        </div>
      </div>
    </div>
  );
}
