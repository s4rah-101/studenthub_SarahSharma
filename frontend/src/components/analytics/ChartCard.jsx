import { useState } from "react";

/**
 * A card around one chart: title, a one-line takeaway, an optional
 * legend, and an optional "Show table" view with the same numbers
 * (for screen readers and anyone who prefers exact values).
 */
export default function ChartCard({ title, takeaway, legend, table, action, className = "", children }) {
    const [showTable, setShowTable] = useState(false);

    return (
        <section className={"card flex min-w-0 flex-col " + className}>
            <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                    <h2 className="font-display text-[1.45rem] leading-tight font-semibold">{title}</h2>
                    {takeaway && <p className="mt-1 text-[.95rem] text-muted">{takeaway}</p>}
                </div>
                {action}
            </header>

            {legend && <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">{legend}</div>}

            <div className="mt-4 flex-1">{showTable && table ? table : children}</div>

            {table && (
                <button type="button" onClick={() => setShowTable(v => !v)}
                    className="mt-3 self-start text-sm text-muted underline-offset-4 transition hover:text-ink hover:underline">
                    {showTable ? "Show chart" : "Show as table"}
                </button>
            )}
        </section>
    );
}

// Small coloured key: <LegendItem color="var(--chart-income)">Income</LegendItem>
export function LegendItem({ color, children }) {
    return (
        <span className="inline-flex items-center gap-2">
            <span className="size-2.5 rounded-[3px]" style={{ background: color }} aria-hidden="true" />
            {children}
        </span>
    );
}

// Simple accessible table for "Show as table"
export function DataTable({ columns, rows }) {
    return (
        <div className="max-h-72 overflow-auto rounded-xl border border-line">
            <table className="w-full text-sm">
                <thead className="sticky top-0 bg-paper text-left text-muted">
                    <tr>{columns.map(col => <th key={col.key} className={"px-3 py-2 font-medium " + (col.numeric ? "text-right" : "")}>{col.label}</th>)}</tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr key={i} className="border-t border-line">
                            {columns.map(col => (
                                <td key={col.key} className={"px-3 py-2 " + (col.numeric ? "text-right tabular-nums" : "")}>
                                    {col.format ? col.format(row[col.key], row) : row[col.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// Friendly placeholder when there's nothing to draw yet
export function ChartEmpty({ children }) {
    return (
        <div className="grid h-full min-h-48 place-items-center rounded-xl border border-dashed border-line p-6 text-center text-muted">
            <p className="max-w-xs">{children}</p>
        </div>
    );
}
