"use client";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import Link from "next/link";

interface Message { id: string; subject: string; postedBy: string; unit?: string; branch?: string; views: number; createdAt: string; archivedAt?: string }

export default function ArchivedMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    fetch("/api/messages?status=Archived").then(r => r.json()).then(j => setMessages(j.data ?? []));
  }, []);

  const exportData = messages.map(m => ({ Subject: m.subject, "Posted By": m.postedBy, Unit: m.unit ?? "", Branch: m.branch ?? "", Views: m.views, Created: new Date(m.createdAt).toLocaleDateString(), Archived: m.archivedAt ? new Date(m.archivedAt).toLocaleDateString() : "" }));

  return (
    <div>
      <PageHeader title="Archived Messages" subtitle="Historical records — audit compliance">
        <ExportMenu filename="archived-messages" data={exportData} />
        <Link href="/messages/create" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ New Message</Link>
      </PageHeader>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Subject","Posted By","Unit","Branch","Views","Created","Archived"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {messages.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-400">No archived messages</td></tr>}
              {messages.map(row => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800 max-w-[200px] truncate">{row.subject}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.postedBy}</td>
                  <td className="px-4 py-3 text-slate-600">{row.unit ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{row.branch ?? "All"}</td>
                  <td className="px-4 py-3 text-center text-slate-600">{row.views}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{row.archivedAt ? new Date(row.archivedAt).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
