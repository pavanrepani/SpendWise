
const Expense = require("../models/Expense");


const addExpense = async (req, res) => {
    try {
        const { type, amount, category, description, date } = req.body;

        const userId = req.user.id;
        // Check required fields
        if (!userId || !type || amount === undefined || !category) {
            return res.status(400).json({
                message: "Required fields are missing"
            });
        }

        // Validate amount
        if (
            typeof amount !== "number" ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return res.status(400).json({
                message: "Amount must be a positive number"
            });
        }

        // Validate transaction type
        if (!["income", "expense"].includes(type)) {
            return res.status(400).json({
                message: "Type must be income or expense"
            });
        }

        // Validate category
        if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
                message: "Category cannot be empty"
            });
        }

        const expense = await Expense.create({
            userId,
            type,
            amount,
            category,
            description,
            date
        });

        return res.status(201).json({
            message: "Expense saved successfully",
            expense
        });

    } catch (error) {
        if (error.name === "ValidationError" ||
            error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }
    
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getExpenses = async (req, res) => {
    try {
        const { category, type, startDate, endDate } = req.query;

        const filter = {};

        if (category) {
            filter.category = category;
        }

        if (type) {
            filter.type = type;
        }

        if (startDate || endDate) {
            filter.date = {};

            if (startDate) {
                filter.date.$gte = new Date(startDate);
            }

            if (endDate) {
                const nextDay = new Date(endDate);
                nextDay.setDate(nextDay.getDate() + 1);

                filter.date.$lt = nextDay;
            }
        }

        filter.userId = req.user.id;

        const expenses = await Expense.find(filter);

        res.status(200).json({
            message: "Expenses fetched successfully",
            expenses
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch expenses",
            error: error.message
        });
    }
};


const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;


        const { type, amount, category, description, date } = req.body;

        const updates = { type, amount, category, description, date };

        Object.keys(updates).forEach(key => {
            if (updates[key] === undefined) {
                delete updates[key];
            }
        });

        const updatedExpense = await Expense.findOneAndUpdate(
            { _id: id, userId: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense updated successfully",
            expense: updatedExpense
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update expense",
            error: error.message
        });
    }
};


const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedExpense = await Expense.findOneAndDelete({
            _id: id,
            userId: req.user.id
        });
        
        if (!deletedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully",
            expense: deletedExpense
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to delete expense",
            error: error.message
        });
    }
};


module.exports = {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
};