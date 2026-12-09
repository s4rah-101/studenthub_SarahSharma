import { readStorage, todayKey, userKey } from "./storage";

// Day-by-day history of the browser-only tools, used by the Analytics page.
//   focus:  { "2026-07-01": 3, ... }            Pomodoro sessions per day
//   habits: { "2026-07-01": ["read", ...], ... } habits ticked per day

const FOCUS_KEY = "studenthub_focus_history";
const HABIT_KEY = "studenthub_habit_history";
const KEEP_DAYS = 400;

function save(key, data) {
    // Drop very old days so localStorage doesn't grow forever
    const days = Object.keys(data).sort().slice(-KEEP_DAYS);
    localStorage.setItem(key, JSON.stringify(Object.fromEntries(days.map(day => [day, data[day]]))));
}

export function getFocusHistory(userId) {
    const data = readStorage(userKey(FOCUS_KEY, userId), {});
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

export function recordFocusSession(userId, date = todayKey()) {
    const data = getFocusHistory(userId);
    data[date] = (Number(data[date]) || 0) + 1;
    save(userKey(FOCUS_KEY, userId), data);
}

export function getHabitHistory(userId) {
    const data = readStorage(userKey(HABIT_KEY, userId), {});
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

export function recordHabits(userId, date, doneIds) {
    const data = getHabitHistory(userId);
    data[date] = [...doneIds];
    save(userKey(HABIT_KEY, userId), data);
}
