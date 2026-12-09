import ChartCard, { ChartEmpty } from "./ChartCard";
import { HABITS } from "../dashboard/HabitTracker";

const STEPS = ["var(--heat-0)", "var(--heat-1)", "var(--heat-2)", "var(--heat-3)", "var(--heat-4)"];
const DAY_NAMES = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

// How many habits -> colour step (one hue, light to dark)
const step = count => (count === 0 ? 0 : Math.min(4, Math.ceil((count / HABITS.length) * 4)));

// GitHub-style grid: one column per week, one square per day
export default function HabitHeatmap({ columns, streak }) {
    const days = columns.flat().filter(day => !day.future);
    const activeDays = days.filter(day => day.count > 0).length;
    const perfectDays = days.filter(day => day.count === HABITS.length).length;

    return (
        <ChartCard title="Habit heatmap" className="lg:col-span-2"
            takeaway={activeDays
                ? `Habits ticked on ${activeDays} of the last ${days.length} days, all five on ${perfectDays}. Current streak: ${streak} ${streak === 1 ? "day" : "days"}.`
                : "Each square is a day. Darker means more habits done."}>
            {activeDays === 0 ? (
                <ChartEmpty>Tick off a habit on the dashboard and it will show up here.</ChartEmpty>
            ) : (
                <div className="overflow-x-auto pb-1">
                    <div className="inline-flex gap-2">
                        <div className="grid grid-rows-7 gap-1 pr-1 text-[11px] text-muted" aria-hidden="true">
                            {DAY_NAMES.map((name, i) => <span key={i} className="flex h-4 items-center sm:h-5">{name}</span>)}
                        </div>
                        <div className="flex gap-1" role="grid" aria-label="Habits completed per day">
                            {columns.map((column, w) => (
                                <div key={w} className="grid grid-rows-7 gap-1" role="row">
                                    {column.map(day => (
                                        <span key={day.day} role="gridcell"
                                            title={day.future ? "" : `${day.label}: ${day.count} of ${HABITS.length} habits`}
                                            aria-label={day.future ? undefined : `${day.label}: ${day.count} of ${HABITS.length} habits`}
                                            className={"size-4 rounded-[4px] transition hover:ring-2 hover:ring-ink/40 sm:size-5 " + (day.future ? "opacity-0" : "")}
                                            style={{ background: STEPS[step(day.count)] }} />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                        Less
                        {STEPS.map(color => <span key={color} className="size-3.5 rounded-[3px]" style={{ background: color }} aria-hidden="true" />)}
                        More
                    </div>
                </div>
            )}
        </ChartCard>
    );
}
