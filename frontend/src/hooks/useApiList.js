import { useCallback, useEffect, useState } from "react";

/**
 * Loads a list from the API when the component mounts.
 *   const tasks = useApiList(getTasks);
 *   tasks.items / tasks.setItems   the data (kept in useState)
 *   tasks.status                   "loading" | "ready" | "error"
 *   tasks.error / tasks.reload()   for the "Try again" button
 * After a POST / PUT / DELETE, components call setItems so the screen
 * matches the database without fetching everything again.
 */
export function useApiList(fetchList) {
    const [items, setItems] = useState([]);
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false; // ignore answers that arrive after unmounting
        setStatus("loading");

        fetchList()
            .then(data => {
                if (cancelled) return;
                setItems(Array.isArray(data) ? data : []);
                setStatus("ready");
            })
            .catch(err => {
                if (cancelled) return;
                setError(err.message);
                setStatus("error");
            });

        return () => { cancelled = true; };
    }, [fetchList, attempt]);

    const reload = useCallback(() => setAttempt(n => n + 1), []);

    return { items, setItems, status, error, reload };
}
