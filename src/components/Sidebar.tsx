"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, FileText, PlusCircle, Activity, Truck, ClipboardList,
  Car, Shield, Menu, X, Crosshair, LogOut, User, Tent, DollarSign,
  BarChart2, School, Users, ChevronDown, Database, Wallet, TrendingUp,
  BookOpen, Settings, MessageSquare, Archive, Calendar, CheckCircle2, ArrowRightLeft,
} from "lucide-react";

const sections = [
  {
    key: "dashboard", label: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    ],
  },
  {
    key: "movement", label: "Movement",
    items: [
      { label: "TD Requisitions",     icon: LayoutDashboard, href: "/movement/td-requisitions" },
      { label: "GCI TD Requisitions", icon: FileText,         href: "/movement/gci-td" },
      { label: "Make TD Request",     icon: PlusCircle,       href: "/movement/make-td-request" },
      { label: "Offr TD Status",      icon: Activity,         href: "/movement/offr-td-status" },
      { label: "GCI TD Status",       icon: ClipboardList,    href: "/movement/gci-td-status" },
      { label: "Place CHT Demand",    icon: Truck,            href: "/movement/place-cht-demand" },
      { label: "CHT Demand Status",   icon: Car,              href: "/movement/cht-demand-status" },
      { label: "Veh Mov Sanc Req",    icon: Shield,           href: "/movement/veh-mov-sanc" },
      { label: "Veh Mov Sanc Status", icon: Activity,         href: "/movement/veh-mov-sanc-status" },
    ],
  },
  {
    key: "camp", label: "Camp",
    items: [
      { label: "Plan a Camp",    icon: Tent,          href: "/camp/plan" },
      { label: "Camp Budget",    icon: DollarSign,    href: "/camp/budget" },
      { label: "Camp Overview",  icon: BarChart2,     href: "/camp/overview" },
      { label: "CATC State",     icon: ClipboardList, href: "/camp/catc-state" },
    ],
  },
  {
    key: "institution", label: "Institution",
    items: [
      { label: "Institutions List", icon: School,     href: "/institution/list" },
      { label: "Add Institution",   icon: PlusCircle, href: "/institution/add" },
      { label: "ANO / CTO List",    icon: Users,      href: "/institution/ano-cto" },
      { label: "Add ANO / CTO",     icon: PlusCircle, href: "/institution/add-ano" },
    ],
  },
  {
    key: "funds", label: "Fund Management",
    items: [
      { label: "Add Funds (HQ)",       icon: Wallet,      href: "/funds/add" },
      { label: "Distribute Funds",     icon: TrendingUp,  href: "/funds/distribute" },
      { label: "Approve Distribution", icon: ClipboardList, href: "/funds/approve" },
      { label: "Funds Summary",        icon: BarChart2,   href: "/funds/summary" },
      { label: "Request Funds",        icon: FileText,    href: "/funds/request" },
      { label: "Fund Demand Process",  icon: Activity,    href: "/funds/demand-process" },
      { label: "GP HQ Distribution",  icon: DollarSign,  href: "/funds/gp-hq" },
      { label: "Fund Expenditure",     icon: BookOpen,    href: "/funds/expenditure" },
      { label: "State of Allotment",   icon: BarChart2,   href: "/funds/state" },
    ],
  },
  {
    key: "master", label: "Master Data",
    items: [
      { label: "Units",      icon: Database,  href: "/master/units" },
      { label: "Code Heads", icon: BookOpen,  href: "/master/code-heads" },
      { label: "TR Rules",   icon: FileText,  href: "/master/tr-rules" },
      { label: "Vehicles",   icon: Car,       href: "/master/vehicles" },
      { label: "Vehicle Types", icon: Car,     href: "/master/vehicle-types" },
      { label: "Ranks",      icon: Shield,    href: "/master/ranks" },
      { label: "Branches",   icon: Users,     href: "/master/branches" },
    ],
  },
  {
    key: "tickets", label: "Ticketing",
    items: [
      { label: "Create Ticket",   icon: PlusCircle,    href: "/tickets/create" },
      { label: "Active Tickets",  icon: Activity,      href: "/tickets/active" },
      { label: "Closed Tickets",  icon: CheckCircle2,  href: "/tickets/closed" },
    ],
  },
  {
    key: "messages", label: "Messaging",
    items: [
      { label: "Create Message",  icon: MessageSquare, href: "/messages/create" },
      { label: "All Messages",    icon: LayoutDashboard, href: "/messages/all" },
      { label: "Archived",        icon: Archive,       href: "/messages/archived" },
    ],
  },
  {
    key: "leave", label: "Leave",
    items: [
      { label: "Apply Leave",     icon: PlusCircle,    href: "/leave/apply" },
      { label: "Leave Received",  icon: ClipboardList, href: "/leave/received" },
      { label: "Leave Plan",      icon: Calendar,      href: "/leave/plan" },
    ],
  },
  {
    key: "admin", label: "Admin",
    items: [
      { label: "User Management",  icon: Settings,      href: "/admin/users" },
      { label: "Inactive Users",   icon: Shield,        href: "/admin/inactive-users" },
      { label: "All Members",      icon: Users,         href: "/admin/members" },
      { label: "Charge Handover",  icon: ArrowRightLeft, href: "/admin/charge-handover" },
      { label: "Audit Trail",      icon: Shield,         href: "/admin/audit-trail" },
      { label: "Access Control",   icon: Shield,         href: "/admin/access-control" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [expanded, setExpanded] = useState<string[]>(["dashboard", "movement", "camp", "institution", "funds", "master", "admin"]);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.ok ? r.json() : null).then(d => d && setUser(d));
  }, []);

  const toggle = (k: string) => setExpanded(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login"); router.refresh();
  };

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white border border-slate-200 shadow text-slate-600">
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && <div className="lg:hidden fixed inset-0 z-30 bg-black/30" onClick={() => setOpen(false)} />}

      <aside className={`fixed top-0 left-0 h-full z-40 w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0 shadow">
            <Crosshair size={18} className="text-white" />
          </div>
          <div>
            <p className="text-slate-800 font-bold text-sm leading-tight">Kovai NCCGQ</p>
            <p className="text-slate-400 text-xs">Management System</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
          {sections.map((sec, i) => (
            <div key={sec.key} className={i > 0 ? "border-t border-slate-100 pt-2" : ""}>
              <button onClick={() => toggle(sec.key)}
                className="w-full flex items-center justify-between px-3 py-1.5 mb-0.5 group">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider group-hover:text-slate-600 transition-colors">{sec.label}</p>
                <ChevronDown size={12} className={`text-slate-400 transition-transform ${expanded.includes(sec.key) ? "rotate-0" : "-rotate-90"}`} />
              </button>
              {expanded.includes(sec.key) && (
                <div className="space-y-0.5">
                  {sec.items.map(item => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all
                          ${active ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                        <Icon size={14} className="shrink-0" />
                        <span className="truncate text-xs">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="px-3 py-3 border-t border-slate-200 space-y-1 shrink-0">
          {user && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">
              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                <User size={13} className="text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 truncate">{user.name}</p>
                <p className="text-xs text-slate-400">{user.role}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors">
            <LogOut size={14} /><span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
