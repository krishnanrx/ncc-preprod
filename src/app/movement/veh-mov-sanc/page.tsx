"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { CheckCircle } from "lucide-react";

const inp = "w-full bg-white border border-slate-300 rounded-lg px-3 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";
const lbl = "block text-xs font-medium text-slate-600 mb-1";
const card = "bg-white border border-slate-200 rounded-xl p-5 mb-4 shadow-sm";

export default function VehMovSancPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    vehType: "", baNumber: "", onwardDepartDate: "", onwardArrDate: "",
    returnDepartDate: "", returnArrDate: "", startLocation: "", destination: "",
    distanceKm: "", kmRunInCY: "", totalKmRun: "", currentKmpl: "",
    demandFor: "", moveType: "", purpose: "",
  });
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[A-Z]{2}-\d{7}$/.test(form.baNumber)) { alert("BA Number must match: XX-1234567"); return; }
    setLoading(true);
    await fetch("/api/veh-mov-sanc", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, onwardDepartDate: new Date(form.onwardDepartDate), onwardArrDate: new Date(form.onwardArrDate), returnDepartDate: new Date(form.returnDepartDate), returnArrDate: new Date(form.returnArrDate), distanceKm: parseFloat(form.distanceKm)||0, kmRunInCY: parseFloat(form.kmRunInCY)||0, totalKmRun: parseFloat(form.totalKmRun)||0, currentKmpl: parseFloat(form.currentKmpl)||0, status: "Pending" }),
    });
    setLoading(false); setSuccess(true);
    setTimeout(() => router.push("/movement/veh-mov-sanc-status"), 1500);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle size={32} className="text-green-600" /></div>
      <p className="text-slate-800 font-semibold text-lg">Veh Mov Sanc Request Submitted</p>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <PageHeader title="Veh Mov Sanc Request" subtitle="Vehicle Movement Sanction Request" />
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={card}>
          <p className="text-sm font-semibold text-slate-700 mb-4">Vehicle Details</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Veh Type *</label>
              <select required value={form.vehType} onChange={e => set("vehType", e.target.value)} className={inp}>
                <option value="">Select Type</option>
                {["Mahindra Bolero","Gypsy","Tata 407","Bus","Ambulance","Other"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div><label className={lbl}>BA Number * <span className="text-slate-400 font-normal">(e.g. BA-1234567)</span></label>
              <input required value={form.baNumber} onChange={e => set("baNumber", e.target.value.toUpperCase())} placeholder="BA-1234567" pattern="[A-Z]{2}-[0-9]{7}" className={inp} />
            </div>
            <div><label className={lbl}>KM Run in CY *</label><input required type="number" value={form.kmRunInCY} onChange={e => set("kmRunInCY", e.target.value)} placeholder="Annual KM" className={inp} /></div>
            <div><label className={lbl}>Total KM Run *</label><input required type="number" value={form.totalKmRun} onChange={e => set("totalKmRun", e.target.value)} placeholder="Total mileage" className={inp} /></div>
            <div><label className={lbl}>Current KMPL *</label><input required type="number" step="0.1" value={form.currentKmpl} onChange={e => set("currentKmpl", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Distance (KM both ways) *</label><input required type="number" value={form.distanceKm} onChange={e => set("distanceKm", e.target.value)} className={inp} /></div>
          </div>
        </div>

        <div className={card}>
          <p className="text-sm font-semibold text-slate-700 mb-4">Journey Details</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Start Location *</label><input required value={form.startLocation} onChange={e => set("startLocation", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Destination *</label><input required value={form.destination} onChange={e => set("destination", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Onward Departure *</label><input required type="datetime-local" value={form.onwardDepartDate} onChange={e => set("onwardDepartDate", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Onward Arrival *</label><input required type="datetime-local" value={form.onwardArrDate} onChange={e => set("onwardArrDate", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Return Departure *</label><input required type="datetime-local" value={form.returnDepartDate} onChange={e => set("returnDepartDate", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Return Arrival *</label><input required type="datetime-local" value={form.returnArrDate} onChange={e => set("returnArrDate", e.target.value)} className={inp} /></div>
          </div>
        </div>

        <div className={card}>
          <p className="text-sm font-semibold text-slate-700 mb-4">Purpose & Demand</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className={lbl}>Demand For (Appt) *</label><input required value={form.demandFor} onChange={e => set("demandFor", e.target.value)} className={inp} /></div>
            <div><label className={lbl}>Move Type *</label>
              <select required value={form.moveType} onChange={e => set("moveType", e.target.value)} className={inp}>
                <option value="">Select</option>
                {["Conveyance","Administrative","Operational","Medical","Training","Other"].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2"><label className={lbl}>Purpose *</label><textarea required value={form.purpose} onChange={e => set("purpose", e.target.value)} rows={2} placeholder="State purpose, viz Conveyance of offr" className={inp + " resize-none"} /></div>
          </div>
        </div>

        <div className={card}>
          <p className="text-sm font-semibold text-slate-700 mb-3">Certificates</p>
          <div className="space-y-2 text-xs text-slate-500">
            <p className="flex gap-2"><span className="text-blue-600 font-bold shrink-0">(a)</span> Certified that the vehicle will be used strictly for the purpose for which the move sanction has been asked for.</p>
            <p className="flex gap-2"><span className="text-blue-600 font-bold shrink-0">(b)</span> It is Certified that Veh {form.vehType || "___"} BA No {form.baNumber || "___"} will not exceed the auth annual meterage post completion of the duty.</p>
            <p className="flex gap-2"><span className="text-blue-600 font-bold shrink-0">(c)</span> The place is connected by Rail.</p>
            <p className="flex gap-2"><span className="text-blue-600 font-bold shrink-0">(d)</span> The veh has run {form.kmRunInCY || "___"} Kms during the current year & total KM run as on date is {form.totalKmRun || "___"}.</p>
          </div>
        </div>

        <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors shadow-sm">
          {loading ? "Submitting..." : "Submit Query"}
        </button>
      </form>
    </div>
  );
}
