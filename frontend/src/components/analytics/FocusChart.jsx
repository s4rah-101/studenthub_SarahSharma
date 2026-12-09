import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartCard, { ChartEmpty } from "./ChartCard";
import ChartTooltip from "./ChartTooltip";
import { axisProps, gridProps } from "./axis";

// Pomodoro sessions per day for the last 7 days
export default function FocusChart({ rows }) {
    const sessions = rows.reduce((sum, row) => sum + row.sessions, 0);
    const hours = (sessions * 25) / 60;

    return (
        <ChartCard title="Focus time"
            takeaway={sessions ? `${sessions} sessions this week, about ${hours.toFixed(1)} hours of focus.` : "Pomodoro sessions over the last 7 days."}>
            {sessions === 0 ? (
                <ChartEmpty>Finish a 25 minute Pomodoro session on the dashboard to start this chart.</ChartEmpty>
            ) : (
                <div className="h-52" role="img" aria-label={`Bar chart of focus sessions per day. ${sessions} sessions this week.`}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                            <CartesianGrid {...gridProps} />
                            <XAxis dataKey="label" {...axisProps} />
                            <YAxis {...axisProps} width={28} allowDecimals={false} />
                            <Tooltip cursor={{ fill: "var(--chart-grid)", opacity: 0.6 }}
                                content={<ChartTooltip title={row => row.longLabel} />} />
                            <Bar dataKey="sessions" name="Sessions" fill="var(--chart-focus)" radius={[4, 4, 0, 0]} maxBarSize={32} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </ChartCard>
    );
}
