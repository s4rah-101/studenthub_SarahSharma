// Shared, quiet axis / grid styling so every chart looks the same
export const axisProps = {
    tickLine: false,
    axisLine: false,
    tick: { fill: "var(--muted)", fontSize: 12 },
    tickMargin: 8
};

export const gridProps = {
    vertical: false,
    stroke: "var(--chart-grid)",
    strokeDasharray: "0"
};

const compact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1 });
export const shortMoney = value => compact.format(value);
