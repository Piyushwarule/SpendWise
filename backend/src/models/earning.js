const mongoose = require("mongoose");

const earningSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  month: {
    type: String, // Format: "2025-01"
    required: true
  }
});

module.exports = mongoose.model("Earning", earningSchema);