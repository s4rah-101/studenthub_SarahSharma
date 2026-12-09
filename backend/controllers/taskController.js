const Task = require("../models/Task");
const httpError = require("../utils/httpError");

async function findOwn(req) {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) throw httpError(404, "Task not found.");
    return task;
}

// GET /api/tasks   200 [tasks], newest first
async function listTasks(req, res) {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(tasks);
}

// POST /api/tasks   { text, completed?, createdAt? }
// createdAt lets "Undo" put a deleted task back in its old place.
// 201 created task  |  400 invalid
async function createTask(req, res) {
    const { text, completed, createdAt } = req.body ?? {};
    const task = new Task({ user: req.user._id, text, completed: Boolean(completed) });

    if (task.completed) task.completedAt = new Date();
    if (createdAt && !Number.isNaN(Date.parse(createdAt))) task.createdAt = new Date(createdAt);

    await task.save();
    res.status(201).json(task);
}

// PUT /api/tasks/:id   { text?, completed? }
// 200 updated task  |  400 invalid  |  404 not found
async function updateTask(req, res) {
    const task = await findOwn(req);
    const { text, completed } = req.body ?? {};

    if (text !== undefined) task.text = text;
    if (completed !== undefined && Boolean(completed) !== task.completed) {
        task.completed = Boolean(completed);
        task.completedAt = task.completed ? new Date() : null;
    }

    await task.save();
    res.json(task);
}

// DELETE /api/tasks/:id   200 { message, id }  |  404 not found
async function deleteTask(req, res) {
    const task = await findOwn(req);
    await task.deleteOne();
    res.json({ message: "Task deleted", id: task._id });
}

// DELETE /api/tasks/completed   200 { message, deleted }
async function clearCompleted(req, res) {
    const result = await Task.deleteMany({ user: req.user._id, completed: true });
    res.json({ message: "Completed tasks cleared", deleted: result.deletedCount });
}

module.exports = { listTasks, createTask, updateTask, deleteTask, clearCompleted };
