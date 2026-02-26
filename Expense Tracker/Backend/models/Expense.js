import mongoose from "mongoose";

const expenseSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    title: String,
    amount: Number,
    category: String,
    date: { type: Date, default: Date.now },
    month: Number,
    year: Number
  },
  { timestamps: true }
);

export default mongoose.model("Expense", expenseSchema);