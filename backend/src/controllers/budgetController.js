const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, query, validationResult } = require("express-validator");

const Budget = require("../models/budget");
const { generatePaginationLinks } = require("../utils/generatePaginationLinks");

const budgetValidator = () => {
  return [
    body("title")
      .notEmpty().withMessage("Title is required")
      .isString().withMessage("Title must be a string"),

    body("amount")
      .notEmpty().withMessage("Amount is required")
      .isNumeric().withMessage("Amount must be a number"),

    body("startDate")
      .notEmpty().withMessage("Start Date is required"),

    body("endDate")
      .notEmpty().withMessage("End Date is required"),

    body("month")
      .notEmpty().withMessage("Month is required")
      .matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage("Month must be in YYYY-MM format"),

    body("category")
      .notEmpty().withMessage("Category is required")
      .custom(id => mongoose.Types.ObjectId.isValid(id)).withMessage("Invalid category ID")
  ];
};

// GET /api/budgets
exports.list = [
  query("month").optional().trim(),

  asyncHandler(async (req, res) => {
    const filters = { author: req.user.user_id };

    if (req.query.month) {
      filters.month = req.query.month;
    }

    const budgetPage = await Budget.find(filters)
      .sort({ startDate: -1 })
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
        budgetPage.totalPages,
        req.paginate.limit
      ))
      .json(budgetPage.docs);
  })
];

// GET /api/budgets/:id
exports.detail = asyncHandler(async (req, res) => {
  const budget = await Budget.findById(req.params.id).populate("category");

  if (!budget) return res.status(204).json({ error: "Budget not found" });

  if (budget.author != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  res.json(budget);
});

// POST /api/budgets
exports.create = [
  budgetValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const budget = new Budget({
      title: req.body.title,
      amount: req.body.amount,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      month: req.body.month,
      category: req.body.category?._id || req.body.category, // <-- updated here
      author: req.user.user_id
    });

    await budget.save();
    res.status(201).json(budget);
  })
];

// PUT /api/budgets/:id
exports.update = [
  budgetValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(204).json({ error: "Budget not found" });

    if (budget.author != req.user.user_id && !req.user.is_admin) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const updatedBudget = await Budget.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          title: req.body.title,
          amount: req.body.amount,
          startDate: req.body.startDate,
          endDate: req.body.endDate,
          month: req.body.month,
          category: req.body.category?._id || req.body.category  // ✅ updated line
        }
      },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedBudget);
  })
];


// DELETE /api/budgets/:id
exports.delete = asyncHandler(async (req, res) => {
  const budget = await Budget.findById(req.params.id);
  if (!budget) return res.status(204).json({ error: "Budget not found" });

  if (budget.author != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await Budget.findByIdAndDelete(req.params.id);
  res.status(200).json({ message: "Budget deleted successfully" });
});
