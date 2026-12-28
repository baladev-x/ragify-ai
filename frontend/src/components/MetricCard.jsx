
import { TrendingUp } from "lucide-react";

function MetricCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-400/50 dark:border-[#424242] dark:bg-[#2F2F2F] dark:hover:border-indigo-400/40">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>

        <TrendingUp size={17} className="text-emerald-500 dark:text-emerald-400" />
      </div>

      <p className="mt-5 text-sm text-gray-500 dark:text-[#B4B4B4]">
        {title}
      </p>

      <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-gray-400 dark:text-[#8E8E8E]">
        {description}
      </p>
    </div>
  );
}

export default MetricCard;
