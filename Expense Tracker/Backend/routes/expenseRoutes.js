import express from "express";
import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import User from "../models/User.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  const expenses = await Expense.find({ user: req.user });
  res.json(expenses);
});

router.post("/", protect, async (req, res) => {
  const { title, amount, category } = req.body;

  const today = new Date();

  const expense = await Expense.create({
    user: req.user,
    title,
    amount,
    category,
    month: today.getMonth() + 1,
    year: today.getFullYear()
  });

  res.json(expense);
});

router.delete("/:id", protect, async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});


router.get("/analytics", protect, async (req, res) => {
  const { month, year } = req.query;

  const selectedMonth = month
    ? parseInt(month)
    : new Date().getMonth() + 1;

  const selectedYear = year
    ? parseInt(year)
    : new Date().getFullYear();

  const expenses = await Expense.find({
    user: req.user,
    month: selectedMonth,
    year: selectedYear
  });

  const totalExpense = expenses.reduce((acc, e) => acc + e.amount, 0);

  const user = await User.findById(req.user);
  const salary = user.monthlySalary || 0;

  const remaining = salary - totalExpense;
  const savingsPercent =
    salary > 0 ? ((remaining / salary) * 100).toFixed(2) : 0;

  const categoryData = {};
  expenses.forEach((e) => {
    if (!categoryData[e.category]) categoryData[e.category] = 0;
    categoryData[e.category] += e.amount;
  });

  res.json({
    month: selectedMonth,
    year: selectedYear,
    salary,
    totalExpense,
    remaining,
    savingsPercent,
    categoryData,
    email: user.email
  });
});


// Monthly comparison (last 6 months)
router.get("/monthly-comparison", protect, async (req, res) => {
  const { year } = req.query;

  const selectedYear = year
    ? parseInt(year)
    : new Date().getFullYear();

  const expenses = await Expense.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(req.user),
        year: selectedYear
      }
    },
    {
      $group: {
        _id: "$month",
        total: { $sum: "$amount" }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  res.json(expenses);
});


export default router;