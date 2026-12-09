const express = require("express");
const { listExpenses, createExpense, updateExpense, deleteExpense } = require("../controllers/expenseController");
const { protect } = require("../middleware/auth");
const validateId = require("../middleware/validateId");

const router = express.Router();

// Every route below needs a logged-in user
router.use(protect);

router.route("/")
    .get(listExpenses)
    .post(createExpense);

router.route("/:id")
    .all(validateId)
    .put(updateExpense)
    .patch(updateExpense)
    .delete(deleteExpense);

module.exports = router;
