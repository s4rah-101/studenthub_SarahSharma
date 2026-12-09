// Tooltip shown when hovering a chart (used as Recharts' `content`).
// Text uses the normal text colours; a small swatch carries the series colour.
export default function ChartTooltip({ active, payload, label, title, format = v => v }) {
    if (!active || !payload?.length) return null;
    const heading = title ? title(payload[0].payload) : label;

    return (
        <div className="rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm shadow-soft-lg">
            <p className="mb-1 font-semibold text-ink">{heading}</p>
            {payload.map(item => (
                <p key={item.dataKey} className="flex items-center gap-2 text-muted">
                    <span className="size-2.5 rounded-[3px]" style={{ background: item.color || item.fill }} aria-hidden="true" />
                    {item.name}
                    <span className="ml-auto pl-4 font-semibold text-ink tabular-nums">{format(item.value)}</span>
                </p>
            ))}
        </div>
    );
}
