const express = require("express");
const { listTasks, createTask, updateTask, deleteTask, clearCompleted } = require("../controllers/taskController");
const { protect } = require("../middleware/auth");
const validateId = require("../middleware/validateId");

const router = express.Router();

router.use(protect);

router.route("/")
    .get(listTasks)
    .post(createTask);

// Before "/:id" so "completed" isn't read as an id
router.delete("/completed", clearCompleted);

router.route("/:id")
    .all(validateId)
    .put(updateTask)
    .patch(updateTask)
    .delete(deleteTask);

module.exports = router;
