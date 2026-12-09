import { useEffect, useState } from "react";
import Icon, { ICONS } from "../Icon";
import PanelTitle from "./PanelTitle";
import { useToast } from "../Toaster";
import { addExpense, deleteExpense, getExpenses } from "../../api/expenses";
import { todayKey } from "../../utils/storage";

// Same list as the backend model (backend/models/Expense.js)
const CATEGORIES = ["Food", "Transport", "Study", "Rent", "Fun", "Other"];

const CATEGORY_COLORS = {
    Food: "bg-butter",
    Transport: "bg-sky",
    Study: "bg-sage",
    Rent: "bg-lilac",
    Fun: "bg-[#F6D9CF]",
    Other: "bg-[#E8E2D6]"
};

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
const shortDate = date => new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

// Newest first (same order as the API)
const byDate = (a, b) => new Date(b.date) - new Date(a.date) || new Date(b.createdAt) - new Date(a.createdAt);

/**
 * Expense Tracker, saved in MongoDB through the Express API.
 * - useEffect loads all expenses (GET) when the component mounts
 * - the form sends a POST, the × button sends a DELETE
 * - after each request the `expenses` state is updated, so the list,
 *   totals and filters change without reloading the page
 */
export default function ExpenseTracker({ onTotalChange }) {
    const showToast = useToast();

    const [expenses, setExpenses] = useState([]);
    const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"
    const [loadError, setLoadError] = useState("");
    const [filter, setFilter] = useState("All");

    // Form fields
    const [title, setTitle] = useState("");
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("Food");
    const [date, setDate] = useState(todayKey);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Load expenses from the backend when the component mounts
    // (and again when "Try again" bumps reloadKey)
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false; // ignore the answer if the component has gone away
        setStatus("loading");

        getExpenses()
            .then(data => {
                if (cancelled) return;
                setExpenses([...data].sort(byDate));
                setStatus("ready");
            })
            .catch(error => {
                if (cancelled) return;
                setLoadError(error.message);
                setStatus("error");
            });

        return () => { cancelled = true; };
    }, [reloadKey]);

    // Totals are worked out from state, so they update after every add / delete
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const shown = filter === "All" ? expenses : expenses.filter(expense => expense.category === filter);
    const shownTotal = shown.reduce((sum, expense) => sum + expense.amount, 0);
    const usedCategories = CATEGORIES.filter(name => expenses.some(expense => expense.category === name));

    // Let the Dashboard's stat card show the total
    useEffect(() => {
        onTotalChange?.(status === "ready" ? total : null);
    }, [total, status, onTotalChange]);

    // If the selected category has no expenses left, go back to "All"
    const filterIsEmpty = filter !== "All" && status === "ready" && !usedCategories.includes(filter);
    useEffect(() => {
        if (filterIsEmpty) setFilter("All");
    }, [filterIsEmpty]);

    async function handleAdd(event) {
        event.preventDefault();
        const cleanTitle = title.trim();
        const value = Number(amount);

        if (!cleanTitle) return setFormError("Give the expense a title.");
        if (!amount || !(value > 0)) return setFormError("Enter an amount more than 0.");

        setSaving(true);
        setFormError("");
        try {
            // Midday local time, so the date never shifts a day across time zones
            const saved = await addExpense({
                title: cleanTitle,
                amount: Math.round(value * 100) / 100,
                category,
                date: new Date(date + "T12:00:00").toISOString()
            });
            setExpenses(list => [saved, ...list].sort(byDate));
            setTitle("");
            setAmount("");
            showToast("Expense added");
        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(expense) {
        setDeletingId(expense._id);
        try {
            await deleteExpense(expense._id);
            setExpenses(list => list.filter(item => item._id !== expense._id));
            showToast("Expense deleted");
        } catch (error) {
            showToast(error.message);
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className="panel" id="expenses">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <PanelTitle icon={ICONS.wallet} color="bg-lilac" className="mb-0">Expense Tracker</PanelTitle>
                <span className="flex items-center gap-2 text-sm text-muted">
                    <span className={"size-2 rounded-full " + (status === "error" ? "bg-accent" : status === "ready" ? "bg-[#5FA55A]" : "bg-line")} />
                    {status === "error" ? "offline" : status === "ready" ? "saved in MongoDB" : "connecting..."}
                </span>
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">

                {/* ---------- Add expense form ---------- */}
                <form onSubmit={handleAdd} className="flex flex-col gap-3" noValidate>
                    <div>
                        <label htmlFor="expenseTitle" className="mb-1.5 block text-sm font-medium">What did you spend on?</label>
                        <input id="expenseTitle" type="text" className="field h-[50px]" placeholder="e.g. Lunch at the canteen"
                            maxLength={80} autoComplete="off" value={title}
                            onChange={event => { setTitle(event.target.value); setFormError(""); }} />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="expenseAmount" className="mb-1.5 block text-sm font-medium">Amount (₹)</label>
                            <input id="expenseAmount" type="number" inputMode="decimal" min="0.01" step="0.01" className="field h-[50px]"
                                placeholder="0" value={amount}
                                onChange={event => { setAmount(event.target.value); setFormError(""); }} />
                        </div>
                        <div>
                            <label htmlFor="expenseDate" className="mb-1.5 block text-sm font-medium">Date</label>
                            <input id="expenseDate" type="date" className="field h-[50px] py-2" value={date} max={todayKey()}
                                onChange={event => setDate(event.target.value || todayKey())} />
                        </div>
                    </div>

                    <fieldset>
                        <legend className="mb-1.5 block text-sm font-medium">Category</legend>
                        <div className="flex flex-wrap gap-1.5">
                            {CATEGORIES.map(name => (
                                <label key={name} className="cursor-pointer">
                                    <input type="radio" name="expenseCategory" value={name} className="peer sr-only"
                                        checked={category === name} onChange={() => setCategory(name)} />
                                    <span className="pill inline-block peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                                        {name}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <button type="submit" className="btn-dark mt-1" disabled={saving || status === "error"}>
                        {saving ? "Saving..." : "Add Expense"}
                    </button>

                    <p className="text-sm text-accent empty:hidden" role="alert">{formError}</p>
                </form>

                {/* ---------- Summary, filter and list ---------- */}
                <div className="min-w-0">

                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-paper px-4 py-3.5">
                            <p className="text-sm text-muted">Total spent</p>
                            <p className="font-display text-[1.9rem] leading-tight font-medium tabular-nums">{status === "ready" ? money.format(total) : "–"}</p>
                        </div>
                        <div className="rounded-xl bg-paper px-4 py-3.5">
                            <p className="text-sm text-muted">{filter === "All" ? "Expenses" : filter + " total"}</p>
                            <p className="font-display text-[1.9rem] leading-tight font-medium tabular-nums">
                                {status !== "ready" ? "–" : filter === "All" ? expenses.length : money.format(shownTotal)}
                            </p>
                        </div>
                    </div>

                    {/* Filtering happens here in the browser, no extra API call */}
                    <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter expenses by category">
                        {["All", ...usedCategories].map(name => (
                            <button key={name} type="button" aria-pressed={filter === name}
                                className={"pill" + (filter === name ? " active" : "")}
                                onClick={() => setFilter(name)}>
                                {name}
                            </button>
                        ))}
                    </div>

                    <ul className="mt-3">
                        {status === "loading" && <li className="empty-message">Loading expenses...</li>}

                        {status === "error" && (
                            <li className="empty-message">
                                <p>{loadError}</p>
                                <p className="mt-1 text-sm">Run <kbd>npm run dev</kbd> in the <code>backend</code> folder, then try again.</p>
                                <button type="button" className="btn-ghost mt-3 h-10 gap-2" onClick={() => setReloadKey(key => key + 1)}>
                                    <span className="inline-flex items-center gap-2"><Icon d={ICONS.refresh} /> Try again</span>
                                </button>
                            </li>
                        )}

                        {status === "ready" && expenses.length === 0 && (
                            <li className="empty-message">No expenses yet. Add your first one.</li>
                        )}

                        {status === "ready" && shown.map(expense => (
                            <li key={expense._id}
                                className={"flex items-center gap-3 border-b border-dashed border-line py-3 transition duration-300 last:border-b-0 starting:-translate-y-2 starting:opacity-0 " +
                                    (deletingId === expense._id ? "opacity-40" : "")}>
                                <span className={"shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold text-coal " + (CATEGORY_COLORS[expense.category] || CATEGORY_COLORS.Other)}>
                                    {expense.category}
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate font-medium">{expense.title}</span>
                                    <span className="block text-sm text-muted">{shortDate(expense.date)}</span>
                                </span>
                                <span className="shrink-0 font-medium tabular-nums">{money.format(expense.amount)}</span>
                                <button type="button" className="icon-btn" disabled={deletingId === expense._id}
                                    aria-label={"Delete expense: " + expense.title} onClick={() => handleDelete(expense)}>
                                    <Icon d={ICONS.close} />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

            </div>
        </div>
    );
}
