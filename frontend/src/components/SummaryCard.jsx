
function SummaryCard({ title, value, subtitle }) {
  return (
    <div className="rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-[#858f82]">{title}</p>
      <p className="mt-3 text-2xl font-bold text-[#35483c]">
        {value}
      </p>
      {subtitle && (
        <p className="mt-2 text-xs text-[#858f82]">{subtitle}</p>
      )}
    </div>
  );
}

export default SummaryCard;
