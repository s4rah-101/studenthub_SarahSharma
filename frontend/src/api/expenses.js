// Talks to the StudentHub backend (Express + MongoDB).
// The address comes from VITE_API_URL (see .env.example); locally it
// defaults to the Express server on port 5000.

export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

// fetch() wrapper: sends/reads JSON and turns error responses into
// an Error with the server's message
async function request(path, options = {}) {
    let response;
    try {
        response = await fetch(API_URL + path, {
            ...options,
            headers: { "Content-Type": "application/json", ...options.headers }
        });
    } catch {
        throw new Error("Can't reach the server. Is the backend running?");
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(data?.message || `Request failed (${response.status})`);
    }
    return data;
}

// GET /api/expenses -> array of expenses
export function getExpenses() {
    return request("/api/expenses");
}

// POST /api/expenses -> the saved expense
export function addExpense(expense) {
    return request("/api/expenses", { method: "POST", body: JSON.stringify(expense) });
}

// DELETE /api/expenses/:id -> { message, id }
export function deleteExpense(id) {
    return request("/api/expenses/" + encodeURIComponent(id), { method: "DELETE" });
}
