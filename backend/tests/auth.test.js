const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { api, resetDatabase, closeDatabase, signupUser } = require("./helpers");

before(resetDatabase);
after(closeDatabase);

test("signup creates a user and returns a token (201)", async () => {
    const res = await api().post("/api/auth/signup")
        .send({ name: "Sarah", email: "Sarah@Example.com", password: "secret123" });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, "sarah@example.com");
    assert.equal(res.body.user.password, undefined, "password hash must never be sent");
});

test("signup with an email that is already used (409)", async () => {
    const res = await api().post("/api/auth/signup")
        .send({ name: "Again", email: "sarah@example.com", password: "secret123" });

    assert.equal(res.status, 409);
    assert.match(res.body.message, /already in use/);
});

test("signup validates the fields (400)", async () => {
    const cases = [
        [{ email: "a@b.co", password: "secret123" }, /Name is required/],
        [{ name: "A", password: "secret123" }, /Email is required/],
        [{ name: "A", email: "not-an-email", password: "secret123" }, /valid email/],
        [{ name: "A", email: "a@b.co", password: "123" }, /at least 6 characters/]
    ];
    for (const [body, message] of cases) {
        const res = await api().post("/api/auth/signup").send(body);
        assert.equal(res.status, 400);
        assert.match(res.body.message, message);
    }
});

test("login returns a JWT (200)", async () => {
    const res = await api().post("/api/auth/login").send({ email: "sarah@example.com", password: "secret123" });
    assert.equal(res.status, 200);
    assert.equal(res.body.token.split(".").length, 3);
});

test("login with a wrong password (401) or unknown email (404)", async () => {
    const wrong = await api().post("/api/auth/login").send({ email: "sarah@example.com", password: "nope-nope" });
    assert.equal(wrong.status, 401);
    assert.match(wrong.body.message, /Incorrect password/);

    const missing = await api().post("/api/auth/login").send({ email: "nobody@example.com", password: "secret123" });
    assert.equal(missing.status, 404);
    assert.match(missing.body.message, /No account found/);
});

test("GET /api/auth/me needs a valid token (401) and returns the user (200)", async () => {
    assert.equal((await api().get("/api/auth/me")).status, 401);
    assert.equal((await api().get("/api/auth/me").set("Authorization", "Bearer bad.token.here")).status, 401);

    const { token } = await signupUser({ name: "Me Test" });
    const res = await api().get("/api/auth/me").set("Authorization", `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.name, "Me Test");
});

test("health check reports the database as connected (200)", async () => {
    const res = await api().get("/api/health");

    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: "ok", database: "connected" });
});
