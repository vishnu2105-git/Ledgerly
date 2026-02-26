import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

/* =========================
   REGISTER
========================= */
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists)
    return res.status(400).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword
  });

  res.json({
    token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d"
    })
  });
});

/* =========================
   LOGIN
========================= */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Please enter all fields" });

  const user = await User.findOne({ email });
  if (!user)
    return res.status(400).json({ message: "User not registered" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch)
    return res.status(400).json({ message: "Incorrect password" });

  res.json({
    token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d"
    })
  });
});

/* =========================
   GET CURRENT USER  ✅ NEW
========================= */
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user).select("-password");

    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* =========================
   UPDATE SALARY
========================= */
router.put("/salary", protect, async (req, res) => {
  const { salary } = req.body;

  try {
    const user = await User.findById(req.user);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    user.monthlySalary = salary;
    await user.save();

    res.json({ message: "Salary updated", salary });
  } catch (err) {
    res.status(500).json({ message: "Failed to update salary" });
  }
});

export default router;