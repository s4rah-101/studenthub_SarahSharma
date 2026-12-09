const express = require("express");
const { listNotes, createNote, updateNote, deleteNote } = require("../controllers/noteController");
const { protect } = require("../middleware/auth");
const validateId = require("../middleware/validateId");

const router = express.Router();

router.use(protect);

router.route("/")
    .get(listNotes)
    .post(createNote);

router.route("/:id")
    .all(validateId)
    .put(updateNote)
    .patch(updateNote)
    .delete(deleteNote);

module.exports = router;
