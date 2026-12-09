import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ChartCard, { ChartEmpty, DataTable, LegendItem } from "./ChartCard";
import ChartTooltip from "./ChartTooltip";
import { axisProps, gridProps, shortMoney } from "./axis";
import { formatMoney } from "../../utils/money";

// Grouped bars: income next to expenses for each month
export default function MoneyByMonthChart({ rows }) {
    const hasData = rows.some(row => row.income || row.expense);
    const totalNet = rows.reduce((sum, row) => sum + row.net, 0);

    const takeaway = !hasData
        ? `Income and spending for the last ${rows.length} months.`
        : totalNet >= 0
            ? `You kept ${formatMoney(totalNet)} over the last ${rows.length} months.`
            : `You spent ${formatMoney(-totalNet)} more than you earned over the last ${rows.length} months.`;

    return (
        <ChartCard title="Income vs expenses" takeaway={takeaway} className="lg:col-span-2"
            legend={<><LegendItem color="var(--chart-income)">Income</LegendItem><LegendItem color="var(--chart-expense)">Expenses</LegendItem></>}
            table={hasData && (
                <DataTable rows={rows} columns={[
                    { key: "longLabel", label: "Month" },
                    { key: "income", label: "Income", numeric: true, format: formatMoney },
                    { key: "expense", label: "Expenses", numeric: true, format: formatMoney },
                    { key: "net", label: "Net", numeric: true, format: v => (v < 0 ? "−" : "") + formatMoney(Math.abs(v)) }
                ]} />
            )}>
            {hasData ? (
                <div className="h-72" role="img" aria-label={"Bar chart of income and expenses per month. " + takeaway}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={rows} barGap={2} barCategoryGap="28%" margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                            <CartesianGrid {...gridProps} />
                            <XAxis dataKey="label" {...axisProps} />
                            <YAxis {...axisProps} width={56} tickFormatter={shortMoney} />
                            <Tooltip cursor={{ fill: "var(--chart-grid)", opacity: 0.6 }}
                                content={<ChartTooltip format={formatMoney} title={row => row.longLabel} />} />
                            <Bar dataKey="income" name="Income" fill="var(--chart-income)" radius={[4, 4, 0, 0]} maxBarSize={30} />
                            <Bar dataKey="expense" name="Expenses" fill="var(--chart-expense)" radius={[4, 4, 0, 0]} maxBarSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <ChartEmpty>Add some income and expenses on the dashboard to see your months side by side.</ChartEmpty>
            )}
        </ChartCard>
    );
}
