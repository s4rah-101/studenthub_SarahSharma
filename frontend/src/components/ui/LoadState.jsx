import Icon, { ICONS } from "../Icon";

// Grey placeholder rows while data is loading
export function SkeletonRows({ rows = 3, className = "h-11" }) {
    return (
        <div className="mt-4 flex flex-col gap-3" aria-busy="true" aria-label="Loading">
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className={"skeleton " + className} style={{ opacity: 1 - i * 0.2 }} />
            ))}
        </div>
    );
}

// Shown when a list could not be loaded, with a retry button
export function LoadError({ message, onRetry }) {
    return (
        <div className="mt-4 rounded-xl border border-dashed border-danger/40 p-5 text-center" role="alert">
            <p className="flex items-center justify-center gap-2 font-medium text-danger">
                <Icon d={ICONS.alert} className="size-[18px]" />
                Couldn't load this
            </p>
            <p className="mt-1 text-sm text-muted">{message}</p>
            <button type="button" className="btn-ghost mt-4 inline-flex h-10 items-center gap-2" onClick={onRetry}>
                <Icon d={ICONS.refresh} /> Try again
            </button>
        </div>
    );
}
