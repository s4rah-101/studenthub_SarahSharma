import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartCard, { ChartEmpty, DataTable } from "./ChartCard";
import ChartTooltip from "./ChartTooltip";
import { axisProps, gridProps, shortMoney } from "./axis";
import { formatMoney } from "../../utils/money";

// Line (area) of spending per day for the last 30 days
export default function DailySpendingChart({ rows }) {
    const total = rows.reduce((sum, row) => sum + row.amount, 0);
    const activeDays = rows.filter(row => row.amount > 0).length;
    const peak = rows.reduce((best, row) => (row.amount > best.amount ? row : best), rows[0]);

    return (
        <ChartCard title="Daily spending" className="lg:col-span-2"
            takeaway={total ? `${formatMoney(total)} in the last 30 days. Biggest day: ${peak.label} (${formatMoney(peak.amount)}).` : "Spending per day for the last 30 days."}
            table={total > 0 && (
                <DataTable rows={rows.filter(row => row.amount > 0).reverse()} columns={[
                    { key: "label", label: "Day" },
                    { key: "amount", label: "Spent", numeric: true, format: formatMoney }
                ]} />
            )}>
            {total === 0 ? (
                <ChartEmpty>No spending in the last 30 days.</ChartEmpty>
            ) : (
                <div className="h-72" role="img" aria-label={`Area chart of daily spending over 30 days, with spending on ${activeDays} days.`}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="var(--chart-expense)" stopOpacity={0.28} />
                                    <stop offset="100%" stopColor="var(--chart-expense)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid {...gridProps} />
                            <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" minTickGap={28} />
                            <YAxis {...axisProps} width={56} tickFormatter={shortMoney} />
                            <Tooltip cursor={{ stroke: "var(--muted)", strokeWidth: 1, strokeDasharray: "3 3" }}
                                content={<ChartTooltip format={formatMoney} />} />
                            <Area type="monotone" dataKey="amount" name="Spent" stroke="var(--chart-expense)" strokeWidth={2}
                                fill="url(#spendFill)" activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--surface)" }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            )}
        </ChartCard>
    );
}
