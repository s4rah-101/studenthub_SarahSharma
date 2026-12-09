import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import Icon, { ICONS } from "./Icon";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toaster";

const GUEST_LINKS = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" }
];

const USER_LINKS = [
    { to: "/", label: "Home" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/analytics", label: "Analytics" },
    { to: "/about", label: "About" }
];

const initials = name => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "?";

// Site-wide navigation. NavLink switches pages without reloading
// and adds the "active" class to the link of the current page.
export default function Navbar({ theme, onToggleTheme }) {
    const { user, isLoggedIn, logout } = useAuth();
    const showToast = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [hidden, setHidden] = useState(false);
    const accountRef = useRef(null);

    // Close menus after moving to another page
    useEffect(() => {
        setMenuOpen(false);
        setAccountOpen(false);
        setHidden(false);
    }, [location.pathname]);

    // Shadow once scrolled; hide when scrolling down, show when scrolling up
    useEffect(() => {
        let lastY = window.scrollY;

        function onScroll() {
            const y = window.scrollY;
            setScrolled(y > 50);
            setHidden(y > lastY && y > 400);
            lastY = y;
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Close the account menu on outside click or Esc
    useEffect(() => {
        if (!accountOpen) return;
        const onClick = event => { if (!accountRef.current?.contains(event.target)) setAccountOpen(false); };
        const onKey = event => { if (event.key === "Escape") setAccountOpen(false); };
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [accountOpen]);

    function handleLogout() {
        // Leave the protected page first, so it doesn't bounce to /login
        navigate("/");
        logout();
        showToast("You're logged out. See you soon!");
    }

    const isDark = theme === "dark";
    const links = isLoggedIn ? USER_LINKS : GUEST_LINKS;

    return (
        <nav className={
            "navbar fixed inset-x-0 top-2.5 z-50 mx-auto flex w-[94%] max-w-6xl flex-wrap items-center justify-between rounded-2xl border border-line bg-surface/90 py-2 pr-2 pl-3.5 backdrop-blur-md transition-[translate,box-shadow] duration-500 md:top-3.5 md:w-[92%] md:flex-nowrap md:gap-5 md:py-2.5 md:pr-2.5 md:pl-5" +
            (scrolled ? " shadow-soft" : "") +
            (hidden && !menuOpen && !accountOpen ? " -translate-y-[170%]" : "") +
            (menuOpen ? " menu-open" : "")}
            aria-label="Main navigation">

            <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold whitespace-nowrap text-ink md:text-[1.35rem]">
                <span className="size-3 rounded-full bg-accent shadow-[5px_-5px_0_-1px_var(--color-butter)]" aria-hidden="true" />
                StudentHub
            </Link>

            <ul id="navLinks" className={"order-3 w-full flex-col gap-0.5 pt-2.5 md:order-none md:flex md:w-auto md:flex-row md:pt-0 " + (menuOpen ? "flex" : "hidden")}>
                {links.map(link => (
                    <li key={link.to}>
                        <NavLink to={link.to} end className="nav-link">{link.label}</NavLink>
                    </li>
                ))}

                {/* Small screens: account actions live in the menu */}
                {isLoggedIn ? (
                    <li className="mt-2 border-t border-dashed border-line pt-2 md:hidden">
                        <p className="px-3.5 py-2 text-sm text-muted">Signed in as <strong className="text-ink">{user.name}</strong></p>
                        <button type="button" onClick={handleLogout} className="nav-link flex w-full items-center gap-2 text-left">
                            <Icon d={ICONS.logout} /> Log out
                        </button>
                    </li>
                ) : (
                    <li className="mt-2 grid grid-cols-2 gap-2 border-t border-dashed border-line pt-3 md:hidden">
                        <Link to="/login" className="btn-ghost grid h-11 place-items-center">Log in</Link>
                        <Link to="/signup" className="btn-dark grid h-11 place-items-center">Sign up</Link>
                    </li>
                )}
            </ul>

            <div className="flex items-center gap-2">
                <button type="button" onClick={onToggleTheme}
                    className="grid size-[42px] place-items-center rounded-xl border border-line text-ink transition hover:bg-paper"
                    aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}>
                    <Icon d={isDark ? ICONS.sun : ICONS.moon} className="size-[19px]" />
                </button>

                {isLoggedIn ? (
                    <div ref={accountRef} className="relative hidden md:block">
                        <button type="button" onClick={() => setAccountOpen(open => !open)}
                            className="flex h-[42px] items-center gap-2 rounded-xl border border-line py-1 pr-3 pl-1 transition hover:bg-paper"
                            aria-haspopup="menu" aria-expanded={accountOpen} aria-label={"Account menu for " + user.name}>
                            <span className="grid size-8 place-items-center rounded-lg bg-lilac text-sm font-semibold text-coal">{initials(user.name)}</span>
                            <span className="max-w-28 truncate text-[.95rem] font-medium">{user.name.split(" ")[0]}</span>
                        </button>

                        {accountOpen && (
                            <div role="menu" className="absolute top-[calc(100%+10px)] right-0 w-64 rounded-2xl border border-line bg-surface p-2 shadow-soft-lg transition starting:-translate-y-1 starting:opacity-0">
                                <div className="px-3 py-2.5">
                                    <p className="truncate font-semibold">{user.name}</p>
                                    <p className="truncate text-sm text-muted">{user.email}</p>
                                </div>
                                <div className="my-1 border-t border-dashed border-line" />
                                <Link role="menuitem" to="/dashboard" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-muted transition hover:bg-paper hover:text-ink">
                                    <Icon d={ICONS.tasks} /> Dashboard
                                </Link>
                                <Link role="menuitem" to="/analytics" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-muted transition hover:bg-paper hover:text-ink">
                                    <Icon d={ICONS.chart} /> Analytics
                                </Link>
                                <button role="menuitem" type="button" onClick={handleLogout}
                                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-muted transition hover:bg-expense-soft hover:text-expense">
                                    <Icon d={ICONS.logout} /> Log out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <Link to="/login" className="hidden rounded-xl px-3.5 py-2.5 font-medium whitespace-nowrap text-ink transition hover:bg-paper md:inline-block">
                            Log in
                        </Link>
                        <Link to="/signup" className="hidden rounded-xl bg-ink px-[18px] py-2.5 font-medium whitespace-nowrap text-paper transition hover:bg-accent hover:text-white md:inline-block">
                            Get Started
                        </Link>
                    </>
                )}

                <button type="button" onClick={() => setMenuOpen(open => !open)}
                    className="menu-btn flex size-[42px] flex-col items-center justify-center gap-[5px] rounded-xl border border-line md:hidden"
                    aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="navLinks">
                    <span className="block h-0.5 w-[18px] rounded bg-ink" />
                    <span className="block h-0.5 w-[18px] rounded bg-ink" />
                    <span className="block h-0.5 w-[18px] rounded bg-ink" />
                </button>
            </div>

        </nav>
    );
}
