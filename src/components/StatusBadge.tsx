interface Props { status: string }

const map: Record<string, string> = {
  Pending:   "bg-yellow-100 text-yellow-700 border border-yellow-300",
  Disposed:  "bg-blue-100   text-blue-700   border border-blue-300",
  Completed: "bg-green-100  text-green-700  border border-green-300",
  Archived:  "bg-slate-100  text-slate-600  border border-slate-300",
  Active:    "bg-emerald-100 text-emerald-700 border border-emerald-300",
  Closed:    "bg-slate-200  text-slate-600  border border-slate-300",
  Holding:   "bg-green-100  text-green-700  border border-green-300",
  Requested: "bg-amber-100  text-amber-700  border border-amber-300",
  Rejected:  "bg-red-100    text-red-600    border border-red-300",
  Approved:  "bg-green-100  text-green-700  border border-green-300",
  Upcoming:  "bg-sky-100    text-sky-700    border border-sky-300",
  Inactive:  "bg-slate-100  text-slate-500  border border-slate-200",
};

export default function StatusBadge({ status }: Props) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${map[status] ?? "bg-slate-100 text-slate-600 border border-slate-300"}`}>
      {status}
    </span>
  );
}
