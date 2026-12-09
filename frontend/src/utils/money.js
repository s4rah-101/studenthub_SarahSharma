// Money helpers shared by the Expense Tracker and the Analytics page.

// Same lists as the backend model (backend/models/Expense.js)
export const CATEGORIES = {
    expense: ["Food", "Transport", "Study", "Rent", "Shopping", "Fun", "Health", "Other"],
    income: ["Allowance", "Salary", "Scholarship", "Freelance", "Gift", "Other"]
};

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
const rupeesRounded = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatMoney = amount => rupees.format(amount);
export const formatMoneyShort = amount => rupeesRounded.format(amount);

// Total income, total expenses and the balance (income - expenses)
export function summarize(entries) {
    let income = 0;
    let expenses = 0;
    for (const entry of entries) {
        if (entry.type === "income") income += entry.amount;
        else expenses += entry.amount;
    }
    // Round to paise so 0.1 + 0.2 style errors never show
    const round = n => Math.round(n * 100) / 100;
    return { income: round(income), expenses: round(expenses), balance: round(income - expenses) };
}

// Turns entries into a CSV spreadsheet (opens in Excel / Google Sheets)
export function toCsv(entries) {
    const cell = value => {
        let text = String(value ?? "");
        // Stop spreadsheet apps from running text as a formula
        if (/^[=+\-@]/.test(text)) text = "'" + text;
        return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };

    const rows = entries.map(entry => [
        new Date(entry.date).toISOString().slice(0, 10),
        entry.type,
        entry.category,
        entry.title,
        (entry.type === "income" ? entry.amount : -entry.amount).toFixed(2)
    ]);

    return [["Date", "Type", "Category", "Title", "Amount (INR)"], ...rows]
        .map(row => row.map(cell).join(","))
        .join("\n");
}
