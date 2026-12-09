import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Full-page "checking your session" state
export function PageLoader({ label = "Loading..." }) {
    return (
        <main className="grid min-h-[70vh] place-items-center pt-24" aria-busy="true">
            <div className="flex flex-col items-center gap-4 text-muted">
                <span className="size-9 animate-spin rounded-full border-[3px] border-line border-t-accent" aria-hidden="true" />
                <p>{label}</p>
            </div>
        </main>
    );
}

// Only logged-in users can see these pages. Everyone else is sent to
// /login, which remembers the page they wanted and returns them after.
export function ProtectedRoute({ children }) {
    const { status, isLoggedIn, signedOut } = useAuth();
    const location = useLocation();

    if (status === "checking") return <PageLoader label="Checking your session..." />;
    // Clicking "Log out" on a protected page goes home, not to the login form
    if (!isLoggedIn && signedOut) return <Navigate to="/" replace />;
    if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location }} />;
    return children;
}

// Login and signup make no sense when already logged in. This also runs
// right after logging in, sending the user back to the page they wanted.
export function GuestOnlyRoute({ children }) {
    const { status, isLoggedIn } = useAuth();
    const location = useLocation();

    if (status === "checking") return <PageLoader label="Checking your session..." />;
    if (isLoggedIn) return <Navigate to={location.state?.from?.pathname || "/dashboard"} replace />;
    return children;
}
