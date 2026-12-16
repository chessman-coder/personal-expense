
import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const PERIODS = [
  { label: "All time", value: "all" },
  { label: "Last 30 days", value: "30" },
  { label: "Last 90 days", value: "90" },
];

const CHART_COLORS = [
  "#91A985",
  "#D6B77A",
  "#A9BED0",
  "#D9B9B0",
  "#A9A1C4",
  "#C1CDA5",
  "#D9C5A1",
];

const formatMoney = (value, currency) => {
  const amount = Number(value) || 0;

  return `${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
};

function Analytics({ expenses = [] }) {
  const [period, setPeriod] = useState("all");

  // Filter expenses by selected date range.
  const filteredExpenses = useMemo(() => {
    const now = new Date();

    return expenses.filter((expense) => {
      if (period === "all") return true;
      if (!expense.created_at) return false;

      const expenseDate = new Date(expense.created_at);

      if (Number.isNaN(expenseDate.getTime())) return false;

      const cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - Number(period));

      return expenseDate >= cutoff && expenseDate <= now;
    });
  }, [expenses, period]);

  // Group all financial calculations by currency.
  const currencyGroups = useMemo(() => {
    const groups = {};

    filteredExpenses.forEach((expense) => {
      const currency = expense.currency || "Unspecified";
      const category =
        expense.corrected_category || expense.predicted_category;

      if (!groups[currency]) {
        groups[currency] = {
          total: 0,
          transactions: 0,
          categories: {},
        };
      }

      groups[currency].transactions += 1;

      const amount = Number(expense.amount);

      if (
        expense.amount !== null &&
        expense.amount !== undefined &&
        Number.isFinite(amount)
      ) {
        groups[currency].total += amount;

        if (category) {
          groups[currency].categories[category] =
            (groups[currency].categories[category] || 0) + amount;
        }
      }
    });

    return groups;
  }, [filteredExpenses]);

  const currencies = Object.keys(currencyGroups);

  // Monthly spending grouped separately by currency.
  const monthlyGroups = useMemo(() => {
    const groups = {};

    filteredExpenses.forEach((expense) => {
      if (
        expense.amount === null ||
        expense.amount === undefined ||
        !expense.created_at
      ) {
        return;
      }

      const amount = Number(expense.amount);
      const date = new Date(expense.created_at);

      if (!Number.isFinite(amount) || Number.isNaN(date.getTime())) {
        return;
      }

      const currency = expense.currency || "Unspecified";

      const month = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!groups[currency]) groups[currency] = {};

      groups[currency][month] =
        (groups[currency][month] || 0) + amount;
    });

    return groups;
  }, [filteredExpenses]);

  const categoriesUsed = new Set(
    filteredExpenses
      .map(
        (expense) =>
          expense.corrected_category || expense.predicted_category
      )
      .filter(Boolean)
  ).size;

  const correctedCount = filteredExpenses.filter(
    (expense) => expense.corrected_category
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#91a985]">
            SPENDING INSIGHTS
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#35483c]">
            Analytics
          </h2>

          <p className="mt-2 text-sm text-[#858f82]">
            Understand your spending habits through visual insights.
          </p>
        </div>

        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className="rounded-xl border border-[#dce5d6] bg-white px-4 py-3 text-sm text-[#35483c] outline-none focus:border-[#91a985]"
        >
          {PERIODS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </section>

      {/* Empty state */}
      {filteredExpenses.length === 0 ? (
        <div className="rounded-2xl border border-[#e5eadd] bg-white p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2e8] text-2xl">
            <span>◷</span>
          </div>

          <h3 className="mt-4 font-semibold text-[#35483c]">
            No spending data yet
          </h3>

          <p className="mt-2 text-sm text-[#858f82]">
            Add expenses to see your category distribution and spending trends.
          </p>
        </div>
      ) : (
        <>
          {/* Overview cards */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm">
              <p className="text-sm text-[#858f82]">Total transactions</p>
              <p className="mt-3 text-3xl font-bold text-[#35483c]">
                {filteredExpenses.length}
              </p>
              <p className="mt-2 text-xs text-[#858f82]">
                Recorded expenses in this period
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm">
              <p className="text-sm text-[#858f82]">Categories used</p>
              <p className="mt-3 text-3xl font-bold text-[#35483c]">
                {categoriesUsed}
              </p>
              <p className="mt-2 text-xs text-[#858f82]">
                Unique expense categories
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm">
              <p className="text-sm text-[#858f82]">Corrected predictions</p>
              <p className="mt-3 text-3xl font-bold text-[#35483c]">
                {correctedCount}
              </p>
              <p className="mt-2 text-xs text-[#858f82]">
                Categories manually corrected
              </p>
            </div>
          </section>

          {/* Currency totals */}
          <section className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#35483c]">
                Spending overview
              </h3>
              <p className="mt-1 text-sm text-[#858f82]">
                Your recorded spending, separated by currency.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {currencies.map((currency) => (
                <div
                  key={currency}
                  className="rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm"
                >
                  <p className="text-sm text-[#858f82]">
                    Total spending · {currency}
                  </p>

                  <p className="mt-3 text-2xl font-bold text-[#35483c]">
                    {formatMoney(
                      currencyGroups[currency].total,
                      currency
                    )}
                  </p>

                  <p className="mt-2 text-xs text-[#858f82]">
                    {currencyGroups[currency].transactions} transactions
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Pie / Doughnut charts */}
          <section className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#35483c]">
                Spending by category
              </h3>
              <p className="mt-1 text-sm text-[#858f82]">
                See how much each category contributes to your spending.
              </p>
            </div>

            {currencies.map((currency) => {
              const categoryData = Object.entries(
                currencyGroups[currency].categories
              )
                .filter(([, amount]) => amount > 0)
                .map(([name, value]) => ({
                  name,
                  value,
                }))
                .sort((a, b) => b.value - a.value);

              const total = categoryData.reduce(
                (sum, item) => sum + item.value,
                0
              );

              return (
                <div
                  key={currency}
                  className="rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-semibold text-[#35483c]">
                      {currency} distribution
                    </h4>

                    <span className="text-sm text-[#858f82]">
                      {formatMoney(total, currency)}
                    </span>
                  </div>

                  {categoryData.length === 0 ? (
                    <p className="py-12 text-center text-sm text-[#858f82]">
                      No expense amounts available for this currency.
                    </p>
                  ) : (
                    <div className="grid items-center gap-4 lg:grid-cols-2">
                      <div className="h-[280px] min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={65}
                              outerRadius={100}
                              paddingAngle={3}
                              stroke="none"
                            >
                              {categoryData.map((item, index) => (
                                <Cell
                                  key={item.name}
                                  fill={
                                    CHART_COLORS[
                                      index % CHART_COLORS.length
                                    ]
                                  }
                                />
                              ))}
                            </Pie>

                            <Tooltip
                              formatter={(value) => [
                                formatMoney(value, currency),
                                "Spending",
                              ]}
                              contentStyle={{
                                borderRadius: "12px",
                                border: "1px solid #e5eadd",
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="space-y-4">
                        {categoryData.map((item, index) => {
                          const percentage =
                            total > 0 ? (item.value / total) * 100 : 0;

                          return (
                            <div key={item.name}>
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-2">
                                  <span
                                    className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor:
                                        CHART_COLORS[
                                          index % CHART_COLORS.length
                                        ],
                                    }}
                                  />

                                  <div>
                                    <p className="text-sm font-medium text-[#35483c]">
                                      {item.name}
                                    </p>
                                    <p className="mt-1 text-xs text-[#858f82]">
                                      {percentage.toFixed(1)}% of spending
                                    </p>
                                  </div>
                                </div>

                                <p className="text-right text-sm font-semibold text-[#35483c]">
                                  {formatMoney(item.value, currency)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          {/* Monthly spending trend */}
          <section className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-[#35483c]">
                Monthly spending trend
              </h3>

              <p className="mt-1 text-sm text-[#858f82]">
                Compare your spending across months without mixing currencies.
              </p>
            </div>

            {Object.entries(monthlyGroups).map(([currency, months]) => {
              const chartData = Object.entries(months)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([month, amount]) => {
                  const [year, monthNumber] = month.split("-");

                  return {
                    month: new Date(
                      Number(year),
                      Number(monthNumber) - 1,
                      1
                    ).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    }),
                    amount,
                  };
                });

              return (
                <div
                  key={currency}
                  className="rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm sm:p-6"
                >
                  <h4 className="mb-5 font-semibold text-[#35483c]">
                    {currency}
                  </h4>

                  {chartData.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#858f82]">
                      No monthly spending data available.
                    </p>
                  ) : (
                    <div className="h-[300px] min-w-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={chartData}
                          margin={{
                            top: 10,
                            right: 10,
                            left: 5,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#edf1e8"
                          />

                          <XAxis
                            dataKey="month"
                            tick={{ fill: "#858f82", fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                          />

                          <YAxis
                            tick={{ fill: "#858f82", fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                            width={75}
                          />

                          <Tooltip
                            formatter={(value) => [
                              formatMoney(value, currency),
                              "Spending",
                            ]}
                            contentStyle={{
                              borderRadius: "12px",
                              border: "1px solid #e5eadd",
                            }}
                          />

                          <Bar
                            dataKey="amount"
                            fill="#91A985"
                            radius={[7, 7, 0, 0]}
                            maxBarSize={55}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}

export default Analytics;
