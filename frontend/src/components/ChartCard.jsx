
function ChartCard({ title, subtitle, children }) {
  return (
    <section className="min-w-0 rounded-2xl border border-gray-200 bg-white p-5 dark:border-[#424242] dark:bg-[#2F2F2F]">
      <div className="mb-6">
        <h2 className="font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>

        <p className="mt-1 text-xs text-gray-500 dark:text-[#B4B4B4]">
          {subtitle}
        </p>
      </div>

      {children}
    </section>
  );
}

export default ChartCard;
