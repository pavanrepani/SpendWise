require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const app = express();
const PORT = 5000;

// Middleware
app.use(express.json());

app.use(cors({
    origin: "http://localhost:5173"
}));

// Import routes
const expenseRoutes = require("./routes/expenseRoutes");
const authRoutes = require("./routes/authRoutes");

// Connect routes
app.use("/api/expenses", expenseRoutes);
app.use("/api/auth", authRoutes);

// Connect database first, then start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`SpendWise server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();