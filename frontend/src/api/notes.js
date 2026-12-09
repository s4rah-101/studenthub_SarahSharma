import { request } from "./client";

export const getNotes = () => request("/api/notes");
export const createNote = note => request("/api/notes", { method: "POST", body: note });
export const updateNote = (id, changes) => request(`/api/notes/${id}`, { method: "PUT", body: changes });
export const deleteNote = id => request(`/api/notes/${id}`, { method: "DELETE" });
