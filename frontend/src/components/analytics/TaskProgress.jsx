import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import ChartCard, { ChartEmpty, LegendItem } from "./ChartCard";

// Donut of done vs pending tasks, the streak, and a 14-day strip
export default function TaskProgress({ stats, recent }) {
    const { done, pending, total, streak } = stats;
    const percent = total ? Math.round((done / total) * 100) : 0;
    const data = [
        { name: "Done", value: done, color: "var(--chart-income)" },
        { name: "Pending", value: pending, color: "var(--line)" }
    ];
    const maxRecent = Math.max(1, ...recent.map(day => day.count));

    return (
        <ChartCard title="Tasks"
            takeaway={total ? `${done} of ${total} tasks done.` : "Your task progress."}
            legend={total > 0 && <><LegendItem color="var(--chart-income)">Done ({done})</LegendItem><LegendItem color="var(--line)">Pending ({pending})</LegendItem></>}>
            {total === 0 ? (
                <ChartEmpty>No tasks yet. Add a few on the dashboard.</ChartEmpty>
            ) : (
                <div className="flex flex-col gap-5">
                    <div className="relative mx-auto size-44" role="img" aria-label={`${percent}% of tasks done`}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={data} dataKey="value" innerRadius="72%" outerRadius="100%" startAngle={90} endAngle={-270}
                                    paddingAngle={done && pending ? 3 : 0} cornerRadius={4} stroke="none" isAnimationActive={false}>
                                    {data.map(slice => <Cell key={slice.name} fill={slice.color} />)}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 grid place-items-center text-center">
                            <div>
                                <p className="font-display text-4xl font-medium tabular-nums">{percent}%</p>
                                <p className="text-xs text-muted">complete</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-paper px-4 py-3">
                        <span className="text-sm text-muted">Streak</span>
                        <span className="font-display text-xl font-medium">
                            {streak} {streak === 1 ? "day" : "days"} {streak >= 3 && <span aria-hidden="true">🔥</span>}
                        </span>
                    </div>

                    <div>
                        <p className="mb-2 text-sm text-muted">Ticked off, last 14 days</p>
                        <div className="flex h-12 items-end gap-1">
                            {recent.map(day => (
                                <span key={day.day} title={`${day.day}: ${day.count} done`}
                                    className={"flex-1 rounded-t-[3px] " + (day.count ? "bg-[var(--chart-income)]" : "bg-line")}
                                    style={{ height: day.count ? `${Math.max(18, (day.count / maxRecent) * 100)}%` : "8%" }} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </ChartCard>
    );
}
