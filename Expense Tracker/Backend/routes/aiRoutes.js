import express from "express";
import axios from "axios";
import protect from "../middleware/authMiddleware.js";
import Expense from "../models/Expense.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/insights", protect, async (req, res) => {
  try {
    const userId = req.user;

    const user = await User.findById(userId);
    const expenses = await Expense.find({ user: userId });

    const totalExpense = expenses.reduce((acc, e) => acc + e.amount, 0);

    const categoryData = {};
    expenses.forEach((e) => {
      if (!categoryData[e.category]) categoryData[e.category] = 0;
      categoryData[e.category] += e.amount;
    });

    const summary = {
      salary: user.monthlySalary,
      totalExpense,
      totalTransactions: expenses.length,
      categoryData
    };

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content:
               `You are an elite financial advisor AI.

                Respond ONLY in valid JSON.

                Structure your response exactly like this:

                {
                "financial_health_score": number (0-100),
                "summary": "Short overall analysis",
                "spending_analysis": [
                    "point 1",
                    "point 2"
                ],
                "optimization_strategies": [
                    "strategy 1",
                    "strategy 2"
                ],
                "investment_recommendations": [
                    "investment 1",
                    "investment 2"
                ],
                "financial_freedom_plan": [
                    "step 1",
                    "step 2",
                    "step 3"
                ]
                }

                Be professional, actionable and strategic.
                `
          },
          {
            role: "user",
            content: `
            Analyze this user's financial summary and give intelligent financial advice:

            ${JSON.stringify(summary, null, 2)}
            `
          }
        ],
        temperature: 0.7
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROK_API_KEY}`
        }
      }
    );

     //PARSE JSON 
    const content = response.data.choices[0].message.content;

    let parsed;

    try {
      parsed = JSON.parse(content);
    } catch (err) {
      console.error("AI returned invalid JSON:", content);
      return res.status(500).json({
        message: "Invalid AI response format"
      });
    }

    //Send structured response
    res.json(parsed);
   

  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ message: "Grok AI analysis failed" });
  }
});




router.post("/chat", protect, async (req, res) => {
  try {
    const { message } = req.body;

    const user = await User.findById(req.user);
    const expenses = await Expense.find({ user: req.user });

    const totalExpense = expenses.reduce((acc, e) => acc + e.amount, 0);

    const summary = `
User salary: ₹${user.monthlySalary}
Total expenses: ₹${totalExpense}
Transactions: ${expenses.length}
    `;

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `
You are a professional financial advisor.
Always give structured, actionable advice.
Keep tone professional and helpful.
dont give generic advice, be specific to the user's financial summary.
and dont give long explanations, be concise and to the point.
give the responsed in a structured format.
            `
          },
          {
            role: "user",
            content: `
Financial Summary:
${summary}

User Question:
${message}
            `
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROK_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.json({
      reply: response.data.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "AI chat failed" });
  }
});

export default router;