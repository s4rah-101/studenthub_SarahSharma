const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { api, resetDatabase, closeDatabase, signupUser } = require("./helpers");

let auth;

before(async () => {
    await resetDatabase();
    auth = `Bearer ${(await signupUser()).token}`;
});
after(closeDatabase);

test("tasks: create, tick off, edit, delete and clear completed", async () => {
    assert.equal((await api().get("/api/tasks")).status, 401);

    const a = await api().post("/api/tasks").set("Authorization", auth).send({ text: "Finish DBMS assignment" });
    const b = await api().post("/api/tasks").set("Authorization", auth).send({ text: "Book library slot" });
    assert.equal(a.status, 201);
    assert.equal(a.body.completed, false);

    const done = await api().put(`/api/tasks/${a.body._id}`).set("Authorization", auth).send({ completed: true });
    assert.equal(done.status, 200);
    assert.ok(done.body.completedAt, "completedAt is set when a task is ticked off");

    const edited = await api().put(`/api/tasks/${b.body._id}`).set("Authorization", auth).send({ text: "Book a library slot" });
    assert.equal(edited.body.text, "Book a library slot");

    assert.equal((await api().post("/api/tasks").set("Authorization", auth).send({ text: "  " })).status, 400);

    const cleared = await api().delete("/api/tasks/completed").set("Authorization", auth);
    assert.equal(cleared.status, 200);
    assert.equal(cleared.body.deleted, 1);

    const list = await api().get("/api/tasks").set("Authorization", auth);
    assert.deepEqual(list.body.map(t => t.text), ["Book a library slot"]);

    assert.equal((await api().delete(`/api/tasks/${b.body._id}`).set("Authorization", auth)).status, 200);
    assert.equal((await api().delete(`/api/tasks/${b.body._id}`).set("Authorization", auth)).status, 404);
});

test("tasks: undo restores the original position (createdAt)", async () => {
    const old = new Date("2026-07-01T10:00:00Z").toISOString();
    const res = await api().post("/api/tasks").set("Authorization", auth).send({ text: "Restored", createdAt: old });
    assert.equal(res.status, 201);
    assert.equal(res.body.createdAt, old);
});

test("notes: create, edit and delete", async () => {
    const note = await api().post("/api/notes").set("Authorization", auth).send({ title: "Exam", body: "Physics on Friday" });
    assert.equal(note.status, 201);

    assert.equal((await api().post("/api/notes").set("Authorization", auth).send({ title: "", body: "" })).status, 400);

    const edited = await api().put(`/api/notes/${note.body._id}`).set("Authorization", auth).send({ body: "Physics on Monday" });
    assert.equal(edited.status, 200);
    assert.equal(edited.body.body, "Physics on Monday");

    assert.equal((await api().get("/api/notes").set("Authorization", auth)).body.length, 1);
    assert.equal((await api().delete(`/api/notes/${note.body._id}`).set("Authorization", auth)).status, 200);
});

test("unknown routes give 404 JSON", async () => {
    const res = await api().get("/api/nothing-here");
    assert.equal(res.status, 404);
    assert.match(res.body.message, /Route not found/);
});
