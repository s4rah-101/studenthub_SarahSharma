import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// Toasts are small messages in the corner ("Task added", "Note deleted · Undo").
// Any component can show one with:  const showToast = useToast();

const ToastContext = createContext(() => {});

export function useToast() {
    return useContext(ToastContext);
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const nextId = useRef(0);

    const dismiss = useCallback(id => {
        setToasts(list => list.filter(toast => toast.id !== id));
    }, []);

    // showToast("Saved") or showToast("Deleted", { label: "Undo", onClick })
    const showToast = useCallback((message, action) => {
        const id = ++nextId.current;
        // Keep at most 3 on screen
        setToasts(list => [...list.slice(-2), { id, message, action }]);
    }, []);

    return (
        <ToastContext.Provider value={showToast}>
            {children}

            <div className="pointer-events-none fixed right-4 bottom-[76px] left-4 z-[60] flex flex-col items-center gap-2 sm:right-6 sm:bottom-[84px] sm:left-auto sm:items-end"
                aria-live="polite">
                {toasts.map(toast => (
                    <Toast key={toast.id} toast={toast} onDismiss={dismiss} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function Toast({ toast, onDismiss }) {
    const { id, message, action } = toast;

    // Disappear on their own; toasts with an Undo button stay longer
    useEffect(() => {
        const timer = setTimeout(() => onDismiss(id), action ? 5000 : 2600);
        return () => clearTimeout(timer);
    }, [id, action, onDismiss]);

    return (
        <div className={"flex items-center gap-2.5 rounded-xl bg-ink py-3 pl-[18px] text-[.95rem] text-paper shadow-soft transition duration-300 starting:translate-y-4 starting:opacity-0 " +
            (action ? "pointer-events-auto pr-2" : "pr-[18px]")}>
            <span className="size-[7px] shrink-0 rounded-full bg-accent" />
            <span>{message}</span>
            {action && (
                <button type="button" className="ml-1 rounded-lg bg-paper/15 px-3 py-1 font-semibold text-paper transition hover:bg-paper/25"
                    onClick={() => {
                        onDismiss(id);
                        action.onClick();
                    }}>
                    {action.label}
                </button>
            )}
        </div>
    );
}
