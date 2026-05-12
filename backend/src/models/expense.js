const mongoose = require("mongoose");
const paginate = require("mongoose-paginate-v2");

const expenseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    date: {
        type: String,
        required: true,
    },
    notes: {
        type: String,
        required: true,
    },
    month: { type: String, required: true },
    author: {
        type: mongoose.Schema.ObjectId,
        ref: "User",
        required: true
    },
    category: {
        type: mongoose.Schema.ObjectId,
        ref: "Category"
    }
});

expenseSchema.plugin(paginate);

module.exports = mongoose.model("Expense", expenseSchema);
