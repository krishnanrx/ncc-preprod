interface Props {
  label: string;
  value: number | string;
  color?: "blue" | "yellow" | "green" | "red";
  icon?: React.ReactNode;
}

const colorMap = {
  blue:   "border-blue-200   bg-blue-50   text-blue-700",
  yellow: "border-yellow-200 bg-yellow-50 text-yellow-700",
  green:  "border-green-200  bg-green-50  text-green-700",
  red:    "border-red-200    bg-red-50    text-red-700",
};

export default function StatCard({ label, value, color = "blue", icon }: Props) {
  return (
    <div className={`rounded-xl border p-4 ${colorMap[color]}`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold uppercase tracking-wider opacity-60">{label}</p>
        {icon && <span className="opacity-50">{icon}</span>}
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
