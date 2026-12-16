
-- ============================================
-- Spendly: Personal Expense Classification
-- Analytics SQL Queries
-- Database: SQLite
-- ============================================


-- 1. Retrieve all expenses
SELECT *
FROM expenses
ORDER BY created_at DESC;


-- 2. Calculate total spending by currency
SELECT
    currency,
    COUNT(*) AS total_transactions,
    SUM(amount) AS total_spending
FROM expenses
WHERE amount IS NOT NULL
GROUP BY currency;


-- 3. Calculate spending by effective category
SELECT
    COALESCE(corrected_category, predicted_category) AS category,
    currency,
    COUNT(*) AS transaction_count,
    SUM(amount) AS total_spending
FROM expenses
WHERE amount IS NOT NULL
GROUP BY category, currency
ORDER BY currency, total_spending DESC;


-- 4. Count corrected and uncorrected expenses
SELECT
    COUNT(*) AS total_expenses,
    SUM(CASE
        WHEN corrected_category IS NOT NULL THEN 1
        ELSE 0
    END) AS correction_records,
    SUM(CASE
        WHEN corrected_category IS NULL THEN 1
        ELSE 0
    END) AS uncorrected_expenses
FROM expenses;


-- 5. Compare original predictions and user corrections
SELECT
    predicted_category,
    corrected_category,
    COUNT(*) AS total
FROM expenses
WHERE corrected_category IS NOT NULL
GROUP BY predicted_category, corrected_category
ORDER BY total DESC;


-- 6. Identify actual category changes
SELECT
    predicted_category,
    corrected_category,
    COUNT(*) AS actual_changes
FROM expenses
WHERE corrected_category IS NOT NULL
  AND corrected_category != predicted_category
GROUP BY predicted_category, corrected_category
ORDER BY actual_changes DESC;


-- 7. Analyze monthly spending
SELECT
    strftime('%Y-%m', created_at) AS month,
    currency,
    COALESCE(corrected_category, predicted_category) AS category,
    SUM(amount) AS total_spending,
    COUNT(*) AS transaction_count
FROM expenses
WHERE amount IS NOT NULL
GROUP BY month, currency, category
ORDER BY month DESC, currency, total_spending DESC;


-- 8. Retrieve budget settings
SELECT
    id,
    amount,
    currency,
    period,
    is_enabled,
    updated_at
FROM budget_settings;

