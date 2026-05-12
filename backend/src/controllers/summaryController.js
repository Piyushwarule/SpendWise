const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Expense = require("../models/expense");
const Budget = require("../models/budget");
const Earning = require("../models/earning");

const ObjectId = mongoose.Types.ObjectId;

// GET /api/summary?month=YYYY-MM
exports.getMonthlySummary = asyncHandler(async (req, res) => {
  const userId = req.user.user_id;
  const month = req.query.month;

  if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return res.status(400).json({ error: "Valid month (YYYY-MM) is required" });
  }

  // Total Earnings
  const earnings = await Earning.find({ user: userId, month });
  const totalEarning = earnings.reduce((sum, e) => sum + e.amount, 0);

  // Total Expenses
  const expenses = await Expense.find({ author: userId, month });
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Expense by Category
  const expenseByCategory = await Expense.aggregate([
    {
      $match: {
        author: new ObjectId(userId),
        month: month
      }
    },
    {
      $group: {
        _id: "$category",
        total: { $sum: "$amount" }
      }
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category"
      }
    },
    { $unwind: "$category" },
    {
      $project: {
        _id: 0,
        category: "$category.name",
        total: 1
      }
    }
  ]);

  // Budget by Category
  const budgetByCategory = await Budget.aggregate([
    {
      $match: {
        author: new ObjectId(userId),
        month: month
      }
    },
    {
      $group: {
        _id: "$category",
        total: { $sum: "$amount" }
      }
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category"
      }
    },
    { $unwind: "$category" },
    {
      $project: {
        _id: 0,
        category: "$category.name",
        total: 1
      }
    }
  ]);

  res.status(200).json({
    totalEarning,
    totalExpense,
    expenseByCategory,
    budgetByCategory
  });
});
