import { useRef, useState } from "react";
import StatsOverview from "../components/dashboard/StatsOverview";
import TaskManager from "../components/dashboard/TaskManager";
import StickyNotes from "../components/dashboard/StickyNotes";
import PomodoroTimer from "../components/dashboard/PomodoroTimer";
import HabitTracker from "../components/dashboard/HabitTracker";
import QuickLinks from "../components/dashboard/QuickLinks";
import ExpenseTracker from "../components/dashboard/ExpenseTracker";
import { asList, useLocalStorage } from "../hooks/useLocalStorage";
import { usePageAnimations } from "../hooks/usePageAnimations";

// Keep only saved items that have the fields we need
const cleanTasks = value => asList(value)?.filter(t => t && t.id && typeof t.text === "string");
const cleanNotes = value => asList(value)?.filter(n => n && n.id && typeof n.title === "string" && typeof n.body === "string");

const JUMP_LINKS = [
    { href: "#tasks", label: "Tasks" },
    { href: "#notes", label: "Notes" },
    { href: "#expenses", label: "Expenses" },
    { href: "#pomodoro", label: "Timer" },
    { href: "#habits", label: "Habits" },
    { href: "#links", label: "Links" }
];

export default function Dashboard() {
    const pageRef = useRef(null);
    usePageAnimations(pageRef);

    // Tasks and notes live here (not inside their panels) because the
    // stat cards need them too. They are passed down as props.
    const [tasks, setTasks] = useLocalStorage("studenthub_tasks", [], cleanTasks);
    const [notes, setNotes] = useLocalStorage("studenthub_notes", [], cleanNotes);

    // The Pomodoro timer reports today's session count for the stat card
    const [focusSessions, setFocusSessions] = useState(0);

    // The Expense Tracker reports its total (from MongoDB) for the stat card
    const [spent, setSpent] = useState(null);

    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "good morning" : hour < 17 ? "good afternoon" : "good evening";
    const date = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

    return (
        <main ref={pageRef} className="pt-32 pb-20 md:pt-36 md:pb-28">
            <div className="mx-auto w-[90%] max-w-6xl">

                <header className="text-center">
                    <span className="eyebrow">your dashboard</span>
                    <h1 className="section-title">Student Dashboard</h1>
                    <p className="mt-3 text-[1.05rem] text-muted">
                        Manage everything from one place. Expenses are saved in the database; everything else stays in this browser.
                    </p>
                    <p className="mt-3 font-display text-[1.1rem] text-muted italic">
                        {date} &middot;{" "}
                        <strong className="font-hand text-[1.45rem] leading-none font-semibold text-accent not-italic">{greeting}</strong>
                    </p>

                    <nav className="mt-6 flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label="Jump to a dashboard tool">
                        {JUMP_LINKS.map(link => (
                            <a key={link.href} className="pill max-sm:px-3" href={link.href}>{link.label}</a>
                        ))}
                    </nav>
                </header>

                <StatsOverview tasks={tasks} noteCount={notes.length} focusSessions={focusSessions} spent={spent} />

                <div className="mt-7 grid gap-6 lg:grid-cols-2">
                    <TaskManager tasks={tasks} setTasks={setTasks} />
                    <StickyNotes notes={notes} setNotes={setNotes} />
                </div>

                {/* Expense Tracker: data comes from the Express + MongoDB backend */}
                <div className="mt-6">
                    <ExpenseTracker onTotalChange={setSpent} />
                </div>

                {/* Focus tools: each keeps and saves its own state */}
                <div className="mt-6 grid gap-6 lg:grid-cols-3">
                    <PomodoroTimer onSessionsChange={setFocusSessions} />
                    <HabitTracker />
                    <QuickLinks />
                </div>

            </div>
        </main>
    );
}
