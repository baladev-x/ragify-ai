
import { TrendingUp } from "lucide-react";

function MetricCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111a2c] p-5 transition hover:-translate-y-1 hover:border-indigo-400/30">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
        <TrendingUp size={17} className="text-emerald-400" />
      </div>

      <p className="mt-5 text-sm text-slate-400">{title}</p>

      <h2 className="mt-2 text-3xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default MetricCard;
