import { formatMoneyShort } from "../../utils/money";

// Stat cards and the progress bar. Everything is calculated from props,
// so it updates by itself whenever tasks, notes or entries change.
// A value of null means "still loading" and shows a placeholder.
export default function StatsOverview({ tasks, noteCount, focusSessions, balance }) {
    const done = tasks ? tasks.filter(task => task.completed).length : 0;
    const total = tasks ? tasks.length : 0;
    const percent = total ? Math.round((done / total) * 100) : 0;

    const stats = [
        { label: "Tasks done", value: tasks ? `${done}/${total}` : null, border: "border-t-sage" },
        { label: "Notes", value: noteCount, border: "border-t-sky" },
        { label: "Focus sessions today", value: focusSessions, border: "border-t-lilac" },
        {
            label: "Net balance",
            value: balance === null ? null : (balance < 0 ? "−" : "") + formatMoneyShort(Math.abs(balance)),
            border: balance !== null && balance < 0 ? "border-t-expense" : "border-t-income"
        }
    ];

    return (
        <>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4" data-stagger>
                {stats.map(stat => (
                    <div key={stat.label} className={"min-w-0 rounded-[14px] border border-t-4 border-line bg-surface px-5 py-5 sm:px-6 " + stat.border}>
                        {stat.value === null ? (
                            <div className="skeleton my-2 h-9 w-20" />
                        ) : (
                            // key={value} replays the small pop-in each time the number changes
                            <p key={stat.value} className="truncate font-display text-[clamp(1.8rem,4vw,2.5rem)] leading-tight font-medium tabular-nums transition duration-300 starting:-translate-y-1.5 starting:opacity-40">
                                {stat.value}
                            </p>
                        )}
                        <p className="text-muted">{stat.label}</p>
                    </div>
                ))}
            </div>

            <div className="mt-5 rounded-[14px] border border-line bg-surface px-6 py-5" data-reveal>
                <div className="flex items-center justify-between text-[15px]">
                    <span className="font-medium">Task progress</span>
                    <span className="text-muted tabular-nums">{percent}%</span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-paper" role="progressbar" aria-label="Tasks completed"
                    aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                    <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: percent + "%" }} />
                </div>
            </div>
        </>
    );
}
