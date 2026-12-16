
function CategoryChart({ expenses }) {
  const categoryTotals = expenses.reduce((totals, expense) => {
    const category =
      expense.corrected_category || expense.predicted_category;

    if (!category) return totals;

    const amount = Number(expense.amount) || 0;

    if (!totals[category]) {
      totals[category] = {
        total: 0,
        currency: expense.currency || "USD",
      };
    }

    // Avoid combining different currencies in one category total.
    if (totals[category].currency === (expense.currency || "USD")) {
      totals[category].total += amount;
    }

    return totals;
  }, {});

  const categories = Object.entries(categoryTotals).sort(
    (a, b) => b[1].total - a[1].total
  );

  const maxAmount = Math.max(
    ...categories.map(([, data]) => data.total),
    1
  );

  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e5eadd] bg-white p-6">
        <h3 className="font-semibold text-[#35483c]">
          Spending by category
        </h3>
        <p className="mt-4 text-sm text-[#858f82]">
          Your category breakdown will appear here after you add expenses.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#e5eadd] bg-white p-6">
      <div>
        <h3 className="font-semibold text-[#35483c]">
          Spending by category
        </h3>
        <p className="mt-1 text-xs text-[#858f82]">
          Based on your predicted or corrected categories
        </p>
      </div>

      <div className="mt-6 space-y-5">
        {categories.map(([category, data]) => (
          <div key={category}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-[#35483c]">
                {category}
              </span>
              <span className="whitespace-nowrap text-sm text-[#687568]">
                {data.total.toFixed(2)} {data.currency}
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-[#edf1e8]">
              <div
                className="h-full rounded-full bg-[#91a985]"
                style={{
                  width: `${(data.total / maxAmount) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CategoryChart;
