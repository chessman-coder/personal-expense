
function TransactionTable({ expenses, selectedCategories, onCategoryChange, onCorrect, correctingId }) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl bg-[#f2f5ec] p-10 text-center">
        <p className="font-medium text-[#35483c]">No transactions found</p>
        <p className="mt-2 text-sm text-[#858f82]">
          Your recorded expenses will appear here.
        </p>
      </div>
    );
  }

  const categories = [
    "Bills & Utilities",
    "Education",
    "Entertainment",
    "Food & Beverages",
    "Health & Personal Care",
    "Shopping",
    "Transportation",
  ];

  return (
    <div className="space-y-4">
      {expenses.map((expense) => {
        const currentCategory =
          expense.corrected_category || expense.predicted_category;

        const selectedCategory =
          selectedCategories[expense.id] ?? currentCategory;

        const hasChanged = selectedCategory !== currentCategory;

        return (
          <article
            key={expense.id}
            className="rounded-xl border border-[#e5eadd] bg-white p-4 sm:p-5"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row">
              <div className="min-w-0">
                <h3 className="break-words font-semibold text-[#35483c]">
                  {expense.description}
                </h3>

                <p className="mt-1 text-xs text-[#858f82]">
                  {expense.created_at
                    ? new Date(expense.created_at).toLocaleString()
                    : "Date unavailable"}
                </p>
              </div>

              <p className="font-semibold text-[#35483c]">
                {expense.amount !== null && expense.amount !== undefined
                  ? `${Number(expense.amount).toFixed(2)} ${expense.currency || ""}`
                  : "No amount"}
              </p>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-[#f2f5ec] p-3">
                <p className="text-xs text-[#858f82]">Original ML prediction</p>
                <p className="mt-1 text-sm font-medium text-[#35483c]">
                  {expense.predicted_category}
                </p>
              </div>

              <div className="rounded-lg bg-[#f2f5ec] p-3">
                <p className="text-xs text-[#858f82]">Current category</p>
                <p className="mt-1 text-sm font-medium text-[#35483c]">
                  {currentCategory}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <select
                value={selectedCategory}
                onChange={(event) =>
                  onCategoryChange(expense.id, event.target.value)
                }
                className="min-w-0 flex-1 rounded-xl border border-[#dce5d6] bg-white px-3 py-3 text-sm text-[#35483c] outline-none focus:border-[#91a985]"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={!hasChanged || correctingId === expense.id}
                onClick={() => onCorrect(expense.id, selectedCategory)}
                className="rounded-xl bg-[#91a985] px-5 py-3 text-sm font-semibold text-white hover:bg-[#78936d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {correctingId === expense.id ? "Saving..." : "Save correction"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default TransactionTable;
