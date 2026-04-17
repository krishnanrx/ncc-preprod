"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import FilterTabs from "@/components/FilterTabs";
import StatusBadge from "@/components/StatusBadge";
import { CheckCircle, Zap } from "lucide-react";
import { useUnits, useCodeHeads } from "@/lib/useMaster";

interface Dist { id: string; unit: string; codeHead: string; amount: number; distributedBy: string; status: string; cdaLetter?: string; createdAt: string }

export default function DistributeFundsPage() {
  const units = useUnits();
  const codeHeads = useCodeHeads();
  const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
  const lbl = "block text-xs font-medium text-slate-600 mb-1";
  const [list, setList] = useState<Dist[]>([]);
  const [filter, setFilter] = useState("All");
  const [_tab, _setTab] = useState<"single" | "bulk">("single");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [single, setSingle] = useState({ unit: "", codeHead: "", amount: "" });
  const [bulk, setBulk] = useState({ codeHead: "", amount: "" });

  const fetchList = () => fetch(`/api/funds/distributions?status=${filter}`).then(r => r.json()).then(j => setList(j.data));
  useEffect(() => { fetchList(); }, [filter]);

  const submitSingle = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await fetch("/api/funds/distributions", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ unit: single.unit, codeHead: single.codeHead, amount: parseFloat(single.amount) }),
    });
    setLoading(false); setSuccess("single"); fetchList();
    setTimeout(() => setSuccess(""), 1500);
  };

  const submitBulk = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    await Promise.all(units.map(unit =>
      fetch("/api/funds/distributions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unit, codeHead: bulk.codeHead, amount: parseFloat(bulk.amount) }),
      })
    ));
    setLoading(false); setSuccess("bulk"); fetchList();
    setTimeout(() => setSuccess(""), 1500);
  };

  const exportData = list.map(r => ({ Unit: r.unit, "Code Head": r.codeHead, "Amount (₹)": r.amount, "Distributed By": r.distributedBy, Status: r.status, "CDA Letter": r.cdaLetter ?? "" }));

  return (
    <div>
      <PageHeader title="Distribute Funds" subtitle="Allocate funds to units">
        <ExportMenu filename="fund-distributions" data={exportData} />
      </PageHeader>

      {/* Form tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Single */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-4">Single Distribution</p>
          {success === "single" ? (
            <div className="flex items-center gap-2 text-green-600 py-2"><CheckCircle size={18} /> Distributed successfully</div>
          ) : (
            <form onSubmit={submitSingle} className="space-y-3">
              <div><label className={lbl}>Unit *</label>
                <select required value={single.unit} onChange={e => setSingle(p => ({ ...p, unit: e.target.value }))} className={inp}>
                  <option value="">Select Unit</option>
                  {units.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div><label className={lbl}>Code Head *</label>
                <select required value={single.codeHead} onChange={e => setSingle(p => ({ ...p, codeHead: e.target.value }))} className={inp}>
                  <option value="">Select Code Head</option>
                  {codeHeads.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className={lbl}>Amount Allotted (₹) *</label>
                <input required type="number" min="0" step="0.01" value={single.amount} onChange={e => setSingle(p => ({ ...p, amount: e.target.value }))} placeholder="0.00" className={inp} />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">Submit Query</button>
            </form>
          )}
        </div>

        {/* Bulk */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={15} className="text-yellow-500" />
            <p className="text-sm font-semibold text-slate-700">Bulk Distribution (All Units)</p>
          </div>
          {success === "bulk" ? (
            <div className="flex items-center gap-2 text-green-600 py-2"><CheckCircle size={18} /> Distributed to all {units.length} units</div>
          ) : (
            <form onSubmit={submitBulk} className="space-y-3">
              <div><label className={lbl}>Code Head *</label>
                <select required value={bulk.codeHead} onChange={e => setBulk(p => ({ ...p, codeHead: e.target.value }))} className={inp}>
                  <option value="">Select Code Head</option>
                  {codeHeads.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className={lbl}>Amount per Unit (₹) *</label>
                <input required type="number" min="0" step="0.01" value={bulk.amount} onChange={e => setBulk(p => ({ ...p, amount: e.target.value }))} placeholder="0.00" className={inp} />
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 text-xs text-yellow-700">
                Will distribute to: {units.join(", ")}
              </div>
              <button type="submit" disabled={loading} className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm">Distribute to All Units</button>
            </form>
          )}
        </div>
      </div>

      {/* Distribution List */}
      <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
        <p className="text-sm font-semibold text-slate-700">Distribution List</p>
        <FilterTabs value={filter} onChange={setFilter} />
      </div>
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Code Head","Amount (₹)","Unit","Distributed By","Status","CDA Letter","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-400">No distributions yet</td></tr>}
              {list.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800 max-w-[180px] truncate">{row.codeHead}</td>
                  <td className="px-4 py-3 font-semibold text-blue-700">₹{row.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.unit}</td>
                  <td className="px-4 py-3 text-slate-500">{row.distributedBy}</td>
                  <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-3 text-slate-500">{row.cdaLetter ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button className="px-2 py-1 text-xs rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 whitespace-nowrap">Distribute</button>
                      <button className="px-2 py-1 text-xs rounded-lg bg-green-50 text-green-600 hover:bg-green-100 whitespace-nowrap">Approve</button>
                      <button className="px-2 py-1 text-xs rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 whitespace-nowrap">CDA Letter</button>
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
