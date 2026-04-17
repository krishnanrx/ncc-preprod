"use client";
interface Props {
  value: string;
  onChange: (v: string) => void;
  options?: string[];
}

export default function FilterTabs({ value, onChange, options = ["All", "Pending", "Disposed", "Completed"] }: Props) {
  return (
    <div className="flex gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
            ${value === opt ? "bg-white text-blue-600 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-800"}`}>
          {opt}
        </button>
      ))}
    </div>
  );
}
