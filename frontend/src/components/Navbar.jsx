import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Icon, { ICONS } from "./Icon";

const LINKS = [
    { to: "/", label: "Home" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/about", label: "About" }
];

// Site-wide navigation. NavLink switches pages without reloading
// and adds the "active" class to the link of the current page.
export default function Navbar({ theme, onToggleTheme }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [hidden, setHidden] = useState(false);
    const location = useLocation();

    // Close the mobile menu after moving to another page
    useEffect(() => {
        setMenuOpen(false);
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

    const isDark = theme === "dark";

    return (
        <nav className={
            "navbar fixed inset-x-0 top-2.5 z-50 mx-auto flex w-[94%] max-w-6xl flex-wrap items-center justify-between rounded-2xl border border-line bg-surface/90 py-2 pr-2 pl-3.5 backdrop-blur-md transition-[translate,box-shadow] duration-500 md:top-3.5 md:w-[92%] md:flex-nowrap md:gap-5 md:py-2.5 md:pr-2.5 md:pl-5" +
            (scrolled ? " shadow-soft" : "") +
            (hidden && !menuOpen ? " -translate-y-[170%]" : "") +
            (menuOpen ? " menu-open" : "")}
            aria-label="Main navigation">

            <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold whitespace-nowrap text-ink md:text-[1.35rem]">
                <span className="size-3 rounded-full bg-accent shadow-[5px_-5px_0_-1px_var(--color-butter)]" aria-hidden="true" />
                StudentHub
            </Link>

            <ul id="navLinks" className={"order-3 w-full flex-col gap-0.5 pt-2.5 md:order-none md:flex md:w-auto md:flex-row md:pt-0 " + (menuOpen ? "flex" : "hidden")}>
                {LINKS.map(link => (
                    <li key={link.to}>
                        <NavLink to={link.to} end className="nav-link">{link.label}</NavLink>
                    </li>
                ))}
            </ul>

            <div className="flex items-center gap-2">
                <button type="button" onClick={onToggleTheme}
                    className="grid size-[42px] place-items-center rounded-xl border border-line text-ink transition hover:bg-paper"
                    aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}>
                    <Icon d={isDark ? ICONS.sun : ICONS.moon} className="size-[19px]" />
                </button>

                <Link to="/dashboard" className="hidden rounded-xl bg-ink px-[18px] py-2.5 font-medium whitespace-nowrap text-paper transition hover:bg-accent hover:text-white md:inline-block">
                    Get Started
                </Link>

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
