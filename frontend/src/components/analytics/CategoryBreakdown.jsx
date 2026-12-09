import { useState } from "react";
import ChartCard, { ChartEmpty } from "./ChartCard";
import { formatMoney } from "../../utils/money";
import { spendingByCategory } from "../../utils/analytics";

const thisMonth = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

// Ranked bars (one colour): which categories take most of the money.
// Plain HTML bars keep the labels and amounts right next to each bar.
export default function CategoryBreakdown({ entries }) {
    const [period, setPeriod] = useState("month");
    const rows = spendingByCategory(entries, period === "month" ? { month: thisMonth() } : {});
    const top = rows[0];
    const max = top?.amount || 1;

    return (
        <ChartCard title="Where your money goes"
            takeaway={top ? `${top.category} is your biggest expense${period === "month" ? " this month" : ""} (${Math.round(top.share * 100)}%).` : "Spending by category."}
            action={
                <div className="flex gap-1" role="group" aria-label="Time period">
                    {[["month", "This month"], ["all", "All time"]].map(([id, label]) => (
                        <button key={id} type="button" aria-pressed={period === id} onClick={() => setPeriod(id)}
                            className={"pill px-3 py-1 text-xs" + (period === id ? " active" : "")}>{label}</button>
                    ))}
                </div>
            }>
            {rows.length === 0 ? (
                <ChartEmpty>No expenses {period === "month" ? "this month" : "yet"}. Add one on the dashboard to see the breakdown.</ChartEmpty>
            ) : (
                <ul className="flex flex-col gap-3.5">
                    {rows.map(row => (
                        <li key={row.category} title={`${row.category}: ${formatMoney(row.amount)} (${Math.round(row.share * 100)}%)`}>
                            <div className="flex items-baseline justify-between gap-3 text-sm">
                                <span className="font-medium">{row.category}</span>
                                <span className="text-muted tabular-nums">
                                    <strong className="font-semibold text-ink">{formatMoney(row.amount)}</strong> · {Math.round(row.share * 100)}%
                                </span>
                            </div>
                            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-paper">
                                <div className="h-full rounded-full bg-[var(--chart-expense)] transition-[width] duration-700"
                                    style={{ width: `${Math.max(2, (row.amount / max) * 100)}%` }} />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </ChartCard>
    );
}
