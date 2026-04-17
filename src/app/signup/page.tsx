"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Crosshair, User, Lock, Eye, EyeOff, CheckCircle } from "lucide-react";

const UNITS = ["1 NCC BN", "2 NCC BN", "3 NCC BN", "4 NCC BN", "5 NCC BN", "Naval Unit", "Air Sqn"];
const RANKS = ["Col", "Lt Col", "Maj", "Capt", "Lt", "Sub", "Nb Sub", "Hav", "Nk", "Sep", "Cdt"];
const ROLES = ["Viewer", "CO", "AO"];

const inp = "w-full bg-white border border-slate-300 rounded-lg py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", rank: "Capt", unit: UNITS[0], appointment: "", role: "Viewer", username: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) { setDone(true); return; }
    const j = await res.json();
    setError(j.error ?? "Signup failed");
  };

  if (done) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
          <CheckCircle size={32} className="text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Registration Submitted</h2>
        <p className="text-slate-500 text-sm mb-6">Your account is pending admin approval. You will be able to log in once activated.</p>
        <Link href="/login" className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl text-sm transition-colors">
          Back to Login
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 mb-3 shadow-lg">
            <Crosshair size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Kovai NCCGQ</h1>
          <p className="text-slate-500 text-sm mt-1">Create Account</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name + Rank row */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Rank</label>
                <select value={form.rank} onChange={e => set("rank", e.target.value)} className={inp}>
                  {RANKS.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Full Name</label>
                <input required value={form.name} onChange={e => set("name", e.target.value)}
                  placeholder="Your name" className={inp} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Unit</label>
                <select value={form.unit} onChange={e => set("unit", e.target.value)} className={inp}>
                  {UNITS.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Role</label>
                <select value={form.role} onChange={e => set("role", e.target.value)} className={inp}>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Appointment</label>
              <input required value={form.appointment} onChange={e => set("appointment", e.target.value)}
                placeholder="e.g. Adjutant, QM, CO" className={inp} />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Username</label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input required value={form.username} onChange={e => set("username", e.target.value)}
                    placeholder="Choose a username" className={`${inp} pl-9`} />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input required type={showPw ? "text" : "password"} value={form.password}
                  onChange={e => set("password", e.target.value)} minLength={6}
                  placeholder="Min 6 characters" className={`${inp} pl-9 pr-10`} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-red-600 text-xs">{error}</div>}

            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">
              {loading ? "Submitting..." : "Request Access"}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-4">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
