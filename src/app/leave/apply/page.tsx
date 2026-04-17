"use client";
import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import { FileText, Calendar, Info, User, CheckCircle } from "lucide-react";
import { useUnits } from "@/lib/useMaster";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const card = "bg-white border border-slate-200 rounded-xl p-5 mb-4 shadow-sm";
const sel = inp + " cursor-pointer";

const LEAVE_TYPES = ["AL", "CL", "RH", "ML", "PL", "SL"];
const PREFIX_SUFFIX_REASONS = ["Sunday", "Holiday", "Gazetted Holiday", "Restricted Holiday"];

function calcDays(from: string, to: string) {
  if (!from || !to) return 0;
  const d = (new Date(to).getTime() - new Date(from).getTime()) / 86400000;
  return d >= 0 ? d + 1 : 0;
}

export default function ApplyLeavePage() {
  const units = useUnits();
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    officerName: "", appointment: "", unit: "",
    leaveType: "AL", dateFrom: "", dateTo: "",
    prefix1: "", prefix2: "", suffix1: "", suffix2: "",
    prefixReason: "", suffixReason: "",
    alAvailable: "", clAvailable: "", rhAvailable: "",
    dutyArrangement: "", offrsRemaining: "", addressDuringLeave: "",
  });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const leaveDays = calcDays(form.dateFrom, form.dateTo);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/leave/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        alAvailable: parseInt(form.alAvailable) || 0,
        clAvailable: parseInt(form.clAvailable) || 0,
        rhAvailable: parseInt(form.rhAvailable) || 0,
        offrsRemaining: parseInt(form.offrsRemaining) || 0,
        status: "Pending",
      }),
    });
    setLoading(false);
    setSuccess(true);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
        <CheckCircle size={32} className="text-green-600" />
      </div>
      <p className="text-slate-800 font-semibold text-lg">Leave Application Submitted</p>
      <p className="text-slate-500 text-sm">Your application is pending CO approval.</p>
      <button onClick={() => { setSuccess(false); setForm({ officerName: "", appointment: "", unit: "", leaveType: "AL", dateFrom: "", dateTo: "", prefix1: "", prefix2: "", suffix1: "", suffix2: "", prefixReason: "", suffixReason: "", alAvailable: "", clAvailable: "", rhAvailable: "", dutyArrangement: "", offrsRemaining: "", addressDuringLeave: "" }); }}
        className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
        Apply Another
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <PageHeader title="Apply Leave" subtitle="Submit a new leave application" />
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Officer Details */}
        <div className={card}>
          <div className="flex items-center gap-2 mb-4">
            <User size={15} className="text-blue-600" />
            <p className="text-sm font-semibold text-slate-700">Officer Details</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Officer Name *</label><input required value={form.officerName} onChange={e => set("officerName", e.target.value)} placeholder="Full Name" className={inp} /></div>
            <div><label className={lbl}>Appointment *</label><input required value={form.appointment} onChange={e => set("appointment", e.target.value)} placeholder="e.g. Capt" className={inp} /></div>
            <div><label className={lbl}>Unit *</label>
              <select required value={form.unit} onChange={e => set("unit", e.target.value)} className={sel}>
                <option value="">Select Unit</option>
                {units.map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Leave Details */}
        <div className={card}>
          <div className="flex items-center gap-2 mb-4">
            <FileText size={15} className="text-blue-600" />
            <p className="text-sm font-semibold text-slate-700">Leave Details</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Leave Type *</label>
              <select value={form.leaveType} onChange={e => set("leaveType", e.target.value)} className={sel}>
                {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="sm:col-span-1" />
            <div><label className={lbl}>Date From *</label><input required type="date" value={form.dateFrom} onChange={e => set("dateFrom", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Date To *</label><input required type="date" value={form.dateTo} onChange={e => set("dateTo", e.target.value)} className={inp} /></div>
          </div>
          {leaveDays > 0 && (
            <p className="mt-3 text-xs text-blue-600 font-medium bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
              Total Leave Days: {leaveDays} day{leaveDays !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Prefix / Suffix */}
        <div className={card}>
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={15} className="text-blue-600" />
            <p className="text-sm font-semibold text-slate-700">Prefix / Suffix</p>
          </div>
          <p className="text-xs text-slate-400 mb-4">Days adjoining leave (Sundays / Holidays)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Prefix 1</label><input value={form.prefix1} onChange={e => set("prefix1", e.target.value)} placeholder="e.g. 12 Jun (Sun)" className={inp} /></div>
            <div><label className={lbl}>Prefix 2</label><input value={form.prefix2} onChange={e => set("prefix2", e.target.value)} placeholder="e.g. 13 Jun (Holiday)" className={inp} /></div>
            <div><label className={lbl}>Suffix 1</label><input value={form.suffix1} onChange={e => set("suffix1", e.target.value)} placeholder="e.g. 20 Jun (Sun)" className={inp} /></div>
            <div><label className={lbl}>Suffix 2</label><input value={form.suffix2} onChange={e => set("suffix2", e.target.value)} placeholder="e.g. 21 Jun (Holiday)" className={inp} /></div>
            <div><label className={lbl}>Prefix Reason</label>
              <select value={form.prefixReason} onChange={e => set("prefixReason", e.target.value)} className={sel}>
                <option value="">-- Select --</option>
                {PREFIX_SUFFIX_REASONS.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div><label className={lbl}>Suffix Reason</label>
              <select value={form.suffixReason} onChange={e => set("suffixReason", e.target.value)} className={sel}>
                <option value="">-- Select --</option>
                {PREFIX_SUFFIX_REASONS.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Leave Available */}
        <div className={card}>
          <div className="flex items-center gap-2 mb-4">
            <Info size={15} className="text-blue-600" />
            <p className="text-sm font-semibold text-slate-700">Leave Available</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className={lbl}>AL Available</label><input type="number" min="0" value={form.alAvailable} onChange={e => set("alAvailable", e.target.value)} placeholder="0" className={inp} /></div>
            <div><label className={lbl}>CL Available</label><input type="number" min="0" value={form.clAvailable} onChange={e => set("clAvailable", e.target.value)} placeholder="0" className={inp} /></div>
            <div><label className={lbl}>RH Available</label><input type="number" min="0" value={form.rhAvailable} onChange={e => set("rhAvailable", e.target.value)} placeholder="0" className={inp} /></div>
          </div>
        </div>

        {/* Misc */}
        <div className={card}>
          <div className="flex items-center gap-2 mb-4">
            <FileText size={15} className="text-blue-600" />
            <p className="text-sm font-semibold text-slate-700">Miscellaneous</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Duty Arrangement</label><input value={form.dutyArrangement} onChange={e => set("dutyArrangement", e.target.value)} placeholder="Name of officer covering" className={inp} /></div>
            <div><label className={lbl}>Offrs Remaining</label><input type="number" min="0" value={form.offrsRemaining} onChange={e => set("offrsRemaining", e.target.value)} placeholder="0" className={inp} /></div>
            <div className="sm:col-span-2"><label className={lbl}>Address During Leave *</label><textarea required value={form.addressDuringLeave} onChange={e => set("addressDuringLeave", e.target.value)} rows={2} placeholder="Full address where you can be contacted" className={inp + " resize-none"} /></div>
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm disabled:opacity-60 transition-colors">
          {loading ? "Submitting..." : "Submit Leave Application"}
        </button>
      </form>
    </div>
  );
}
