import { request } from "./client";

export const signup = details => request("/api/auth/signup", { method: "POST", body: details, auth: false });
export const login = details => request("/api/auth/login", { method: "POST", body: details, auth: false });
export const getMe = () => request("/api/auth/me");
