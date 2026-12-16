require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 5000;
// Middleware
app.use(express.json());


const allowedOrigins = [
    "http://localhost:5173",
    process.env.CLIENT_URL
  ].filter(Boolean);
  
  app.use(cors({
    origin: allowedOrigins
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