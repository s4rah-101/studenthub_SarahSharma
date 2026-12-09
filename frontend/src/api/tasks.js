import { request } from "./client";

export const getTasks = () => request("/api/tasks");
export const createTask = task => request("/api/tasks", { method: "POST", body: task });
export const updateTask = (id, changes) => request(`/api/tasks/${id}`, { method: "PUT", body: changes });
export const deleteTask = id => request(`/api/tasks/${id}`, { method: "DELETE" });
export const clearCompletedTasks = () => request("/api/tasks/completed", { method: "DELETE" });
