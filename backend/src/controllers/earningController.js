const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, query, validationResult } = require("express-validator");

const Earning = require("../models/earning");

const earningValidator = () => {
  return [
    body("amount")
      .notEmpty().withMessage("Amount is required")
      .isNumeric().withMessage("Amount must be a number"),

    body("month")
      .notEmpty().withMessage("Month is required")
      .matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage("Month must be in YYYY-MM format")
  ];
};

// ✅ GET /api/earnings?month=optional
exports.list = [
  query("month")
    .optional()
    .matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage("Invalid month format"),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const filters = { user: req.user.user_id };
    if (req.query.month) filters.month = req.query.month;

    const earnings = await Earning.find(filters).sort({ month: 1 }).lean();
    res.status(200).json(earnings);
  })
];

// ✅ GET /api/earnings/:id
exports.detail = asyncHandler(async (req, res) => {
  const earning = await Earning.findById(req.params.id);
  if (!earning) return res.status(204).json({ error: "Earning not found" });

  if (earning.user != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  res.json(earning);
});

// ✅ POST /api/earnings
exports.create = [
  earningValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const earning = new Earning({
      amount: req.body.amount,
      month: req.body.month,
      user: req.user.user_id
    });

    await earning.save();
    res.status(201).json(earning);
  })
];

// ✅ PUT /api/earnings/:id
exports.update = [
  earningValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const earning = await Earning.findById(req.params.id);
    if (!earning) return res.status(204).json({ error: "Earning not found" });

    if (earning.user != req.user.user_id && !req.user.is_admin) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const updatedEarning = await Earning.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          amount: req.body.amount,
          month: req.body.month
        }
      },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedEarning);
  })
];

// ✅ DELETE /api/earnings/:id
exports.delete = asyncHandler(async (req, res) => {
  const earning = await Earning.findById(req.params.id);
  if (!earning) return res.status(204).json({ error: "Earning not found" });

  if (earning.user != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await Earning.findByIdAndDelete(req.params.id);
  res.status(200).json({ message: "Earning deleted successfully" });
});

exports.earningValidator = earningValidator;
