
import SummaryCard from "../components/SummaryCard";
import CategoryChart from "../components/CategoryChart";

function Home({ expenses, onNavigate }) {
  const totalsByCurrency = expenses.reduce((totals, expense) => {
    if (expense.amount !== null && expense.amount !== undefined) {
      const currency = expense.currency || "Unspecified";
      totals[currency] =
        (totals[currency] || 0) + Number(expense.amount);
    }

    return totals;
  }, {});

  const totalDisplay =
    Object.entries(totalsByCurrency).length > 0
      ? Object.entries(totalsByCurrency)
          .map(([currency, total]) => `${total.toFixed(2)} ${currency}`)
          .join(" · ")
      : "0.00";

  const correctedCount = expenses.filter(
    (expense) => expense.corrected_category
  ).length;

  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-medium text-[#91a985]">
          YOUR FINANCIAL OVERVIEW
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#35483c]">
          Welcome to Spendly.
        </h2>
        <p className="mt-2 text-sm text-[#858f82]">
          A clearer picture of where your money goes.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          title="Total recorded spending"
          value={totalDisplay}
          subtitle="Across all recorded transactions"
        />

        <SummaryCard
          title="Transactions"
          value={expenses.length}
          subtitle="Total saved expenses"
        />

        <SummaryCard
          title="Corrected categories"
          value={correctedCount}
          subtitle="Predictions reviewed by you"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <CategoryChart expenses={expenses} />

        <div className="rounded-2xl border border-[#e5eadd] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-[#35483c]">
                Recent transactions
              </h3>
              <p className="mt-1 text-xs text-[#858f82]">
                Your latest recorded expenses
              </p>
            </div>

            <button
              onClick={() => onNavigate("Transactions")}
              className="text-sm font-medium text-[#78936d] hover:underline"
            >
              View all
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {recentExpenses.length === 0 ? (
              <p className="rounded-xl bg-[#f2f5ec] p-4 text-sm text-[#858f82]">
                No transactions yet. Let's record your first expense!
              </p>
            ) : (
              recentExpenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-start justify-between gap-3 border-b border-[#edf1e8] pb-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#35483c]">
                      {expense.description}
                    </p>
                    <p className="mt-1 text-xs text-[#858f82]">
                      {expense.corrected_category ||
                        expense.predicted_category}
                    </p>
                  </div>

                  <p className="whitespace-nowrap text-sm font-semibold text-[#35483c]">
                    {expense.amount !== null
                      ? `${Number(expense.amount).toFixed(2)} ${expense.currency || ""}`
                      : "—"}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#dce8d5] p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold text-[#35483c]">
            Ready to record an expense?
          </h3>
          <p className="mt-1 text-sm text-[#687568]">
            Let our ML model help categorize your spending.
          </p>
        </div>

        <button
          onClick={() => onNavigate("Add Expense")}
          className="rounded-xl bg-[#78936d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#657f5b]"
        >
          Add expense
        </button>
      </section>
    </div>
  );
}

export default Home;
