"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Crosshair, Shield, User, Lock } from "lucide-react";
import Link from "next/link";

const DEMO = [
  { username: "admin", password: "Admin@123", role: "Admin" },
  { username: "ao",    password: "AO@1234",   role: "AO" },
  { username: "co",    password: "CO@1234",   role: "CO" },
  { username: "supdt", password: "Supdt@123", role: "Supdt" },
  { username: "demo",  password: "Demo@123",  role: "Viewer" },
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getCoords = (): Promise<{ lat: number; lng: number } | null> =>
    new Promise(resolve => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => resolve(null),
        { timeout: 5000 }
      );
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    const coords = await getCoords();
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, coords }),
    });
    setLoading(false);
    if (res.ok) { router.push("/dashboard"); router.refresh(); }
    else {
      const j = await res.json();
      setError(j.error ?? "Invalid username or password");
    }
  };

  const fillDemo = (u: typeof DEMO[0]) => { setUsername(u.username); setPassword(u.password); setError(""); };

  const inp = "w-full bg-white border border-slate-300 rounded-lg py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 mb-4 shadow-lg">
            <Crosshair size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Kovai NCCGQ</h1>
          <p className="text-slate-500 text-sm mt-1">Movement Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-5">
            <Shield size={16} className="text-blue-600" />
            <p className="text-sm font-semibold text-slate-700">Sign In</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Username</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input required value={username} onChange={e => setUsername(e.target.value)}
                  placeholder="Enter username" className={`${inp} pl-9 pr-3`} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input required type={showPw ? "text" : "password"} value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="Enter password"
                  className={`${inp} pl-9 pr-10`} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-red-600 text-xs">{error}</div>
            )}

            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <p className="text-xs text-slate-400 mb-3 text-center">Demo Credentials — click to fill</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DEMO.map(u => (
                <button key={u.username} onClick={() => fillDemo(u)}
                  className="flex flex-col items-start px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-left">
                  <span className="text-xs font-semibold text-slate-700">{u.username}</span>
                  <span className="text-xs text-slate-400 font-mono">{u.password}</span>
                  <span className="text-xs text-blue-600 mt-0.5">{u.role}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              New user?{" "}
              <Link href="/signup" className="text-blue-600 hover:underline font-semibold">Request Access</Link>
            </p>
          </div>
        </div>
        <p className="text-center text-xs text-slate-400 mt-4">© 2026 Kovai NCC Group Headquarters</p>
      </div>
    </div>
  );
}
