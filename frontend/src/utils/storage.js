// Small helpers for reading saved data and making ids.

// Reads a saved value. Returns the fallback if nothing is saved
// or the saved text isn't valid JSON.
export function readStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
    } catch {
        return fallback;
    }
}

// Today's date as "YYYY-MM-DD" (local time), used for daily resets
export function todayKey(date = new Date()) {
    return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0");
}

export function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Puts a deleted item back at its old position (for Undo)
export function insertAt(list, item, index) {
    const copy = [...list];
    copy.splice(Math.min(index, copy.length), 0, item);
    return copy;
}

// Browser-only data (timer, habits, links) is saved per account,
// e.g. "studenthub_habits:6650f0...", so two people on one laptop
// don't see each other's ticks.
export function userKey(base, userId) {
    return userId ? `${base}:${userId}` : base;
}

// Newest first by createdAt (the order the API returns)
export const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
