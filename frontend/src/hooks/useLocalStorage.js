import { useEffect, useState } from "react";
import { readStorage } from "../utils/storage";

/**
 * useState that is saved in localStorage.
 *
 * - The first value is read from localStorage (JSON.parse) when the
 *   component mounts. `clean` can fix or reject bad saved data.
 * - A useEffect writes the value back (JSON.stringify) every time it
 *   changes, so adding, editing and deleting are all saved.
 */
export function useLocalStorage(key, initialValue, clean = value => value) {
    const [value, setValue] = useState(() => {
        const saved = readStorage(key, undefined);
        if (saved === undefined) return initialValue;
        const cleaned = clean(saved);
        return cleaned === undefined ? initialValue : cleaned;
    });

    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(value));
    }, [key, value]);

    return [value, setValue];
}

// Accepts only a saved list (array); anything else falls back to []
export const asList = value => (Array.isArray(value) ? value : undefined);
