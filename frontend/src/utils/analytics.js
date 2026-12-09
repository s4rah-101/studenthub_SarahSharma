// Turns the user's data into the numbers the Analytics page draws.
// Pure functions: data in, chart rows out (easy to test and reason about).

import { todayKey } from "./storage";

const DAY = 24 * 60 * 60 * 1000;

// Local "YYYY-MM-DD" for any date value
const dayOf = value => todayKey(new Date(value));
const monthOf = value => {
    const d = new Date(value);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

// The last `count` days as "YYYY-MM-DD", oldest first
export function lastDays(count, from = new Date()) {
    const days = [];
    for (let i = count - 1; i >= 0; i--) {
        const d = new Date(from);
        d.setHours(12, 0, 0, 0);
        d.setDate(d.getDate() - i);
        days.push(todayKey(d));
    }
    return days;
}

// The last `count` months as "YYYY-MM", oldest first
export function lastMonths(count, from = new Date()) {
    const months = [];
    for (let i = count - 1; i >= 0; i--) {
        const d = new Date(from.getFullYear(), from.getMonth() - i, 15);
        months.push(monthOf(d));
    }
    return months;
}

const round = n => Math.round(n * 100) / 100;

// Income and expenses per month: [{ month: "2026-07", label: "Jul", income, expense, net }]
export function moneyByMonth(entries, count = 6) {
    const rows = lastMonths(count).map(month => ({ month, income: 0, expense: 0 }));
    const index = Object.fromEntries(rows.map((row, i) => [row.month, i]));

    for (const entry of entries) {
        const i = index[monthOf(entry.date)];
        if (i === undefined) continue;
        rows[i][entry.type === "income" ? "income" : "expense"] += entry.amount;
    }

    return rows.map(row => {
        const [year, month] = row.month.split("-").map(Number);
        const date = new Date(year, month - 1, 15);
        return {
            ...row,
            income: round(row.income),
            expense: round(row.expense),
            net: round(row.income - row.expense),
            label: date.toLocaleDateString(undefined, { month: "short" }),
            longLabel: date.toLocaleDateString(undefined, { month: "long", year: "numeric" })
        };
    });
}

// Spending per category, biggest first: [{ category, amount, share }]
export function spendingByCategory(entries, { month } = {}) {
    const totals = {};
    for (const entry of entries) {
        if (entry.type !== "expense") continue;
        if (month && monthOf(entry.date) !== month) continue;
        totals[entry.category] = (totals[entry.category] || 0) + entry.amount;
    }
    const sum = Object.values(totals).reduce((a, b) => a + b, 0);
    return Object.entries(totals)
        .map(([category, amount]) => ({ category, amount: round(amount), share: sum ? amount / sum : 0 }))
        .sort((a, b) => b.amount - a.amount);
}

// Spending per day for the last `count` days: [{ day, label, amount }]
export function dailySpending(entries, count = 30) {
    const days = lastDays(count);
    const totals = Object.fromEntries(days.map(day => [day, 0]));
    for (const entry of entries) {
        if (entry.type !== "expense") continue;
        const day = dayOf(entry.date);
        if (day in totals) totals[day] += entry.amount;
    }
    return days.map(day => ({
        day,
        label: new Date(day + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" }),
        amount: round(totals[day])
    }));
}

// This month's income, expenses, net and savings rate
export function monthSummary(entries, month = monthOf(new Date())) {
    let income = 0;
    let expense = 0;
    for (const entry of entries) {
        if (monthOf(entry.date) !== month) continue;
        if (entry.type === "income") income += entry.amount;
        else expense += entry.amount;
    }
    return {
        income: round(income),
        expense: round(expense),
        net: round(income - expense),
        // Share of income not spent; null when there was no income
        savingsRate: income > 0 ? (income - expense) / income : null
    };
}

// Tasks: done / pending counts and the completion streak
export function taskStats(tasks) {
    const done = tasks.filter(task => task.completed).length;
    const doneDays = new Set(tasks.filter(task => task.completed && task.completedAt).map(task => dayOf(task.completedAt)));
    return { done, pending: tasks.length - done, total: tasks.length, streak: streak(doneDays) };
}

// Days in a row (ending today, or yesterday if today has nothing yet)
// with at least one entry in `daySet`
export function streak(daySet, today = new Date()) {
    let count = 0;
    const d = new Date(today);
    d.setHours(12, 0, 0, 0);
    if (!daySet.has(todayKey(d))) d.setTime(d.getTime() - DAY); // today isn't over yet
    while (daySet.has(todayKey(d))) {
        count++;
        d.setTime(d.getTime() - DAY);
    }
    return count;
}

// Tasks ticked off per day for the last `count` days
export function tasksCompletedByDay(tasks, count = 14) {
    const days = lastDays(count);
    const totals = Object.fromEntries(days.map(day => [day, 0]));
    for (const task of tasks) {
        if (!task.completed || !task.completedAt) continue;
        const day = dayOf(task.completedAt);
        if (day in totals) totals[day]++;
    }
    return days.map(day => ({ day, count: totals[day] }));
}

// Pomodoro sessions per day for the last `count` days
export function focusByDay(history, count = 7) {
    return lastDays(count).map(day => {
        const date = new Date(day + "T12:00:00");
        return {
            day,
            label: date.toLocaleDateString(undefined, { weekday: "short" }),
            longLabel: date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" }),
            sessions: Number(history[day]) || 0
        };
    });
}

// Habit heatmap: `weeks` columns of 7 days (Mon-Sun), each with how many habits were done
export function habitGrid(history, weeks = 12, today = new Date()) {
    const end = new Date(today);
    end.setHours(12, 0, 0, 0);
    // Start on the Monday `weeks - 1` weeks before this week's Monday
    const mondayOffset = (end.getDay() + 6) % 7;
    const start = new Date(end);
    start.setDate(end.getDate() - mondayOffset - (weeks - 1) * 7);

    const columns = [];
    for (let w = 0; w < weeks; w++) {
        const column = [];
        for (let d = 0; d < 7; d++) {
            const date = new Date(start);
            date.setDate(start.getDate() + w * 7 + d);
            const key = todayKey(date);
            column.push({
                day: key,
                future: date > end,
                count: Array.isArray(history[key]) ? history[key].length : 0,
                label: date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })
            });
        }
        columns.push(column);
    }
    return columns;
}
