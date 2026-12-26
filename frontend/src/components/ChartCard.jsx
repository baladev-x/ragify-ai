
function ChartCard({ title, subtitle, children }) {
  return (
    <section className="min-w-0 rounded-2xl border border-white/10 bg-[#111a2c] p-5">
      <div className="mb-6">
        <h2 className="font-semibold text-white">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>

      {children}
    </section>
  );
}

export default ChartCard;
