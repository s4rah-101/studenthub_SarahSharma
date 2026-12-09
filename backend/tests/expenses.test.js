const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { api, resetDatabase, closeDatabase, signupUser } = require("./helpers");

let auth, other;

before(async () => {
    await resetDatabase();
    auth = `Bearer ${(await signupUser()).token}`;
    other = `Bearer ${(await signupUser()).token}`;
});
after(closeDatabase);

test("expense routes block requests without a token (401)", async () => {
    assert.equal((await api().get("/api/expenses")).status, 401);
    assert.equal((await api().post("/api/expenses").send({ title: "x", amount: 1, category: "Food" })).status, 401);
});

test("full CRUD for income and expense entries", async () => {
    // Create
    const income = await api().post("/api/expenses").set("Authorization", auth)
        .send({ type: "income", title: "Monthly allowance", amount: 5000, category: "Allowance" });
    assert.equal(income.status, 201);
    assert.equal(income.body.type, "income");

    const expense = await api().post("/api/expenses").set("Authorization", auth)
        .send({ title: "Lunch", amount: 120, category: "Food" });
    assert.equal(expense.status, 201);
    assert.equal(expense.body.type, "expense", "type defaults to expense");

    // Read
    const list = await api().get("/api/expenses").set("Authorization", auth);
    assert.equal(list.status, 200);
    assert.equal(list.body.length, 2);

    const onlyIncome = await api().get("/api/expenses?type=income").set("Authorization", auth);
    assert.deepEqual(onlyIncome.body.map(e => e.title), ["Monthly allowance"]);

    // Update
    const updated = await api().put(`/api/expenses/${expense.body._id}`).set("Authorization", auth)
        .send({ amount: 150, title: "Lunch and juice" });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.amount, 150);

    // Delete
    const deleted = await api().delete(`/api/expenses/${expense.body._id}`).set("Authorization", auth);
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.message, "Entry deleted");

    const again = await api().delete(`/api/expenses/${expense.body._id}`).set("Authorization", auth);
    assert.equal(again.status, 404);
});

test("entries are validated (400)", async () => {
    const bad = [
        { title: "", amount: 10, category: "Food" },
        { title: "Zero", amount: 0, category: "Food" },
        { title: "Text amount", amount: "abc", category: "Food" },
        { title: "Wrong type", type: "gift", amount: 10, category: "Food" },
        { title: "Category from the other type", type: "income", amount: 10, category: "Food" }
    ];
    for (const body of bad) {
        const res = await api().post("/api/expenses").set("Authorization", auth).send(body);
        assert.equal(res.status, 400, JSON.stringify(body));
        assert.ok(res.body.message);
    }

    assert.equal((await api().delete("/api/expenses/123").set("Authorization", auth)).status, 400);
});

test("users only see and change their own entries (404 for others)", async () => {
    const mine = await api().post("/api/expenses").set("Authorization", auth)
        .send({ title: "Books", amount: 300, category: "Study", user: "000000000000000000000000" });

    const theirs = await api().get("/api/expenses").set("Authorization", other);
    assert.equal(theirs.body.length, 0);

    assert.equal((await api().put(`/api/expenses/${mine.body._id}`).set("Authorization", other).send({ amount: 1 })).status, 404);
    assert.equal((await api().delete(`/api/expenses/${mine.body._id}`).set("Authorization", other)).status, 404);
});
