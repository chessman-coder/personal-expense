
import { useMemo, useState } from "react";
import { correctExpense } from "../services/api";
import TransactionTable from "../components/TransactionTable";

function Transactions({ expenses, onExpensesChanged }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedCategories, setSelectedCategories] = useState({});
  const [correctingId, setCorrectingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const filteredExpenses = useMemo(() => {
    return [...expenses]
      .filter((expense) => {
        const matchesSearch =
          expense.description.toLowerCase().includes(search.toLowerCase()) ||
          (expense.predicted_category || "")
            .toLowerCase()
            .includes(search.toLowerCase()) ||
          (expense.corrected_category || "")
            .toLowerCase()
            .includes(search.toLowerCase());

        const effectiveCategory =
          expense.corrected_category || expense.predicted_category;

        const matchesFilter =
          filter === "All" ||
          (filter === "Corrected" && Boolean(expense.corrected_category)) ||
          (filter === "Uncorrected" && !expense.corrected_category);

        return matchesSearch && matchesFilter;
      })
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) - new Date(a.created_at || 0)
      );
  }, [expenses, search, filter]);

  async function handleCorrection(expenseId, category) {
    setError("");
    setMessage("");
    setCorrectingId(expenseId);

    try {
      await correctExpense(expenseId, category);
      await onExpensesChanged();

      setSelectedCategories((previous) => {
        const updated = { ...previous };
        delete updated[expenseId];
        return updated;
      });

      setMessage("Category correction saved successfully.");
    } catch (err) {
      setError(err.message || "Could not save category correction.");
    } finally {
      setCorrectingId(null);
    }
  }

  return (
    <div className="space-y-7">
      <section>
        <p className="text-sm font-medium text-[#91a985]">
          YOUR RECORDS
        </p>
        <h2 className="mt-2 text-3xl font-bold text-[#35483c]">
          Transactions
        </h2>
        <p className="mt-2 text-sm text-[#858f82]">
          Review your spending and improve category predictions when needed.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e5eadd] bg-white p-5">
          <p className="text-sm text-[#858f82]">All transactions</p>
          <p className="mt-2 text-2xl font-bold text-[#35483c]">
            {expenses.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e5eadd] bg-white p-5">
          <p className="text-sm text-[#858f82]">Corrected</p>
          <p className="mt-2 text-2xl font-bold text-[#35483c]">
            {expenses.filter((expense) => expense.corrected_category).length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#e5eadd] bg-white p-5">
          <p className="text-sm text-[#858f82]">Not corrected</p>
          <p className="mt-2 text-2xl font-bold text-[#35483c]">
            {expenses.filter((expense) => !expense.corrected_category).length}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5eadd] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search descriptions or categories..."
            className="min-w-0 flex-1 rounded-xl border border-[#dce5d6] px-4 py-3 text-sm outline-none focus:border-[#91a985]"
          />

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-xl border border-[#dce5d6] bg-white px-4 py-3 text-sm text-[#35483c]"
          >
            <option>All</option>
            <option>Corrected</option>
            <option>Uncorrected</option>
          </select>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-[#fff3f0] p-3 text-sm text-[#a65d51]">
            {error}
          </p>
        )}

        {message && (
          <p className="mt-4 rounded-lg bg-[#edf4e9] p-3 text-sm text-[#526d49]">
            {message}
          </p>
        )}

        <div className="mt-5">
          <TransactionTable
            expenses={filteredExpenses}
            selectedCategories={selectedCategories}
            onCategoryChange={(id, category) =>
              setSelectedCategories((previous) => ({
                ...previous,
                [id]: category,
              }))
            }
            onCorrect={handleCorrection}
            correctingId={correctingId}
          />
        </div>

        <p className="mt-4 text-xs text-[#858f82]">
          Showing {filteredExpenses.length} of {expenses.length} transactions.
        </p>
      </section>
    </div>
  );
}

export default Transactions;
