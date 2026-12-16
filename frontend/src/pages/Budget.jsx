
import { useEffect, useMemo, useState } from "react";
import { getBudget, saveBudget } from "../services/api";

const DEFAULT_BUDGET = {
  amount: "300",
  currency: "USD",
  period: "monthly",
  is_enabled: false,
};

function getPeriodStart(period) {
  const now = new Date();
  const start = new Date(now);

  if (period === "weekly") {
    const day = start.getDay();
    const daysSinceMonday = (day + 6) % 7;

    start.setDate(start.getDate() - daysSinceMonday);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }

  return start;
}

function formatMoney(amount, currency) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KHR" ? 0 : 2,
  }).format(amount);
}

function Budget({ expenses = [] }) {
  const [form, setForm] = useState(DEFAULT_BUDGET);
  const [savedBudget, setSavedBudget] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadBudget() {
      try {
        const data = await getBudget();

        if (data) {
          setSavedBudget(data);
          setForm({
            amount: String(data.amount),
            currency: data.currency,
            period: data.period,
            is_enabled: data.is_enabled,
          });
        }
      } catch (err) {
        setError(err.message || "Unable to load budget settings.");
      } finally {
        setIsLoading(false);
      }
    }

    loadBudget();
  }, []);

  const budgetSpending = useMemo(() => {
    if (!form.is_enabled) return 0;

    const periodStart = getPeriodStart(form.period);

    return expenses.reduce((total, expense) => {
      if (expense.currency !== form.currency) return total;
      if (expense.amount === null || expense.amount === undefined) {
        return total;
      }

      if (!expense.created_at) return total;

      const expenseDate = new Date(expense.created_at);

      if (
        Number.isNaN(expenseDate.getTime()) ||
        expenseDate < periodStart
      ) {
        return total;
      }

      return total + Number(expense.amount || 0);
    }, 0);
  }, [expenses, form.currency, form.period, form.is_enabled]);

  const budgetAmount = Number(form.amount) || 0;
  const remaining = budgetAmount - budgetSpending;

  const progress =
    budgetAmount > 0
      ? Math.min((budgetSpending / budgetAmount) * 100, 100)
      : 0;

  const isOverBudget = budgetSpending > budgetAmount;

  function updateForm(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setMessage("");
    setError("");
  }

  async function handleSave(event) {
    event.preventDefault();

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter a budget amount greater than zero.");
      return;
    }

    setIsSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        amount,
        currency: form.currency,
        period: form.period,
        is_enabled: form.is_enabled,
      };

      const result = await saveBudget(payload);

      setSavedBudget(result);
      setForm({
        amount: String(result.amount),
        currency: result.currency,
        period: result.period,
        is_enabled: result.is_enabled,
      });

      setMessage("Your budget settings have been saved.");
    } catch (err) {
      setError(err.message || "Unable to save your budget.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center text-[#858f82]">
        Loading budget settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#91a985]">
          FINANCIAL PLANNING
        </p>
        <h2 className="mt-1 text-3xl font-bold text-[#35483c]">
          Your Budget
        </h2>
        <p className="mt-2 text-sm text-[#858f82]">
          Set a spending limit and keep track of your expenses.
        </p>
      </div>

      {/* Budget status */}
      <section className="rounded-2xl border border-[#e5eadd] bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-semibold text-[#35483c]">
              Budget tracking
            </h3>
            <p className="mt-1 text-sm text-[#858f82]">
              Enable or disable your spending plan at any time.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              updateForm("is_enabled", !form.is_enabled)
            }
            aria-pressed={form.is_enabled}
            className={`relative h-8 w-14 rounded-full transition ${
              form.is_enabled ? "bg-[#91a985]" : "bg-[#d9dfd5]"
            }`}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                form.is_enabled ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>

        <div className="mt-5 border-t border-[#edf0e8] pt-4">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              form.is_enabled
                ? "bg-[#e5efdf] text-[#54734f]"
                : "bg-[#f1f2ef] text-[#858f82]"
            }`}
          >
            {form.is_enabled ? "Budget active" : "Budget disabled"}
          </span>
        </div>
      </section>

      {/* Budget settings */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#e5eadd] bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-semibold text-[#35483c]">
          Budget settings
        </h3>

        <p className="mt-1 text-sm text-[#858f82]">
          Choose how much you want to spend during each period.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#35483c]">
              Budget amount
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(event) =>
                updateForm("amount", event.target.value)
              }
              placeholder="Enter amount"
              required
              className="w-full rounded-xl border border-[#e1e7dc] bg-[#fafbf8] px-4 py-3 text-[#35483c] outline-none focus:border-[#91a985]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#35483c]">
              Currency
            </label>
            <select
              value={form.currency}
              onChange={(event) =>
                updateForm("currency", event.target.value)
              }
              className="w-full rounded-xl border border-[#e1e7dc] bg-[#fafbf8] px-4 py-3 text-[#35483c] outline-none focus:border-[#91a985]"
            >
              <option value="USD">USD ($)</option>
              <option value="KHR">KHR (៛)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-[#35483c]">
              Budget period
            </label>

            <div className="grid grid-cols-2 gap-3">
              {["weekly", "monthly"].map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => updateForm("period", period)}
                  className={`rounded-xl border px-4 py-3 text-sm font-medium capitalize transition ${
                    form.period === period
                      ? "border-[#91a985] bg-[#eaf1e5] text-[#54734f]"
                      : "border-[#e1e7dc] bg-white text-[#858f82] hover:bg-[#f7f9f4]"
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-[#fff0ed] px-4 py-3 text-sm text-[#b65e51]">
            {error}
          </p>
        )}

        {message && (
          <p className="mt-4 rounded-xl bg-[#eaf1e5] px-4 py-3 text-sm text-[#54734f]">
            {message}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0e8] pt-5">
          <p className="text-xs text-[#858f82]">
            {savedBudget
              ? "Your settings are saved in your database."
              : "Your budget is not saved yet."}
          </p>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-[#91a985] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#7f9974] disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save budget"}
          </button>
        </div>
      </form>

      {/* Spending overview */}
      {form.is_enabled && (
        <section className="rounded-2xl border border-[#e5eadd] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-[#35483c]">
                Spending overview
              </h3>
              <p className="mt-1 text-sm text-[#858f82]">
                Your {form.period} spending in {form.currency}.
              </p>
            </div>

            <span className="rounded-full bg-[#f2f5ec] px-3 py-1 text-xs font-medium capitalize text-[#687568]">
              {form.period}
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <div>
              <p className="text-sm text-[#858f82]">Total spent</p>
              <p className="mt-2 text-2xl font-bold text-[#35483c]">
                {formatMoney(budgetSpending, form.currency)}
              </p>
            </div>

            <div>
              <p className="text-sm text-[#858f82]">Budget limit</p>
              <p className="mt-2 text-2xl font-bold text-[#35483c]">
                {formatMoney(budgetAmount, form.currency)}
              </p>
            </div>

            <div>
              <p className="text-sm text-[#858f82]">
                {isOverBudget ? "Over budget" : "Remaining"}
              </p>
              <p
                className={`mt-2 text-2xl font-bold ${
                  isOverBudget ? "text-[#c87563]" : "text-[#71916a]"
                }`}
              >
                {formatMoney(
                  Math.abs(remaining),
                  form.currency
                )}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-[#687568]">
                Budget usage
              </span>
              <span className="font-semibold text-[#35483c]">
                {budgetAmount > 0
                  ? `${((budgetSpending / budgetAmount) * 100).toFixed(1)}%`
                  : "0%"}
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-[#edf1e9]">
              <div
                className={`h-full rounded-full transition-all ${
                  isOverBudget ? "bg-[#d68b78]" : "bg-[#91a985]"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-[#858f82]">
              {isOverBudget
                ? "You have exceeded your budget for this period."
                : "Your spending is within your budget limit."}
            </p>
          </div>
        </section>
      )}

      {!form.is_enabled && (
        <div className="rounded-2xl border border-dashed border-[#cbd8c3] bg-[#f8faf5] p-6 text-center">
          <h3 className="font-semibold text-[#35483c]">
            Your spending plan is paused
          </h3>
          <p className="mt-2 text-sm text-[#858f82]">
            Enable budget tracking whenever you're ready.
            Your expense history will remain unchanged.
          </p>
        </div>
      )}
    </div>
  );
}

export default Budget;
