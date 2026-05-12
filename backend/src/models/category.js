const mongoose = require("mongoose");
const paginate = require("mongoose-paginate-v2");

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true
  }
});

// ✅ Compound index to make category name unique *per user*
categorySchema.index({ name: 1, author: 1 }, { unique: true });

categorySchema.plugin(paginate);

module.exports = mongoose.model("Category", categorySchema);

