const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
} = require("../controllers/expenseController");

router.use(protect);

router.post("/", addExpense);
router.get("/", getExpenses);
router.patch("/:id", updateExpense);
router.delete("/:id", deleteExpense);

module.exports = router;