"use client";
import React, { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import Link from "next/link";
import { Eye, Archive } from "lucide-react";

interface Message { id: string; subject: string; content: string; branch?: string; postedBy: string; unit?: string; group?: string; views: number; postToCadets: boolean; documentName?: string; status: string; createdAt: string }

export default function AllMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchMessages = () => fetch("/api/messages?status=Active").then(r => r.json()).then(j => setMessages(j.data ?? []));
  useEffect(() => { fetchMessages(); }, []);

  const handleArchive = async (id: string) => {
    await fetch(`/api/messages/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "Archived", archivedAt: new Date() }) });
    fetchMessages();
  };

  const exportData = messages.map(m => ({ Subject: m.subject, "Posted By": m.postedBy, Unit: m.unit ?? "", Group: m.group ?? "", Branch: m.branch ?? "", Views: m.views, "Post to Cadets": m.postToCadets ? "Yes" : "No", Date: new Date(m.createdAt).toLocaleDateString() }));

  return (
    <div>
      <PageHeader title="All Messages" subtitle="Internal broadcast messages">
        <ExportMenu filename="messages" data={exportData} />
        <Link href="/messages/create" className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm">+ New Message</Link>
      </PageHeader>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {["Appointing Authority","Name","Unit","Group","Created","Views","Subject","Content","Document","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {messages.length === 0 && <tr><td colSpan={10} className="px-4 py-10 text-center text-slate-400">No messages found</td></tr>}
              {messages.map(row => (
                <React.Fragment key={row.id}>
                  <tr className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{row.branch ?? "All"}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{row.postedBy}</td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{row.unit ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{row.group ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(row.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-center text-slate-600">{row.views}</td>
                    <td className="px-4 py-3 font-medium text-slate-800 max-w-[160px] truncate">{row.subject}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-[200px] truncate">{row.content}</td>
                    <td className="px-4 py-3 text-slate-500">{row.documentName ?? "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => setExpanded(expanded === row.id ? null : row.id)} className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"><Eye size={13} /></button>
                        <button onClick={() => handleArchive(row.id)} className="p-1.5 rounded-lg bg-slate-50 text-slate-500 hover:bg-slate-100"><Archive size={13} /></button>
                      </div>
                    </td>
                  </tr>
                  {expanded === row.id && (
                    <tr key={row.id + "-exp"}>
                      <td colSpan={10} className="px-6 py-4 bg-blue-50 border-b border-blue-100">
                        <p className="text-sm font-semibold text-slate-700 mb-1">{row.subject}</p>
                        <p className="text-sm text-slate-600 whitespace-pre-wrap">{row.content}</p>
                        {row.postToCadets && <span className="mt-2 inline-block text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Posted to Cadets Page</span>}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
