import { useEffect, useState } from "react";
import Icon, { ICONS } from "../Icon";
import PanelTitle from "./PanelTitle";
import { useToast } from "../Toaster";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { todayKey, userKey } from "../../utils/storage";
import { recordHabits } from "../../utils/history";
import { useAuth } from "../../context/AuthContext";

const HABIT_KEY = "studenthub_habits";
export const HABITS = [
    { id: "read", name: "Read for 20 minutes", icon: "M4 5.5A1.5 1.5 0 0 1 5.5 4H19v14H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3" },
    { id: "exercise", name: "Exercise", icon: "M3 12h4l3-8 4 16 3-8h4" },
    { id: "water", name: "Drink 8 glasses of water", icon: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" },
    { id: "revise", name: "Revise today's lectures", icon: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" },
    { id: "sleep", name: "Sleep before midnight", icon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" }
];

function cleanHabits(saved) {
    if (!saved || typeof saved.date !== "string" || !Array.isArray(saved.done)) return undefined;
    return { date: saved.date, done: saved.done.filter(id => HABITS.some(habit => habit.id === id)) };
}

// A fixed list of daily habits. Click one to tick it off.
// Saved: today's date + the ticked habits. Ticks clear at midnight.
export default function HabitTracker() {
    const showToast = useToast();
    const { user } = useAuth();
    const [habits, setHabits] = useLocalStorage(userKey(HABIT_KEY, user?._id), { date: todayKey(), done: [] }, cleanHabits);
    const [today, setToday] = useState(todayKey);

    // Notice when the date changes while the page stays open
    useEffect(() => {
        const check = () => setToday(todayKey());
        const timer = setInterval(check, 60 * 1000);
        document.addEventListener("visibilitychange", check);
        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", check);
        };
    }, []);

    // New day: clear yesterday's ticks
    useEffect(() => {
        if (habits.date !== today) setHabits({ date: today, done: [] });
    }, [today, habits.date, setHabits]);

    const done = habits.date === today ? habits.done : [];
    const percent = Math.round((done.length / HABITS.length) * 100);

    function toggleHabit(id) {
        const isDone = done.includes(id);
        const next = isDone ? done.filter(doneId => doneId !== id) : [...done, id];
        setHabits({ date: today, done: next });
        recordHabits(user?._id, today, next); // for the heatmap on the Analytics page
        if (!isDone && next.length === HABITS.length) showToast("All habits done today. Nice work!");
    }

    function resetHabits() {
        setHabits({ date: today, done: [] });
        recordHabits(user?._id, today, []);
        showToast("Habits reset for today");
    }

    return (
        <div className="panel" id="habits">

            <div className="mb-5 flex items-center justify-between gap-3">
                <PanelTitle icon={ICONS.flame} color="bg-sage" className="mb-0">Habit Tracker</PanelTitle>
                <button type="button" onClick={resetHabits}
                    className="text-sm text-muted underline-offset-4 transition hover:text-accent hover:underline">
                    Reset
                </button>
            </div>

            <div className="flex items-baseline justify-between text-sm">
                <span className="text-muted">Today</span>
                <span className="font-medium tabular-nums">{done.length} of {HABITS.length} done</span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-paper" role="progressbar" aria-label="Habits done today"
                aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                <div className="h-full rounded-full bg-[#7FA670] transition-[width] duration-500" style={{ width: percent + "%" }} />
            </div>

            <ul className="mt-5 flex flex-col gap-2">
                {HABITS.map(habit => (
                    <li key={habit.id}>
                        <button type="button" aria-pressed={done.includes(habit.id)} onClick={() => toggleHabit(habit.id)}
                            className="group flex w-full items-center gap-3 rounded-xl border border-line px-3.5 py-3 text-left transition hover:border-muted aria-pressed:border-transparent aria-pressed:bg-sage aria-pressed:text-coal">
                            <span className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-line text-transparent transition group-active:scale-90 group-aria-pressed:border-coal group-aria-pressed:bg-coal group-aria-pressed:text-sage">
                                <Icon d={ICONS.check} className="size-3.5 stroke-[2.6]" />
                            </span>
                            <span className="flex-1 font-medium">{habit.name}</span>
                            <Icon d={habit.icon} className="size-[18px] opacity-50" />
                        </button>
                    </li>
                ))}
            </ul>

            <p className="mt-auto pt-5 text-xs text-muted">Ticks reset automatically at midnight.</p>

        </div>
    );
}
