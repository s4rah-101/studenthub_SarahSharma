const Expense = require("../models/Expense");
const httpError = require("../utils/httpError");

// Fields a client may set. Anything else in the body (e.g. "user") is ignored,
// so nobody can write entries into someone else's account.
function pickFields(body = {}) {
    const fields = {};
    for (const key of ["type", "title", "amount", "category", "date"]) {
        if (body[key] !== undefined && body[key] !== "") fields[key] = body[key];
    }
    return fields;
}

// Finds an entry that belongs to the logged-in user, or answers 404
async function findOwn(req) {
    const entry = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!entry) throw httpError(404, "Entry not found.");
    return entry;
}

// GET /api/expenses?type=income|expense
// 200 [entries], newest first
async function listExpenses(req, res) {
    const filter = { user: req.user._id };
    if (req.query.type === "income" || req.query.type === "expense") filter.type = req.query.type;

    const entries = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(entries);
}

// POST /api/expenses   { type, title, amount, category, date? }
// 201 created entry  |  400 invalid fields
async function createExpense(req, res) {
    const entry = await Expense.create({ ...pickFields(req.body), user: req.user._id });
    res.status(201).json(entry);
}

// PUT /api/expenses/:id   any of { type, title, amount, category, date }
// 200 updated entry  |  400 invalid  |  404 not found
async function updateExpense(req, res) {
    const entry = await findOwn(req);
    entry.set(pickFields(req.body));
    await entry.save();
    res.json(entry);
}

// DELETE /api/expenses/:id
// 200 { message, id }  |  404 not found
async function deleteExpense(req, res) {
    const entry = await findOwn(req);
    await entry.deleteOne();
    res.json({ message: "Entry deleted", id: entry._id });
}

module.exports = { listExpenses, createExpense, updateExpense, deleteExpense };
