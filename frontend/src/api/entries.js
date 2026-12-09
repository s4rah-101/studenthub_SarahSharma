import { request } from "./client";

// Income and expense entries (the backend calls them expenses)
export const getEntries = () => request("/api/expenses");
export const createEntry = entry => request("/api/expenses", { method: "POST", body: entry });
export const updateEntry = (id, changes) => request(`/api/expenses/${id}`, { method: "PUT", body: changes });
export const deleteEntry = id => request(`/api/expenses/${id}`, { method: "DELETE" });
