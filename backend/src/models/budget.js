const mongoose = require("mongoose");
const paginate = require("mongoose-paginate-v2");

const budgetSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  startDate: {
    type: String,
    required: true
  },
  endDate: {
    type: String,
    required: true
  },
  month: { type: String, required: true }, // e.g., "2025-01"
  category: { type: mongoose.Schema.ObjectId, ref: "Category", required: true },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true
  }
});

budgetSchema.plugin(paginate);

module.exports = mongoose.model("Budget", budgetSchema);

