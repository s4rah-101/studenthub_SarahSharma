import { useRef } from "react";
import { Link } from "react-router-dom";
import Icon, { ICONS } from "../components/Icon";
import { usePageAnimations } from "../hooks/usePageAnimations";
import { useAuth } from "../context/AuthContext";

const PERKS = ["free to use", "a private account for your data", "works on phone and laptop"];

const BUILT_WITH = [
    { name: "React + Vite", text: "Reusable components, hooks and a context for the signed-in user", color: "bg-sky" },
    { name: "React Router", text: "Public pages plus protected Dashboard and Analytics routes", color: "bg-butter" },
    { name: "Tailwind CSS", text: "Utility classes and theme colours for light and dark mode", color: "bg-sage" },
    { name: "Express + MongoDB", text: "A REST API in MVC style that stores tasks, notes and money", color: "bg-lilac" },
    { name: "JWT + bcrypt", text: "Hashed passwords and signed tokens that guard every API route", color: "bg-sky" },
    { name: "Recharts", text: "The charts on the Analytics page, loaded only when you open it", color: "bg-butter" }
];

// What's in StudentHub today, and what's planned next
const ROADMAP = [
    { title: "Accounts with secure login (JWT)", status: "done" },
    { title: "Tasks, notes and money saved to the cloud", status: "done" },
    { title: "Analytics with charts and a habit heatmap", status: "done" },
    { title: "Dark mode and a layout that works on phones", status: "done" },
    { title: "Monthly budgets with a heads-up when you overspend", status: "next" },
    { title: "Deadline reminders for tasks", status: "next" },
    { title: "Install on your phone like an app", status: "next" }
];

const STATUS_STYLE = {
    done: { label: "shipped", dot: "bg-[var(--chart-income)]", text: "text-ink" },
    next: { label: "planned", dot: "bg-line ring-1 ring-muted/40", text: "text-muted" }
};

export default function About() {
    const pageRef = useRef(null);
    usePageAnimations(pageRef);
    const { user } = useAuth();

    return (
        <main ref={pageRef} className="px-[6%] pt-36 pb-24 md:pt-40">

            {/* ---------- About the project ---------- */}
            <header className="mx-auto max-w-[720px] text-center" data-stagger>
                <span className="eyebrow">about</span>
                <h1 className="section-title">About StudentHub</h1>
                <p className="mt-[22px] text-[1.1rem] leading-[1.85] text-muted">
                    StudentHub keeps a student's tasks, notes, money, focus time and habits in one
                    place, with charts that show how the semester is really going. I built it to run
                    my own semester, and it's free for anyone to use.
                </p>
                <ul className="mt-[30px] flex flex-wrap justify-center gap-x-7 gap-y-2.5">
                    {PERKS.map(perk => (
                        <li key={perk} className="perk flex items-center gap-2">{perk}</li>
                    ))}
                </ul>
            </header>

            <div className="mx-auto mt-20 grid max-w-6xl gap-6 lg:grid-cols-[1fr_1.4fr]">

                {/* ---------- Profile card ---------- */}
                <section className="panel tape relative items-center text-center lg:-rotate-1" data-reveal data-tilt aria-labelledby="profile-heading">
                    <span className="mt-4 grid size-24 place-items-center rounded-full bg-butter font-display text-3xl font-semibold text-coal shadow-[6px_-6px_0_-2px_var(--color-accent)]" aria-hidden="true">
                        SS
                    </span>
                    <h2 id="profile-heading" className="mt-6 text-[1.7rem] font-semibold">Sarah Sharma</h2>
                    <p className="text-muted">B.Tech Student</p>
                    <p className="mt-4 max-w-xs font-hand text-[1.45rem] leading-tight text-accent">
                        a personal project, built to keep my own semester on track
                    </p>
                    <a href="https://github.com/s4rah-101" className="btn-secondary mt-7 gap-2.5">
                        <Icon d={ICONS.github} className="size-5" /> github.com/s4rah-101
                    </a>
                </section>

                {/* ---------- Roadmap ---------- */}
                <section className="panel" data-reveal aria-labelledby="roadmap-heading">
                    <h2 id="roadmap-heading" className="panel-title">Roadmap</h2>
                    <ol className="flex flex-col" data-stagger>
                        {ROADMAP.map(step => {
                            const style = STATUS_STYLE[step.status];
                            return (
                                <li key={step.title} className="flex items-center gap-4 border-b border-dashed border-line py-3.5 last:border-b-0">
                                    <span className={"flex-1 " + style.text}>{step.title}</span>
                                    <span className="flex shrink-0 items-center gap-2 text-sm text-muted">
                                        <span className={"size-2 rounded-full " + style.dot} /> {style.label}
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                </section>

            </div>

            {/* ---------- Built with ---------- */}
            <section className="mx-auto mt-20 max-w-6xl text-center" aria-labelledby="built-heading">
                <span className="eyebrow" data-reveal>under the hood</span>
                <h2 id="built-heading" className="section-title" data-reveal>How it's built</h2>

                <div className="mt-12 grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-3" data-stagger>
                    {BUILT_WITH.map(item => (
                        <div key={item.name} className="rounded-[14px] border border-line bg-surface p-6">
                            <span className={"mb-4 block h-1.5 w-10 rounded-full " + item.color} />
                            <h3 className="text-[1.25rem] font-semibold">{item.name}</h3>
                            <p className="mt-1.5 text-muted">{item.text}</p>
                        </div>
                    ))}
                </div>

                <Link to={user ? "/dashboard" : "/signup"} className="btn-primary group mt-14">
                    {user ? "Open your dashboard" : "Create a free account"} <span className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
            </section>

        </main>
    );
}
