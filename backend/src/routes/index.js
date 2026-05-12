const express = require("express");
const router = express.Router();

// Routes
const authRoutes = require("./auth");
const expenseRoutes = require("./expenses");
const budgetRoutes = require("./budgets");
const categoryRoutes = require("./categories");
const earningRoutes = require("./earnings");
const summaryRoutes = require("./summary"); // ✅ NEW

// Route Mounting
router.use("/auth", authRoutes);
router.use("/expenses", expenseRoutes);
router.use("/budgets", budgetRoutes);
router.use("/categories", categoryRoutes);
router.use("/earnings", earningRoutes);
router.use("/summary", summaryRoutes); // ✅ NEW

module.exports = router;

