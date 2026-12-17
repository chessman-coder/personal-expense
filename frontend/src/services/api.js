
const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://127.0.0.1:8000")
)
  .replace(/\/+$/, "");

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Something went wrong. Please try again."
    );
  }

  return data;
}

export async function getExpenses() {
  const response = await fetch(`${API_URL}/expenses`);
  return handleResponse(response);
}

export async function predictExpense(expense) {
  const response = await fetch(`${API_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(expense),
  });

  return handleResponse(response);
}

export async function correctExpense(expenseId, category) {
  const response = await fetch(
    `${API_URL}/expenses/${expenseId}/correct`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        corrected_category: category,
      }),
    }
  );

  return handleResponse(response);
}

// Get saved budget settings
export async function getBudget() {
  const response = await fetch(`${API_URL}/budget`);
  return handleResponse(response);
}

// Create or update budget settings
export async function saveBudget(budget) {
  const response = await fetch(`${API_URL}/budget`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(budget),
  });

  return handleResponse(response);
}
