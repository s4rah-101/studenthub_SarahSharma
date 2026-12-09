// Four stat cards and the progress bar. Everything here is calculated
// from props, so it updates by itself whenever tasks or notes change.
export default function StatsOverview({ tasks, noteCount, focusSessions }) {
    const done = tasks.filter(task => task.completed).length;
    const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

    const stats = [
        { label: "Total Tasks", value: tasks.length, border: "border-t-sage" },
        { label: "Completed", value: done, border: "border-t-butter" },
        { label: "Notes", value: noteCount, border: "border-t-sky" },
        { label: "Focus Sessions", value: focusSessions, border: "border-t-lilac" }
    ];

    return (
        <>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4" data-stagger>
                {stats.map(stat => (
                    <div key={stat.label} className={"rounded-[14px] border border-t-4 border-line bg-surface px-6 py-5 " + stat.border}>
                        {/* key={value} replays the small pop-in each time the number changes */}
                        <p key={stat.value} className="font-display text-[2.6rem] leading-tight font-medium tabular-nums transition duration-300 starting:-translate-y-1.5 starting:opacity-40">
                            {stat.value}
                        </p>
                        <p className="text-muted">{stat.label}</p>
                    </div>
                ))}
            </div>

            <div className="mt-5 rounded-[14px] border border-line bg-surface px-6 py-5" data-reveal>
                <div className="mb-2.5 flex justify-between font-medium">
                    <span>Today's progress</span>
                    <span className="text-muted tabular-nums">{percent}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-paper" role="progressbar" aria-label="Tasks completed"
                    aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                    <div className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out" style={{ width: percent + "%" }} />
                </div>
            </div>
        </>
    );
}
