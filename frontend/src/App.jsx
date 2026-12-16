
import { useCallback, useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import { getExpenses } from "./services/api";

import Home from "./pages/Home";
import AddExpense from "./pages/AddExpense";
import Transactions from "./pages/Transactions";
import Analytics from "./pages/Analytics";
import Budget from "./pages/Budget";

function App() {
  const [activePage, setActivePage] = useState("Home");
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadExpenses = useCallback(async () => {
    try {
      const data = await getExpenses();
      setExpenses(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(
        err.message || "Unable to load your expenses. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  function renderPage() {
    switch (activePage) {
      case "Home":
        return (
          <Home
            expenses={expenses}
            onNavigate={setActivePage}
          />
        );

      case "Add Expense":
        return (
          <AddExpense
            onExpenseAdded={loadExpenses}
          />
        );

      case "Transactions":
        return (
          <Transactions
            expenses={expenses}
            onExpensesChanged={loadExpenses}
          />
        );

      case "Analytics":
        return (
          <Analytics
            expenses={expenses}
          />
        );

      case "Budget":
        return (
          <Budget
            expenses={expenses}
          />
        );

      default:
        return (
          <Home
            expenses={expenses}
            onNavigate={setActivePage}
          />
        );
    }
  }

  return (
    <div className="min-h-screen bg-[#f2f5ec]">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f0d5ce] bg-[#fff4f1] px-4 py-3">
            <p className="text-sm text-[#a65d50]">
              {error}
            </p>

            <button
              type="button"
              onClick={loadExpenses}
              className="text-sm font-semibold text-[#a65d50] underline"
            >
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-[#e5eadd] bg-white p-10 text-center">
            <p className="text-sm text-[#858f82]">
              Loading your Spendly dashboard...
            </p>
          </div>
        ) : (
          renderPage()
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-6 pb-8 pt-4 text-center">
        <p className="text-xs text-[#858f82]">
          Spendly · Your spending, understood.
        </p>
      </footer>
    </div>
  );
}

export default App;
