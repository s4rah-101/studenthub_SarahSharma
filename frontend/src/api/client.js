// One place that talks to the StudentHub backend.
// The address comes from VITE_API_URL (frontend/.env locally, Vercel's
// Environment Variables when deployed). Locally it falls back to port 5000.

export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

// A deployed build without VITE_API_URL would call localhost and fail quietly
if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
    console.error("StudentHub: VITE_API_URL is not set. Add it in Vercel (Settings -> Environment Variables) and redeploy.");
}

export const TOKEN_KEY = "studenthub_token";

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

// Error with the HTTP status, so callers can react to 401, 404, 409...
export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

export const NETWORK_ERROR = "Something went wrong. Please check your connection and try again.";

/**
 * fetch() wrapper: sends and reads JSON, adds the login token
 * (Authorization: Bearer <token>) and turns failed responses into an
 * ApiError carrying the server's message.
 */
export async function request(path, { method = "GET", body, auth = true } = {}) {
    const headers = { "Content-Type": "application/json" };
    const token = getToken();
    if (auth && token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
        response = await fetch(API_URL + path, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body)
        });
    } catch {
        // The server could not be reached at all (offline, server down, CORS)
        throw new ApiError(NETWORK_ERROR, 0);
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        // A protected request was refused: the token is missing, expired or invalid.
        // AuthContext listens for this and logs the user out.
        if (response.status === 401 && auth && token) {
            window.dispatchEvent(new CustomEvent("studenthub:unauthorized", { detail: data?.message }));
        }
        const message = response.status >= 500 || !data?.message
            ? "Something went wrong. Please try again."
            : data.message;
        throw new ApiError(message, response.status);
    }

    return data;
}
