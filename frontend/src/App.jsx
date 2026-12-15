
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

const CATEGORIES = [
  "Bills & Utilities",
  "Education",
  "Entertainment",
  "Food & Beverages",
  "Health & Personal Care",
  "Shopping",
  "Transportation",
];

function App() {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");

  const [expenses, setExpenses] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState({});
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [correctingId, setCorrectingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // --------------------------------
  // 1. Load expense history
  // --------------------------------

  async function loadExpenses() {
    try {
      const response = await fetch(`${API_URL}/expenses`);

      if (!response.ok) {
        throw new Error("Could not load expense history.");
      }

      const data = await response.json();
      setExpenses(data);
      setError("");

    } catch (err) {
      setError(
        "Cannot connect to the backend. Please check whether FastAPI is running."
      );
    }
  }

  useEffect(() => {
    loadExpenses();
  }, []);

  // --------------------------------
  // 2. Predict and save an expense
  // --------------------------------

  async function handlePredict(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setResult(null);

    if (!description.trim()) {
      setError("Please enter an expense description.");
      return;
    }

    if (amount !== "" && (!Number.isFinite(Number(amount)) || Number(amount) < 0)) {
      setError("Please enter a valid non-negative amount.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: description.trim(),
          amount: amount === "" ? null : Number(amount),
          currency: amount === "" ? null : currency,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed.");
      }

      setResult(data);
      setDescription("");
      setAmount("");
      setMessage("Expense classified and saved successfully.");

      await loadExpenses();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------
  // 3. Correct predicted category
  // --------------------------------

  async function handleCorrection(expenseId) {
    const correctedCategory = selectedCategories[expenseId];

    if (!correctedCategory) {
      setError("Please select a category first.");
      return;
    }

    setError("");
    setMessage("");
    setCorrectingId(expenseId);

    try {
      const response = await fetch(
        `${API_URL}/expenses/${expenseId}/correct`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            corrected_category: correctedCategory,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Correction failed.");
      }

      setMessage("Category correction saved successfully.");

      await loadExpenses();

      setSelectedCategories((previous) => {
        const updated = { ...previous };
        delete updated[expenseId];
        return updated;
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setCorrectingId(null);
    }
  }

  // --------------------------------
  // 4. Calculate dashboard statistics
  // --------------------------------

  const totalsByCurrency = expenses.reduce((totals, expense) => {
    if (expense.amount !== null && expense.amount !== undefined) {
      const currency = expense.currency || "Unspecified";

      totals[currency] =
        (totals[currency] || 0) + Number(expense.amount);
    }

    return totals;
  }, {});

  const correctedCount = expenses.filter(
    (expense) => expense.corrected_category !== null
  ).length;

  // --------------------------------
  // 5. Dashboard interface
  // --------------------------------

  return (
    <div className="min-h-screen bg-[#f8f8fc] text-slate-800">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">

          <div>
            <h1 className="text-xl font-bold tracking-tight text-violet-700">
              ExpenseWise
            </h1>

            <p className="text-xs text-slate-500">
              Personal Expense Classification
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
            ● ML System
          </span>

        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 py-9">

        {/* Page title */}
        <section>
          <p className="text-sm font-medium text-violet-600">
            PERSONAL FINANCE
          </p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Expense Dashboard
          </h2>

          <p className="mt-2 text-slate-500">
            Track your spending and let machine learning classify your expenses.
          </p>
        </section>

        {/* Error message */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Success message */}
        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {message}
          </div>
        )}

        {/* Dashboard summary */}
        <section className="grid gap-4 sm:grid-cols-3">

          {/* Total expenses */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total recorded expenses
            </p>

            <div className="mt-3 space-y-1">
              {Object.entries(totalsByCurrency).length === 0 ? (
                <p className="text-2xl font-bold">0.00</p>
              ) : (
                Object.entries(totalsByCurrency).map(
                  ([currency, total]) => (
                    <p key={currency} className="text-2xl font-bold">
                      {total.toFixed(2)} {currency}
                    </p>
                  )
                )
              )}
            </div>
          </div>

          {/* Transaction count */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total transactions
            </p>

            <p className="mt-3 text-2xl font-bold">
              {expenses.length}
            </p>
          </div>

          {/* Correction count */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Corrected predictions
            </p>

            <p className="mt-3 text-2xl font-bold">
              {correctedCount}
            </p>
          </div>

        </section>

        {/* Main dashboard */}
        <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">

          {/* Expense form */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

            <h3 className="text-lg font-bold">
              Add an expense
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Describe your purchase to get an ML prediction.
            </p>

            <form onSubmit={handlePredict} className="mt-6 space-y-4">

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Expense description
                </label>

                <input
                  type="text"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="e.g. Bought fried rice for lunch"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Amount and currency */}
              <div className="grid grid-cols-2 gap-3">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Amount
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Currency
                  </label>

                  <select
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-violet-400"
                  >
                    <option value="USD">USD</option>
                    <option value="KHR">KHR</option>
                  </select>
                </div>

              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-violet-600 px-4 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Classifying..." : "Classify Expense"}
              </button>

            </form>

            {/* Prediction result */}
            {result && (
              <div className="mt-6 rounded-xl border border-violet-200 bg-violet-50 p-4">

                <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
                  ML Prediction Result
                </p>

                <p className="mt-2 font-semibold text-violet-900">
                  {result.predicted_category}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {result.description}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Expense ID: {result.id}
                </p>

              </div>
            )}

          </div>

          {/* Expense history */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between gap-3">

              <div>
                <h3 className="text-lg font-bold">
                  Expense history
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your saved transactions and ML predictions.
                </p>
              </div>

              <button
                type="button"
                onClick={loadExpenses}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Refresh
              </button>

            </div>

            <div className="mt-5 space-y-4">

              {expenses.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                  No expenses recorded yet.
                </p>
              ) : (

                expenses.map((expense) => (

                  <div
                    key={expense.id}
                    className="rounded-xl border border-slate-100 p-4"
                  >

                    {/* Expense information */}
                    <div className="flex flex-wrap items-start justify-between gap-3">

                      <div className="min-w-0">
                        <p className="font-semibold">
                          {expense.description}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {expense.created_at
                            ? new Date(expense.created_at).toLocaleString()
                            : ""}
                        </p>
                      </div>

                      <p className="text-sm font-semibold text-slate-700">
                        {expense.amount !== null
                          ? `${Number(expense.amount).toFixed(2)} ${expense.currency || ""}`
                          : "—"}
                      </p>

                    </div>

                    {/* Prediction and correction */}
                    <div className="mt-3 space-y-2 text-sm">

                      <p>
                        <span className="text-slate-500">
                          Prediction:{" "}
                        </span>

                        <span className="font-medium">
                          {expense.predicted_category}
                        </span>
                      </p>

                      {expense.corrected_category && (
                        <p>
                          <span className="text-slate-500">
                            Correction:{" "}
                          </span>

                          <span className="font-medium text-emerald-700">
                            {expense.corrected_category}
                          </span>
                        </p>
                      )}

                    </div>

                    {/* Category correction */}
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">

                      <select
                        value={
                          selectedCategories[expense.id] ||
                          expense.corrected_category ||
                          expense.predicted_category
                        }
                        onChange={(event) =>
                          setSelectedCategories((previous) => ({
                            ...previous,
                            [expense.id]: event.target.value,
                          }))
                        }
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      >

                        {CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}

                      </select>

                      <button
                        type="button"
                        onClick={() => handleCorrection(expense.id)}
                        disabled={
                          correctingId === expense.id ||
                          (selectedCategories[expense.id] === undefined &&
                            !expense.corrected_category)
                        }
                        className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {correctingId === expense.id
                          ? "Saving..."
                          : "Save correction"}
                      </button>

                    </div>

                  </div>

                ))
              )}

            </div>

          </div>

        </section>

      </main>
    </div>
  );
}

export default App;
