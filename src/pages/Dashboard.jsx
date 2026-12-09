import { useRef } from "react";
import StatsOverview from "../components/dashboard/StatsOverview";
import TaskManager from "../components/dashboard/TaskManager";
import StickyNotes from "../components/dashboard/StickyNotes";
import { asList, useLocalStorage } from "../hooks/useLocalStorage";
import { usePageAnimations } from "../hooks/usePageAnimations";

// Keep only saved items that have the fields we need
const cleanTasks = value => asList(value)?.filter(t => t && t.id && typeof t.text === "string");
const cleanNotes = value => asList(value)?.filter(n => n && n.id && typeof n.title === "string" && typeof n.body === "string");

const JUMP_LINKS = [
    { href: "#tasks", label: "Tasks" },
    { href: "#notes", label: "Notes" }
];

export default function Dashboard() {
    const pageRef = useRef(null);
    usePageAnimations(pageRef);

    // Tasks and notes live here (not inside their panels) because the
    // stat cards need them too. They are passed down as props.
    const [tasks, setTasks] = useLocalStorage("studenthub_tasks", [], cleanTasks);
    const [notes, setNotes] = useLocalStorage("studenthub_notes", [], cleanNotes);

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
                        Manage everything from one place. Your data is saved in this browser.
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

                <StatsOverview tasks={tasks} noteCount={notes.length} focusSessions={0} />

                <div className="mt-7 grid gap-6 lg:grid-cols-2">
                    <TaskManager tasks={tasks} setTasks={setTasks} />
                    <StickyNotes notes={notes} setNotes={setNotes} />
                </div>

            </div>
        </main>
    );
}
