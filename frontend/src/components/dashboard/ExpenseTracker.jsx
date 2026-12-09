import { useRef, useState } from "react";
import Icon, { ICONS } from "../Icon";
import PanelTitle from "./PanelTitle";
import { useToast } from "../Toaster";
import { LoadError, SkeletonRows } from "../ui/LoadState";
import * as api from "../../api/entries";
import { todayKey } from "../../utils/storage";
import { CATEGORIES, formatMoney, summarize, toCsv } from "../../utils/money";

const TYPE_FILTERS = [
    { id: "all", label: "All" },
    { id: "income", label: "Income" },
    { id: "expense", label: "Expenses" }
];

const shortDate = date => new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

// Newest first (same order as the API)
const byDate = (a, b) => new Date(b.date) - new Date(a.date) || new Date(b.createdAt) - new Date(a.createdAt);

// "2026-07-01T06:30:00Z" -> "2026-07-01" in local time, for the date input
const toDateInput = date => todayKey(new Date(date));

const emptyForm = type => ({ type, title: "", amount: "", category: CATEGORIES[type][0], date: todayKey() });

/**
 * Expense Tracker: income and expenses, saved in MongoDB via /api/expenses.
 * - The Dashboard loads the entries (GET) and passes them in as `list`
 * - Add sends POST, edit sends PUT, delete sends DELETE; state is updated
 *   after each, so the balance and list change without reloading
 * - Filtering by type and category happens here in the browser
 */
export default function ExpenseTracker({ list }) {
    const { items: entries, setItems: setEntries, status, error, reload } = list;
    const showToast = useToast();

    const [form, setForm] = useState(() => emptyForm("expense"));
    const [editingId, setEditingId] = useState(null);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);
    const [typeFilter, setTypeFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const formRef = useRef(null);
    const titleRef = useRef(null);
    const amountRef = useRef(null);

    // Balance: worked out from state, so it updates after every change
    const { income, expenses, balance } = summarize(entries);

    const byType = typeFilter === "all" ? entries : entries.filter(entry => entry.type === typeFilter);
    const categoryOptions = [...new Set(byType.map(entry => entry.category))].sort();
    const activeCategory = categoryOptions.includes(categoryFilter) ? categoryFilter : "all";
    const shown = activeCategory === "all" ? byType : byType.filter(entry => entry.category === activeCategory);
    const shownNet = summarize(shown).balance;

    const update = changes => {
        setForm(current => ({ ...current, ...changes }));
        setFormError("");
    };

    function switchType(type) {
        if (type === form.type) return;
        // Keep what was typed, pick a category that fits the new type
        update({ type, category: CATEGORIES[type][0] });
    }

    function startEditing(entry) {
        setEditingId(entry._id);
        setForm({
            type: entry.type,
            title: entry.title,
            amount: String(entry.amount),
            category: entry.category,
            date: toDateInput(entry.date)
        });
        setFormError("");
        formRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
        titleRef.current.focus({ preventScroll: true });
    }

    function cancelEditing() {
        setEditingId(null);
        setForm(current => emptyForm(current.type));
        setFormError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const title = form.title.trim();
        const amount = Number(form.amount);

        if (!title) {
            setFormError("Give the entry a title.");
            return titleRef.current.focus();
        }
        if (!form.amount || !(amount > 0)) {
            setFormError("Enter an amount more than 0.");
            return amountRef.current.focus();
        }

        const payload = {
            type: form.type,
            title,
            amount: Math.round(amount * 100) / 100,
            category: form.category,
            // Midday local time, so the date never shifts a day across time zones
            date: new Date(form.date + "T12:00:00").toISOString()
        };

        setSaving(true);
        setFormError("");
        try {
            if (editingId) {
                const saved = await api.updateEntry(editingId, payload);
                setEntries(current => current.map(e => (e._id === saved._id ? saved : e)).sort(byDate));
                showToast("Entry updated");
                setEditingId(null);
            } else {
                const saved = await api.createEntry(payload);
                setEntries(current => [saved, ...current].sort(byDate));
                showToast(form.type === "income" ? "Income added" : "Expense added");
            }
            setForm(emptyForm(form.type));
            titleRef.current.focus();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function restore(entry) {
        try {
            const { type, title, amount, category, date } = entry;
            const saved = await api.createEntry({ type, title, amount, category, date });
            setEntries(current => [...current, saved].sort(byDate));
        } catch (err) {
            showToast(err.message);
        }
    }

    async function handleDelete(entry) {
        setEntries(current => current.filter(e => e._id !== entry._id));
        if (editingId === entry._id) cancelEditing();
        try {
            await api.deleteEntry(entry._id);
            showToast(entry.type === "income" ? "Income deleted" : "Expense deleted", { label: "Undo", onClick: () => restore(entry) });
        } catch (err) {
            setEntries(current => [...current, entry].sort(byDate));
            showToast(err.message);
        }
    }

    function exportCsv() {
        const blob = new Blob([toCsv(shown)], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `studenthub-money-${todayKey()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showToast(`Downloaded ${shown.length} ${shown.length === 1 ? "entry" : "entries"}`);
    }

    const isIncome = form.type === "income";
    const ready = status === "ready";

    return (
        <div className="panel" id="expenses">

            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <PanelTitle icon={ICONS.wallet} color="bg-lilac" className="mb-1">Expense Tracker</PanelTitle>
                    <p className="text-sm text-muted sm:pl-12">Track money coming in and going out. Saved to your account.</p>
                </div>
                <button type="button" className="btn-ghost inline-flex h-10 items-center gap-2 text-sm" onClick={exportCsv}
                    disabled={!ready || shown.length === 0}>
                    <Icon d={ICONS.download} /> Export CSV
                </button>
            </div>

            {/* ---------- Balance: income - expenses = net ---------- */}
            <div className="grid gap-3 sm:grid-cols-3">
                <BalanceCard label="Total income" icon={ICONS.trendUp} tone="income" value={ready ? formatMoney(income) : null} />
                <BalanceCard label="Total expenses" icon={ICONS.trendDown} tone="expense" value={ready ? formatMoney(expenses) : null} />
                <BalanceCard label="Net balance" icon={ICONS.wallet} tone={balance >= 0 ? "income" : "expense"} strong
                    value={ready ? (balance < 0 ? "−" : "") + formatMoney(Math.abs(balance)) : null}
                    caption="Income − Expenses" />
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)]">

                {/* ---------- Add / edit form ---------- */}
                <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate
                    onKeyDown={event => { if (event.key === "Escape" && editingId) cancelEditing(); }}>

                    <div className="flex items-center justify-between">
                        <h3 className="font-display text-xl font-semibold">{editingId ? "Edit entry" : "New entry"}</h3>
                        {editingId && <span className="rounded-full bg-butter px-2.5 py-0.5 text-xs font-semibold text-coal">editing</span>}
                    </div>

                    {/* Type: Income or Expense */}
                    <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-paper p-1" role="radiogroup" aria-label="Entry type">
                        {["expense", "income"].map(type => {
                            const selected = form.type === type;
                            return (
                                <button key={type} type="button" role="radio" aria-checked={selected} onClick={() => switchType(type)}
                                    className={"flex h-10 items-center justify-center gap-1.5 rounded-lg text-[15px] font-semibold transition " +
                                        (selected ? (type === "income" ? "bg-income text-white shadow-sm dark:text-coal" : "bg-expense text-white shadow-sm dark:text-coal") : "text-muted hover:text-ink")}>
                                    <Icon d={type === "income" ? ICONS.plus : ICONS.minus} className="size-4 stroke-[2.4]" />
                                    {type === "income" ? "Income" : "Expense"}
                                </button>
                            );
                        })}
                    </div>

                    <div>
                        <label htmlFor="entryTitle" className="mb-1.5 block text-sm font-medium">{isIncome ? "Where did it come from?" : "What did you spend on?"}</label>
                        <input id="entryTitle" ref={titleRef} type="text" className="field h-[50px]" maxLength={80} autoComplete="off"
                            placeholder={isIncome ? "e.g. Monthly allowance" : "e.g. Lunch at the canteen"}
                            value={form.title} onChange={event => update({ title: event.target.value })} disabled={!ready} />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="entryAmount" className="mb-1.5 block text-sm font-medium">Amount (₹)</label>
                            <input id="entryAmount" ref={amountRef} type="number" inputMode="decimal" min="0.01" step="0.01" className="field h-[50px]"
                                placeholder="0" value={form.amount} onChange={event => update({ amount: event.target.value })} disabled={!ready} />
                        </div>
                        <div>
                            <label htmlFor="entryDate" className="mb-1.5 block text-sm font-medium">Date</label>
                            <input id="entryDate" type="date" className="field h-[50px] py-2" max={todayKey()}
                                value={form.date} onChange={event => update({ date: event.target.value || todayKey() })} disabled={!ready} />
                        </div>
                    </div>

                    <fieldset disabled={!ready}>
                        <legend className="mb-1.5 block text-sm font-medium">Category</legend>
                        <div className="flex flex-wrap gap-1.5">
                            {CATEGORIES[form.type].map(name => (
                                <label key={name} className="cursor-pointer">
                                    <input type="radio" name="entryCategory" value={name} className="peer sr-only"
                                        checked={form.category === name} onChange={() => update({ category: name })} />
                                    <span className="pill inline-block peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                                        {name}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <div className="mt-1 flex gap-2.5">
                        <button type="submit" className="btn-dark flex-1" disabled={saving || !ready}>
                            {saving ? "Saving..." : editingId ? "Save changes" : isIncome ? "Add Income" : "Add Expense"}
                        </button>
                        {editingId && <button type="button" className="btn-ghost" onClick={cancelEditing}>Cancel</button>}
                    </div>

                    {formError && (
                        <p className="field-error" role="alert">
                            <Icon d={ICONS.alert} className="size-4 shrink-0" />
                            {formError}
                        </p>
                    )}
                </form>

                {/* ---------- Filters and list ---------- */}
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex gap-1.5" role="group" aria-label="Show income, expenses or both">
                            {TYPE_FILTERS.map(option => (
                                <button key={option.id} type="button" aria-pressed={typeFilter === option.id}
                                    className={"pill" + (typeFilter === option.id ? " active" : "")}
                                    onClick={() => setTypeFilter(option.id)}>
                                    {option.label}
                                </button>
                            ))}
                        </div>

                        <label className="flex items-center gap-2 text-sm text-muted">
                            <span className="sr-only sm:not-sr-only">Category</span>
                            <select className="field h-9 w-auto cursor-pointer rounded-full py-0 pr-8 pl-3.5 text-sm"
                                value={activeCategory} onChange={event => setCategoryFilter(event.target.value)}
                                disabled={categoryOptions.length === 0}>
                                <option value="all">All categories</option>
                                {categoryOptions.map(name => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </label>
                    </div>

                    {status === "loading" && <SkeletonRows rows={4} className="h-14" />}
                    {status === "error" && <LoadError message={error} onRetry={reload} />}

                    {ready && (
                        <>
                            <ul className="mt-3">
                                {shown.length === 0 && (
                                    <li className="empty-message">
                                        {entries.length === 0
                                            ? "No entries yet. Add your allowance or your first expense."
                                            : "Nothing matches these filters."}
                                    </li>
                                )}

                                {shown.map(entry => (
                                    <EntryRow key={entry._id} entry={entry} editing={editingId === entry._id}
                                        onEdit={() => startEditing(entry)} onDelete={() => handleDelete(entry)} />
                                ))}
                            </ul>

                            {shown.length > 0 && (
                                <p className="mt-3 flex justify-between border-t border-line pt-3 text-sm text-muted">
                                    <span>{shown.length} {shown.length === 1 ? "entry" : "entries"} shown</span>
                                    <span>Net of shown: <strong className={shownNet >= 0 ? "text-income" : "text-expense"}>
                                        {(shownNet < 0 ? "−" : "+") + formatMoney(Math.abs(shownNet))}
                                    </strong></span>
                                </p>
                            )}
                        </>
                    )}
                </div>

            </div>
        </div>
    );
}

function BalanceCard({ label, value, icon, tone, caption, strong }) {
    const color = tone === "income" ? "text-income" : "text-expense";
    const soft = tone === "income" ? "bg-income-soft" : "bg-expense-soft";

    return (
        <div className={"rounded-xl px-4 py-3.5 " + (strong ? "border-2 border-line bg-surface" : "bg-paper")}>
            <p className="flex items-center gap-2 text-sm text-muted">
                <span className={"grid size-6 place-items-center rounded-full " + soft + " " + color}>
                    <Icon d={icon} className="size-3.5 stroke-[2.2]" />
                </span>
                {label}
            </p>
            {value === null ? (
                <div className="skeleton mt-2 h-8 w-32" />
            ) : (
                <p key={value} className={"mt-1 truncate font-display text-[1.75rem] leading-tight font-medium tabular-nums transition duration-300 starting:opacity-40 " + (strong ? color : "")}>
                    {value}
                </p>
            )}
            {caption && <p className="text-xs text-muted">{caption}</p>}
        </div>
    );
}

// Income rows are green, expense rows red (bar, amount and sign)
function EntryRow({ entry, editing, onEdit, onDelete }) {
    const isIncome = entry.type === "income";

    return (
        <li className={"group relative flex items-center gap-3 border-b border-dashed border-line py-3 pr-1 pl-4 transition duration-300 last:border-b-0 starting:-translate-y-2 starting:opacity-0 " +
            (editing ? "rounded-lg bg-butter/30" : "")}>
            <span className={"absolute top-3 bottom-3 left-0 w-1 rounded-full " + (isIncome ? "bg-income" : "bg-expense")} aria-hidden="true" />

            <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{entry.title}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                    <span className={"rounded-md px-1.5 py-px text-xs font-semibold " + (isIncome ? "bg-income-soft text-income" : "bg-expense-soft text-expense")}>
                        {entry.category}
                    </span>
                    {shortDate(entry.date)}
                </span>
            </span>

            <span className={"shrink-0 font-semibold tabular-nums " + (isIncome ? "text-income" : "text-expense")}>
                <span className="sr-only">{isIncome ? "Income" : "Expense"}: </span>
                {(isIncome ? "+" : "−") + formatMoney(entry.amount)}
            </span>

            <span className="flex shrink-0">
                <button type="button" className="icon-btn" aria-label={"Edit entry: " + entry.title} onClick={onEdit}>
                    <Icon d={ICONS.edit} />
                </button>
                <button type="button" className="icon-btn" aria-label={"Delete entry: " + entry.title} onClick={onDelete}>
                    <Icon d={ICONS.close} />
                </button>
            </span>
        </li>
    );
}
