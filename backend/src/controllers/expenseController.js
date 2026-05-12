const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, query, validationResult } = require("express-validator");

const Expense = require("../models/expense");
const { generatePaginationLinks } = require("../utils/generatePaginationLinks");

const expenseValidator = () => {
  return [
    body("title")
      .notEmpty().withMessage("Title is required")
      .isString().withMessage("Title must be a string"),

    body("amount")
      .notEmpty().withMessage("Amount is required")
      .isNumeric().withMessage("Amount must be a number"),

    body("date")
      .notEmpty().withMessage("Date is required")
      .custom(value => !isNaN(Date.parse(value))).withMessage("Invalid date format"),

    body("notes")
      .notEmpty().withMessage("Notes are required")
      .isString().withMessage("Notes must be a string"),

    body("month")
      .notEmpty().withMessage("Month is required")
      .matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage("Month must be in YYYY-MM format"),

    body("category")
      .optional()
      .custom(id => mongoose.Types.ObjectId.isValid(id)).withMessage("Invalid category ID")
  ];
};

// ✅ UPDATED: GET /api/expenses (with pagination support)
exports.list = [
  query("title").optional().trim(),
  query("month").optional().trim(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const filters = {
      ...(req.query.title && { title: new RegExp(req.query.title, "i") }),
      ...(req.query.month && { month: req.query.month })
    };

    if (!req.user.is_admin) {
      filters.author = req.user.user_id;
    }

    const expensePage = await Expense.find(filters)
      .sort({ date: -1 })
      .lean()
      .paginate({
        ...req.paginate,
        populate: { path: "category", select: "name" }
      });

    res
      .status(200)
      .links(generatePaginationLinks(
        req.originalUrl,
        req.paginate.page,
        expensePage.totalPages,
        req.paginate.limit
      ))
      .json({
        docs: expensePage.docs,
        totalPages: expensePage.totalPages,
      });
  })
];

// GET /api/expenses/:id
exports.detail = asyncHandler(async (req, res) => {
  const expense = await Expense.findById(req.params.id).populate("category");

  if (!expense) return res.status(204).json({ error: "Expense not found" });

  if (expense.author != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  res.json(expense);
});

// POST /api/expenses
exports.create = [
  expenseValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const expense = new Expense({
      title: req.body.title,
      amount: req.body.amount,
      date: req.body.date,
      notes: req.body.notes,
      month: req.body.month,
      category: req.body.category?._id || req.body.category,
      author: req.user.user_id
    });

    await expense.save();
    res.status(201).json(expense);
  })
];

// PUT /api/expenses/:id
exports.update = [
  expenseValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(204).json({ error: "Expense not found" });

    if (expense.author != req.user.user_id && !req.user.is_admin) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const updatedExpense = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          title: req.body.title,
          amount: req.body.amount,
          date: req.body.date,
          notes: req.body.notes,
          month: req.body.month,
          category: req.body.category?._id || req.body.category
        }
      },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedExpense);
  })
];

// DELETE /api/expenses/:id
exports.delete = asyncHandler(async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  if (!expense) return res.status(204).json({ error: "Expense not found" });

  if (expense.author != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await Expense.findByIdAndDelete(req.params.id);
  res.status(200).json({ message: "Expense deleted successfully" });
});
