import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import * as authApi from "../api/auth";
import { TOKEN_KEY } from "../api/client";
import { readStorage } from "../utils/storage";

const USER_KEY = "studenthub_user";

const AuthContext = createContext(null);

export function useAuth() {
    return useContext(AuthContext);
}

/**
 * Keeps track of who is logged in.
 * - The JWT from the backend is saved in localStorage (studenthub_token)
 *   and sent with every API request by api/client.js.
 * - On page load a saved token is checked with GET /api/auth/me.
 * - If the server ever answers 401 (expired / invalid token), the user is
 *   logged out and sent to the login page with a message.
 */
export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
    const [user, setUser] = useState(() => (localStorage.getItem(TOKEN_KEY) ? readStorage(USER_KEY, null) : null));
    // "checking" while a saved token is being verified
    const [status, setStatus] = useState(() => (localStorage.getItem(TOKEN_KEY) ? "checking" : "guest"));
    const [notice, setNotice] = useState("");
    // true right after signing up, so the dashboard can say "Welcome"
    const [isNewUser, setIsNewUser] = useState(false);
    // True after the user clicks "Log out" (not when a session expires)
    const [signedOut, setSignedOut] = useState(false);
    const { pathname } = useLocation();

    // Once the user has left the page they logged out on, forget the flag
    useEffect(() => { setSignedOut(false); }, [pathname]);

    const saveSession = useCallback(({ token: newToken, user: newUser }, isNew = false) => {
        localStorage.setItem(TOKEN_KEY, newToken);
        localStorage.setItem(USER_KEY, JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        setStatus("authenticated");
        setNotice("");
        setIsNewUser(isNew);
    }, []);

    const logout = useCallback((message = "", { manual = false } = {}) => {
        setSignedOut(manual);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
        setStatus("guest");
        setNotice(message);
        setIsNewUser(false);
    }, []);

    // Check a saved token once when the app opens
    useEffect(() => {
        if (!token || status !== "checking") return;
        let cancelled = false;

        authApi.getMe()
            .then(data => {
                if (cancelled) return;
                setUser(data.user);
                localStorage.setItem(USER_KEY, JSON.stringify(data.user));
                setStatus("authenticated");
            })
            .catch(error => {
                if (cancelled) return;
                if (error.status === 401) {
                    logout("Your session has expired. Please log in again.");
                } else {
                    // Server unreachable: keep the saved user; pages show their own errors
                    setStatus(readStorage(USER_KEY, null) ? "authenticated" : "guest");
                }
            });

        return () => { cancelled = true; };
    }, [token, status, logout]);

    // Any API call that gets a 401 logs the user out
    useEffect(() => {
        const onUnauthorized = () => logout("Your session has expired. Please log in again.");
        window.addEventListener("studenthub:unauthorized", onUnauthorized);
        return () => window.removeEventListener("studenthub:unauthorized", onUnauthorized);
    }, [logout]);

    const login = useCallback(async details => saveSession(await authApi.login(details)), [saveSession]);
    const signup = useCallback(async details => saveSession(await authApi.signup(details), true), [saveSession]);

    const value = useMemo(() => ({
        user,
        token,
        status,
        isLoggedIn: status === "authenticated" && Boolean(user),
        notice,
        isNewUser,
        signedOut,
        clearNotice: () => setNotice(""),
        login,
        signup,
        logout
    }), [user, token, status, notice, isNewUser, signedOut, login, signup, logout]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
