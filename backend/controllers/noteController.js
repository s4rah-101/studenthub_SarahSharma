const Note = require("../models/Note");
const httpError = require("../utils/httpError");

async function findOwn(req) {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) throw httpError(404, "Note not found.");
    return note;
}

// GET /api/notes   200 [notes], newest first
async function listNotes(req, res) {
    const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(notes);
}

// POST /api/notes   { title?, body?, createdAt? }   201  |  400
async function createNote(req, res) {
    const { title, body, createdAt } = req.body ?? {};
    const note = new Note({ user: req.user._id, title, body });
    if (createdAt && !Number.isNaN(Date.parse(createdAt))) note.createdAt = new Date(createdAt);

    await note.save();
    res.status(201).json(note);
}

// PUT /api/notes/:id   { title?, body? }   200  |  400  |  404
async function updateNote(req, res) {
    const note = await findOwn(req);
    const { title, body } = req.body ?? {};
    if (title !== undefined) note.title = title;
    if (body !== undefined) note.body = body;

    await note.save();
    res.json(note);
}

// DELETE /api/notes/:id   200 { message, id }  |  404
async function deleteNote(req, res) {
    const note = await findOwn(req);
    await note.deleteOne();
    res.json({ message: "Note deleted", id: note._id });
}

module.exports = { listNotes, createNote, updateNote, deleteNote };
