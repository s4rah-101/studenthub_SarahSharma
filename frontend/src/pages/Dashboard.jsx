import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import StatsOverview from "../components/dashboard/StatsOverview";
import TaskManager from "../components/dashboard/TaskManager";
import StickyNotes from "../components/dashboard/StickyNotes";
import ExpenseTracker from "../components/dashboard/ExpenseTracker";
import PomodoroTimer from "../components/dashboard/PomodoroTimer";
import HabitTracker from "../components/dashboard/HabitTracker";
import QuickLinks from "../components/dashboard/QuickLinks";
import ImportBanner from "../components/dashboard/ImportBanner";
import Icon, { ICONS } from "../components/Icon";
import { useAuth } from "../context/AuthContext";
import { useApiList } from "../hooks/useApiList";
import { usePageAnimations } from "../hooks/usePageAnimations";
import { getTasks } from "../api/tasks";
import { getNotes } from "../api/notes";
import { getEntries } from "../api/entries";
import { summarize } from "../utils/money";

const JUMP_LINKS = [
    { href: "#tasks", label: "Tasks" },
    { href: "#notes", label: "Notes" },
    { href: "#expenses", label: "Money" },
    { href: "#pomodoro", label: "Timer" },
    { href: "#habits", label: "Habits" },
    { href: "#links", label: "Links" }
];

export default function Dashboard() {
    const pageRef = useRef(null);
    usePageAnimations(pageRef);
    const { user, isNewUser } = useAuth();

    // Data from the backend (MongoDB). It lives here, not inside the panels,
    // because the stat cards need it too; each panel gets its list as a prop.
    const tasks = useApiList(getTasks);
    const notes = useApiList(getNotes);
    const entries = useApiList(getEntries);

    // The Pomodoro timer reports today's session count for the stat card
    const [focusSessions, setFocusSessions] = useState(0);

    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const date = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
    const firstName = user.name.split(" ")[0];
    const isNew = isNewUser;

    return (
        <main ref={pageRef} className="pt-32 pb-20 md:pt-36 md:pb-28">
            <div className="mx-auto w-[90%] max-w-6xl">

                <header className="flex flex-col items-center text-center" data-stagger>
                    <span className="eyebrow">{date}</span>
                    <h1 className="section-title">
                        {isNew ? "Welcome" : greeting}, {firstName}
                    </h1>
                    <p className="mt-3 max-w-xl text-[1.05rem] text-muted">
                        {isNew
                            ? "Your account is ready. Add a task, a note or your first expense to get started."
                            : "Everything for today in one place. Tasks, notes and money are saved to your account."}
                    </p>

                    <nav className="mt-6 flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label="Jump to a dashboard tool">
                        {JUMP_LINKS.map(link => (
                            <a key={link.href} className="pill max-sm:px-3" href={link.href}>{link.label}</a>
                        ))}
                        <Link to="/analytics" className="pill inline-flex items-center gap-1.5 border-ink text-ink max-sm:px-3">
                            <Icon d={ICONS.chart} className="size-3.5" /> Analytics
                        </Link>
                    </nav>
                </header>

                <ImportBanner onImported={() => { tasks.reload(); notes.reload(); }} />

                <StatsOverview
                    tasks={tasks.status === "ready" ? tasks.items : null}
                    noteCount={notes.status === "ready" ? notes.items.length : null}
                    focusSessions={focusSessions}
                    balance={entries.status === "ready" ? summarize(entries.items).balance : null} />

                <div className="mt-7 grid gap-6 lg:grid-cols-2" data-stagger>
                    <TaskManager list={tasks} />
                    <StickyNotes list={notes} />
                </div>

                <div className="mt-6" data-reveal>
                    <ExpenseTracker list={entries} />
                </div>

                {/* Focus tools: saved in this browser, per account */}
                <div className="mt-6 grid gap-6 lg:grid-cols-3" data-stagger>
                    <PomodoroTimer onSessionsChange={setFocusSessions} />
                    <HabitTracker />
                    <QuickLinks />
                </div>

            </div>
        </main>
    );
}
