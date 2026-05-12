const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const { body, query, validationResult } = require("express-validator");

const Category = require("../models/category");
const { generatePaginationLinks } = require("../utils/generatePaginationLinks");

const categoryValidator = () => {
  return [
    body("name")
      .notEmpty().withMessage("Category name is required")
      .isString().withMessage("Name must be a string"),

    body("description")
      .optional()
      .isString().withMessage("Description must be a string")
  ];
};

// GET /api/categories
exports.list = [
  query("name").optional().trim(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const name = req.query.name || "";

    const filters = req.user.is_admin
      ? { name: new RegExp(name, "i") }
      : { name: new RegExp(name, "i"), author: req.user.user_id };

    const categoryPage = await Category.paginate(filters, {
      ...req.paginate,
      sort: { name: 1 }
    });

    res
      .status(200)
      .links(generatePaginationLinks(
        req.originalUrl,
        req.paginate.page,
        categoryPage.totalPages,
        req.paginate.limit
      ))
      .json(categoryPage.docs);
  })
];

// GET /api/categories/:id
exports.detail = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) return res.status(204).json({ error: "Category not found" });

  if (category.author != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  res.json(category);
});

// POST /api/categories
exports.create = [
  categoryValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const category = new Category({
      name: req.body.name,
      description: req.body.description,
      author: req.user.user_id
    });

    await category.save();
    res.status(201).json(category);
  })
];

// PUT /api/categories/:id
exports.update = [
  categoryValidator(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const category = await Category.findById(req.params.id);
    if (!category) return res.status(204).json({ error: "Category not found" });

    if (category.author != req.user.user_id && !req.user.is_admin) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: req.body.name,
          description: req.body.description
        }
      },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedCategory);
  })
];

// DELETE /api/categories/:id
exports.delete = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(204).json({ error: "Category not found" });

  if (category.author != req.user.user_id && !req.user.is_admin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await Category.findByIdAndDelete(req.params.id);
  res.status(200).json({ message: "Category deleted successfully" });
});
