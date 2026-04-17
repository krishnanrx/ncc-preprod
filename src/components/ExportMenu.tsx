"use client";
import { useState, useRef, useEffect } from "react";
import { Download, FileText, FileJson, Printer, ChevronDown } from "lucide-react";
import { exportCSV, exportJSON, exportPrint } from "@/lib/export";

interface Props {
  filename: string;
  data: Record<string, unknown>[];
}

export default function ExportMenu({ filename, data }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm shadow-sm">
        <Download size={14} /> Export <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden">
          <button onClick={() => { exportCSV(filename, data); setOpen(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
            <FileText size={14} className="text-green-600" /> Export CSV
          </button>
          <button onClick={() => { exportJSON(filename, data); setOpen(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
            <FileJson size={14} className="text-blue-600" /> Export JSON
          </button>
          <button onClick={() => { exportPrint(); setOpen(false); }}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
            <Printer size={14} className="text-slate-600" /> Print / PDF
          </button>
        </div>
      )}
    </div>
  );
}
