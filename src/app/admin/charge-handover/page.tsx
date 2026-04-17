"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { ArrowRightLeft, CheckCircle, Clock, Archive, PlusCircle } from "lucide-react";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const card = "bg-white border border-slate-200 rounded-xl p-5 shadow-sm";

const APPOINTMENTS = ["Cdr", "Gp Cdr", "CO", "OC", "Adjt", "QM", "AO", "Trg Offr", "Supdt", "SO"];

interface Handover {
  id: string; fromAppt: string; toAppt: string; transferDate: string;
  reason: string | null; approvedBy: string | null; status: string; createdAt: string;
}

function fmt(d: string) { return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }

export default function ChargeHandoverPage() {
  const [list, setList] = useState<Handover[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ fromAppt: APPOINTMENTS[0], toAppt: APPOINTMENTS[1], transferDate: "", reason: "" });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const fetchList = () => fetch("/api/charge-handovers").then(r => r.json()).then(j => setList(j.data ?? []));
  useEffect(() => { fetchList(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/charge-handovers", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, status: "Requested" }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowForm(false); fetchList(); }, 1200);
  };

  const handleApprove = async (id: string) => {
    await fetch(`/api/charge-handovers/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Holding", approvedBy: "Approval Authority" }),
    });
    fetchList();
  };

  const handleRevert = async (id: string) => {
    await fetch(`/api/charge-handovers/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Archived" }),
    });
    fetchList();
  };

  const requested = list.filter(h => h.status === "Requested");
  const holding = list.filter(h => h.status === "Holding");
  const past = list.filter(h => h.status === "Archived");

  return (
    <div className="max-w-3xl">
      <PageHeader title="Charge Handover" subtitle="Authority transfer & command delegation">
        <button onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">
          <PlusCircle size={14} /> New Request
        </button>
      </PageHeader>

      {/* Request Form */}
      {showForm && (
        <div className={card + " mb-5"}>
          <div className="flex items-center gap-2 mb-4">
            <ArrowRightLeft size={15} className="text-blue-600" />
            <p className="text-sm font-semibold text-slate-700">Charge Transfer Request</p>
          </div>
          {success ? (
            <div className="flex items-center gap-2 text-green-600 text-sm font-medium py-2">
              <CheckCircle size={16} /> Request submitted successfully
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className={lbl}>Transfer From (Appointment) *</label>
                  <select required value={form.fromAppt} onChange={e => set("fromAppt", e.target.value)} className={inp + " cursor-pointer"}>
                    {APPOINTMENTS.map(a => <option key={a}>{a}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Transfer To (Appointment) *</label>
                  <select required value={form.toAppt} onChange={e => set("toAppt", e.target.value)} className={inp + " cursor-pointer"}>
                    {APPOINTMENTS.map(a => <option key={a}>{a}</option>)}
                  </select>
                </div>
                <div><label className={lbl}>Date of Charge Transfer *</label>
                  <input required type="date" value={form.transferDate} onChange={e => set("transferDate", e.target.value)} className={inp} />
                </div>
                <div><label className={lbl}>Reason</label>
                  <input value={form.reason} onChange={e => set("reason", e.target.value)} placeholder="e.g. Annual Leave, Course" className={inp} />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" disabled={loading}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60">
                  {loading ? "Submitting..." : "Submit Query"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-sm hover:bg-slate-50">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* H/O Requested */}
      <div className={card + " mb-4"}>
        <div className="flex items-center gap-2 mb-3">
          <Clock size={15} className="text-amber-500" />
          <p className="text-sm font-semibold text-slate-700">H/O Requested</p>
          {requested.length > 0 && <span className="ml-auto text-xs bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-medium">{requested.length} pending</span>}
        </div>
        {requested.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">No pending requests</p>
        ) : (
          <div className="space-y-2">
            {requested.map(h => (
              <div key={h.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-amber-50 border border-amber-100 rounded-lg">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                    <span>{h.fromAppt}</span>
                    <ArrowRightLeft size={13} className="text-slate-400" />
                    <span>{h.toAppt}</span>
                  </div>
                  <p className="text-xs text-slate-500">Transfer Date: {fmt(h.transferDate)}{h.reason ? ` · ${h.reason}` : ""}</p>
                  <p className="text-xs text-slate-400">Submitted: {fmt(h.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={h.status} />
                  <button onClick={() => handleApprove(h.id)}
                    className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium">
                    Approve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Holding */}
      <div className={card + " mb-4"}>
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle size={15} className="text-green-600" />
          <p className="text-sm font-semibold text-slate-700">Holding (Active Delegation)</p>
        </div>
        {holding.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">No active charge delegation</p>
        ) : (
          <div className="space-y-2">
            {holding.map(h => (
              <div key={h.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-green-50 border border-green-100 rounded-lg">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <span>{h.fromAppt}</span>
                    <ArrowRightLeft size={13} className="text-green-600" />
                    <span>{h.toAppt}</span>
                  </div>
                  <p className="text-xs text-slate-500">Since: {fmt(h.transferDate)}{h.approvedBy ? ` · Approved by ${h.approvedBy}` : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded-full font-medium">Active</span>
                  <button onClick={() => handleRevert(h.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-600 hover:bg-slate-700 text-white text-xs font-medium">
                    Revert
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Records */}
      <div className={card}>
        <div className="flex items-center gap-2 mb-3">
          <Archive size={15} className="text-slate-400" />
          <p className="text-sm font-semibold text-slate-700">Past Records</p>
        </div>
        {past.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">No archived records</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100">
                  {["From", "To", "Transfer Date", "Reason", "Status"].map(h => (
                    <th key={h} className="px-3 py-2 text-left font-semibold text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {past.map(h => (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-700">{h.fromAppt}</td>
                    <td className="px-3 py-2 text-slate-700">{h.toAppt}</td>
                    <td className="px-3 py-2 text-slate-500">{fmt(h.transferDate)}</td>
                    <td className="px-3 py-2 text-slate-500">{h.reason || "—"}</td>
                    <td className="px-3 py-2"><StatusBadge status={h.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
