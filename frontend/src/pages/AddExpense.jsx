
import { useState } from "react";
import { predictExpense, correctExpense } from "../services/api";

const CURRENCIES = ["USD", "KHR"];

const CATEGORIES = [
  "Bills & Utilities",
  "Education",
  "Entertainment",
  "Food & Beverages",
  "Health & Personal Care",
  "Shopping",
  "Transportation",
];

function AddExpense({ onExpenseAdded }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");

  const [result, setResult] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [correcting, setCorrecting] = useState(false);
  const [error, setError] = useState("");
  const [correctionMessage, setCorrectionMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setCorrectionMessage("");
    setResult(null);

    if (!description.trim()) {
      setError("Please enter an expense description.");
      return;
    }

    if (
      amount !== "" &&
      (!Number.isFinite(Number(amount)) || Number(amount) < 0)
    ) {
      setError("Please enter a valid non-negative amount.");
      return;
    }

    setLoading(true);

    try {
      const data = await predictExpense({
        description: description.trim(),
        amount: amount === "" ? null : Number(amount),
        currency: amount === "" ? null : currency,
      });

      setResult(data);
      setSelectedCategory(data.predicted_category);
      setDescription("");
      setAmount("");

      await onExpenseAdded();
    } catch (err) {
      setError(err.message || "Unable to classify this expense.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCorrection() {
    const expenseId = result?.id ?? result?.expense_id;

    if (!expenseId) {
      setError("Could not find the saved expense ID. Please check the API response.");
      return;
    }

    if (selectedCategory === result.predicted_category) {
      setCorrectionMessage("The predicted category is already correct.");
      return;
    }

    setCorrecting(true);
    setError("");
    setCorrectionMessage("");

    try {
      await correctExpense(expenseId, selectedCategory);

      setResult((previous) => ({
        ...previous,
        corrected_category: selectedCategory,
      }));

      await onExpenseAdded();

      setCorrectionMessage("Category correction saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save category correction.");
    } finally {
      setCorrecting(false);
    }
  }

  const currentCategory =
    result?.corrected_category || result?.predicted_category;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <section>
        <p className="text-sm font-medium text-[#91a985]">
          SMART EXPENSE TRACKING
        </p>

        <h2 className="mt-2 text-3xl font-bold text-[#35483c]">
          Add an expense
        </h2>

        <p className="mt-2 text-sm text-[#858f82]">
          Describe what you spent money on. Our ML model will predict its category.
        </p>
      </section>

      <section className="rounded-2xl border border-[#e5eadd] bg-white p-6 shadow-sm sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#35483c]">
              What did you spend money on?
            </label>

            <input
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="e.g. Bought fried rice for lunch"
              maxLength={500}
              className="w-full rounded-xl border border-[#dce5d6] px-4 py-3 text-sm outline-none focus:border-[#91a985] focus:ring-2 focus:ring-[#dce8d5]"
            />

            <p className="mt-2 text-xs text-[#858f82]">
              Be descriptive for a more meaningful category prediction.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#35483c]">
                Amount
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-[#dce5d6] px-4 py-3 text-sm outline-none focus:border-[#91a985] focus:ring-2 focus:ring-[#dce8d5]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#35483c]">
                Currency
              </label>

              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                className="w-full rounded-xl border border-[#dce5d6] bg-white px-4 py-3 text-sm outline-none focus:border-[#91a985]"
              >
                {CURRENCIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-[#f0c8c1] bg-[#fff3f0] p-3 text-sm text-[#a65d51]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || correcting}
            className="w-full rounded-xl bg-[#91a985] px-5 py-3 font-semibold text-white transition hover:bg-[#78936d] disabled:opacity-60"
          >
            {loading ? "Analyzing expense..." : "Classify expense"}
          </button>
        </form>
      </section>

      {result && (
        <section className="rounded-2xl border border-[#dce5d6] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dce8d5] text-[#526d49]">
              ✓
            </span>

            <div>
              <p className="text-sm font-semibold text-[#35483c]">
                Expense saved successfully
              </p>
              <p className="text-xs text-[#858f82]">
                Your ML classification result
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#f2f5ec] p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-[#858f82]">
              ML predicted category
            </p>

            <h3 className="mt-2 text-xl font-bold text-[#35483c]">
              {result.predicted_category}
            </h3>

            <p className="mt-2 text-sm text-[#687568]">
              {result.description}
            </p>

            {result.amount !== null && result.amount !== undefined && (
              <p className="mt-2 text-sm font-semibold text-[#35483c]">
                {Number(result.amount).toFixed(2)} {result.currency}
              </p>
            )}
          </div>

          <div className="mt-5 space-y-3">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#35483c]">
                Is this category correct?
              </label>

              <select
                value={selectedCategory}
                onChange={(event) => {
                  setSelectedCategory(event.target.value);
                  setCorrectionMessage("");
                }}
                disabled={correcting}
                className="w-full rounded-xl border border-[#dce5d6] bg-white px-4 py-3 text-sm outline-none focus:border-[#91a985]"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {result.corrected_category && (
              <p className="text-xs text-[#687568]">
                Current saved category: {currentCategory}
              </p>
            )}

            <button
              type="button"
              onClick={handleCorrection}
              disabled={
                correcting ||
                selectedCategory === currentCategory
              }
              className="w-full rounded-xl border border-[#91a985] px-5 py-3 font-semibold text-[#526d49] transition hover:bg-[#f2f5ec] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {correcting ? "Saving correction..." : "Save category correction"}
            </button>

            {correctionMessage && (
              <p className="rounded-xl bg-[#f2f5ec] p-3 text-sm text-[#526d49]">
                {correctionMessage}
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default AddExpense;
