import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import ScrollToTop from "./components/ScrollToTop";
import ScrollProgress from "./components/ScrollProgress";
import PageTransition from "./components/PageTransition";
import { GuestOnlyRoute, PageLoader, ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";

// The charts library is big, so the Analytics page loads only when opened
const Analytics = lazy(() => import("./pages/Analytics"));

const THEME_KEY = "studenthub_theme";

export default function App() {
    const { user } = useAuth();

    // Light / dark theme, remembered between visits
    const [theme, setTheme] = useState(() => (localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"));

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
        localStorage.setItem(THEME_KEY, theme);
    }, [theme]);

    const toggleTheme = () => setTheme(current => (current === "dark" ? "light" : "dark"));

    return (
        <>
            <ScrollToTop />
            <ScrollProgress />
            <Navbar theme={theme} onToggleTheme={toggleTheme} />

            {/* Only the matching page renders; the navbar and footer stay */}
            <PageTransition>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />

                <Route path="/login" element={<GuestOnlyRoute><Login /></GuestOnlyRoute>} />
                <Route path="/signup" element={<GuestOnlyRoute><Signup /></GuestOnlyRoute>} />

                {/* Logged-in users only. key={user id} gives each account a fresh dashboard */}
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard key={user?._id} /></ProtectedRoute>} />
                <Route path="/analytics" element={
                    <ProtectedRoute>
                        <Suspense fallback={<PageLoader label="Loading your charts..." />}>
                            <Analytics key={user?._id} />
                        </Suspense>
                    </ProtectedRoute>
                } />

                <Route path="*" element={<NotFound />} />
            </Routes>
            </PageTransition>

            <Footer />
            <BackToTop />
        </>
    );
}
