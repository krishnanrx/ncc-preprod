"use client";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/useSession";
import {
  FileText, Tent, DollarSign, Users, Calendar, ArrowRightLeft,
  Clock, CheckCircle, AlertCircle, TrendingUp, Activity, Shield,
} from "lucide-react";
import Link from "next/link";

interface Stats {
  tdPending: number; tdTotal: number;
  campUpcoming: number; campActive: number;
  fundBalance: number; fundExpended: number;
  leavePending: number; leaveTotal: number;
  memberActive: number; memberInactive: number;
  handoverHolding: number;
  ticketActive: number;
}

const StatCard = ({ label, value, sub, icon: Icon, color, href }: {
  label: string; value: number | string; sub?: string;
  icon: React.ElementType; color: string; href: string;
}) => (
  <Link href={href} className={`block rounded-xl border p-4 shadow-sm hover:shadow-md transition-all ${color}`}>
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider opacity-60 mb-1">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {sub && <p className="text-xs opacity-60 mt-0.5">{sub}</p>}
      </div>
      <div className="w-9 h-9 rounded-lg bg-white/30 flex items-center justify-center shrink-0">
        <Icon size={18} />
      </div>
    </div>
  </Link>
);

export default function DashboardPage() {
  const { user } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/td-requisitions?status=Pending").then(r => r.json()),
      fetch("/api/td-requisitions").then(r => r.json()),
      fetch("/api/camps?status=Upcoming").then(r => r.json()),
      fetch("/api/camps?status=Active").then(r => r.json()),
      fetch("/api/funds/summary").then(r => r.json()),
      fetch("/api/leave/applications?status=Pending").then(r => r.json()),
      fetch("/api/leave/applications").then(r => r.json()),
      fetch("/api/members?status=Active").then(r => r.json()),
      fetch("/api/members?status=Inactive").then(r => r.json()),
      fetch("/api/charge-handovers?status=Holding").then(r => r.json()),
      fetch("/api/tickets?status=Active").then(r => r.json()),
    ]).then(([tdPend, tdAll, campUp, campAct, funds, leavePend, leaveAll, memAct, memInact, handover, tickets]) => {
      setStats({
        tdPending: tdPend.data?.length ?? 0,
        tdTotal: tdAll.data?.length ?? 0,
        campUpcoming: campUp.data?.length ?? 0,
        campActive: campAct.data?.length ?? 0,
        fundBalance: funds.balance ?? 0,
        fundExpended: funds.totalExpended ?? 0,
        leavePending: leavePend.data?.length ?? 0,
        leaveTotal: leaveAll.data?.length ?? 0,
        memberActive: memAct.data?.length ?? 0,
        memberInactive: memInact.data?.length ?? 0,
        handoverHolding: handover.data?.length ?? 0,
        ticketActive: tickets.data?.length ?? 0,
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? "Good Morning" : now.getHours() < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <div>
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-800">{greeting}{user ? `, ${user.name}` : ""}</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          {user && <span className="ml-2 text-xs bg-blue-100 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-medium">{user.role}</span>}
        </p>
      </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-24 rounded-xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : stats && (
            <>
              {/* Alerts */}
              {(stats.tdPending > 0 || stats.leavePending > 0 || stats.memberInactive > 0 || stats.handoverHolding > 0) && (
                <div className="mb-5 space-y-2">
                  {stats.tdPending > 0 && (
                    <Link href="/movement/td-requisitions" className="flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 hover:bg-amber-100 transition-colors">
                      <AlertCircle size={15} className="text-amber-500 shrink-0" />
                      <span><strong>{stats.tdPending}</strong> TD requisition{stats.tdPending !== 1 ? "s" : ""} pending action</span>
                    </Link>
                  )}
                  {stats.leavePending > 0 && (
                    <Link href="/leave/received" className="flex items-center gap-3 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800 hover:bg-blue-100 transition-colors">
                      <Clock size={15} className="text-blue-500 shrink-0" />
                      <span><strong>{stats.leavePending}</strong> leave application{stats.leavePending !== 1 ? "s" : ""} awaiting approval</span>
                    </Link>
                  )}
                  {stats.memberInactive > 0 && (
                    <Link href="/admin/inactive-users" className="flex items-center gap-3 px-4 py-3 bg-purple-50 border border-purple-200 rounded-xl text-sm text-purple-800 hover:bg-purple-100 transition-colors">
                      <Shield size={15} className="text-purple-500 shrink-0" />
                      <span><strong>{stats.memberInactive}</strong> user{stats.memberInactive !== 1 ? "s" : ""} awaiting activation</span>
                    </Link>
                  )}
                  {stats.handoverHolding > 0 && (
                    <Link href="/admin/charge-handover" className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800 hover:bg-green-100 transition-colors">
                      <ArrowRightLeft size={15} className="text-green-500 shrink-0" />
                      <span><strong>{stats.handoverHolding}</strong> active charge delegation in effect</span>
                    </Link>
                  )}
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                <StatCard label="TD Pending" value={stats.tdPending} sub={`${stats.tdTotal} total`} icon={FileText} color="bg-amber-50 border-amber-200 text-amber-800" href="/movement/td-requisitions" />
                <StatCard label="Active Camps" value={stats.campActive} sub={`${stats.campUpcoming} upcoming`} icon={Tent} color="bg-blue-50 border-blue-200 text-blue-800" href="/camp/overview" />
                <StatCard label="Fund Balance" value={`₹${(stats.fundBalance / 1000).toFixed(0)}k`} sub={`₹${(stats.fundExpended / 1000).toFixed(0)}k expended`} icon={DollarSign} color="bg-green-50 border-green-200 text-green-800" href="/funds/summary" />
                <StatCard label="Leave Pending" value={stats.leavePending} sub={`${stats.leaveTotal} total`} icon={Calendar} color="bg-purple-50 border-purple-200 text-purple-800" href="/leave/received" />
                <StatCard label="Active Members" value={stats.memberActive} sub={`${stats.memberInactive} inactive`} icon={Users} color="bg-slate-100 border-slate-200 text-slate-700" href="/admin/members" />
                <StatCard label="Charge Holding" value={stats.handoverHolding} sub="active delegations" icon={ArrowRightLeft} color="bg-emerald-50 border-emerald-200 text-emerald-800" href="/admin/charge-handover" />
                <StatCard label="Active Tickets" value={stats.ticketActive} sub="open issues" icon={Activity} color="bg-orange-50 border-orange-200 text-orange-800" href="/tickets/active" />
                <StatCard label="System Status" value="Online" sub="All services running" icon={CheckCircle} color="bg-teal-50 border-teal-200 text-teal-800" href="/admin/users" />
              </div>

              {/* Quick Links */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-700 mb-4">Quick Actions</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {[
                    { label: "New TD Request", href: "/movement/make-td-request", icon: FileText, color: "text-blue-600 bg-blue-50 hover:bg-blue-100" },
                    { label: "Apply Leave", href: "/leave/apply", icon: Calendar, color: "text-purple-600 bg-purple-50 hover:bg-purple-100" },
                    { label: "Plan a Camp", href: "/camp/plan", icon: Tent, color: "text-green-600 bg-green-50 hover:bg-green-100" },
                    { label: "Add Funds", href: "/funds/add", icon: DollarSign, color: "text-emerald-600 bg-emerald-50 hover:bg-emerald-100" },
                    { label: "Charge H/O", href: "/admin/charge-handover", icon: ArrowRightLeft, color: "text-orange-600 bg-orange-50 hover:bg-orange-100" },
                    { label: "All Members", href: "/admin/members", icon: Users, color: "text-slate-600 bg-slate-50 hover:bg-slate-100" },
                  ].map(({ label, href, icon: Icon, color }) => (
                    <Link key={href} href={href} className={`flex flex-col items-center gap-2 p-3 rounded-xl text-xs font-medium transition-colors ${color}`}>
                      <Icon size={20} />
                      <span className="text-center leading-tight">{label}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
  );
}
