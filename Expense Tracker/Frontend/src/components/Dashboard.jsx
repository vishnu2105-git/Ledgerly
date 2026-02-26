import { useEffect, useState } from "react";
import API from "../api";
import "./dashboard.css";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  PlusCircle,
  Receipt,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import {
 PieChart,
  Pie,
  Tooltip,
  Cell,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

function Dashboard() {
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");


  const [monthlyData, setMonthlyData] = useState([]);

  const [expenses, setExpenses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [salary, setSalary] = useState(0);
  const [message, setMessage] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [user, setUser] = useState(null);
    const [search, setSearch] = useState("");
    const [filterMonth, setFilterMonth] = useState("");
    const [filterDate, setFilterDate] = useState("");

    const [warningShown, setWarningShown] = useState(false);

    const [aiData, setAiData] = useState(null);
    const [displayedText, setDisplayedText] = useState("");
    const [aiLoading, setAiLoading] = useState(false);

    const [chatMessages, setChatMessages] = useState([]);
    const [chatInput, setChatInput] = useState("");
    const [chatLoading, setChatLoading] = useState(false);

    const [showSalaryAlert, setShowSalaryAlert] = useState(true);


  const [selectedMonth, setSelectedMonth] = useState(
    new Date().getMonth() + 1
  );
  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear()
  );

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: ""
  });

  const sendMessage = async () => {
  if (!chatInput.trim()) return;

  const newMessage = { role: "user", content: chatInput };
  setChatMessages((prev) => [...prev, newMessage]);
  setChatInput("");
  setChatLoading(true);

  try {
    const { data } = await API.post("/ai/chat", {
      message: chatInput
    });

    setChatMessages((prev) => [
      ...prev,
      { role: "assistant", content: data.reply }
    ]);

  } catch (err) {
    console.log("Chat failed");
  } finally {
    setChatLoading(false);
  }
};

const typeEffect = (text) => {
  let i = 0;
  setDisplayedText("");

  const interval = setInterval(() => {
    setDisplayedText((prev) => prev + text.charAt(i));
    i++;
    if (i >= text.length) clearInterval(interval);
  }, 15);
};

const fetchAIInsights = async () => {
  try {
    setAiLoading(true);
    const { data } = await API.get("/ai/insights");

    setAiData(data);

    // Optional typing preview
    typeEffect("Generating structured financial analysis...");
  } catch (err) {
    console.log("AI failed");
  } finally {
    setAiLoading(false);
  }
};

  const highestExpense =
  expenses.length > 0
    ? expenses.reduce((max, e) => (e.amount > max.amount ? e : max))
    : null;

const averageDailySpending =
  analytics && analytics.totalExpense > 0
    ? (analytics.totalExpense / 30).toFixed(2)
    : 0;

const recentTransactions = [...expenses]
  .sort((a, b) => new Date(b.date) - new Date(a.date))
  .slice(0, 5);


const salaryUsedPercent =
  analytics && analytics.salary > 0
    ? (analytics.totalExpense / analytics.salary) * 100
    : 0;

const isEightyPercentReached = salaryUsedPercent >= 80 && salaryUsedPercent < 100;
const isSalaryExceeded = salaryUsedPercent >= 100;



  const COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444"];


  useEffect(() => {
    setShowSalaryAlert(true);
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchExpenses();
    fetchAnalytics();
    fetchUser();
    fetchMonthlyComparison();
  }, [selectedMonth, selectedYear]);

  const fetchExpenses = async () => {
    const { data } = await API.get("/expenses");
    setExpenses(data);
  };


const fetchMonthlyComparison = async () => {
  const { data } = await API.get(
    `/expenses/monthly-comparison?year=${selectedYear}`
  );

  const formatted = data.map((item) => ({
    month: MONTHS[item._id - 1], 
    total: item.total
  }));

  setMonthlyData(formatted);
};

  const fetchUser = async () => {
  try {
    const { data } = await API.get("/auth/me");
    setUser(data);
  } catch (err) {
    console.error("Failed to fetch user");
  }
};

  const fetchAnalytics = async () => {
    const { data } = await API.get(
      `/expenses/analytics?month=${selectedMonth}&year=${selectedYear}`
    );
    setAnalytics(data);
    setSalary(data.salary);
  };

  const addExpense = async () => {
    if (!form.title || !form.amount) return;

    await API.post("/expenses", {
      ...form,
      amount: Number(form.amount)
    });

    setMessage("✅ Transaction inserted successfully!");
    setTimeout(() => setMessage(""), 3000);

    setForm({ title: "", amount: "", category: "" });
    fetchExpenses();
    fetchAnalytics();
     
  };

  const updateSalary = async () => {
    await API.put("/auth/salary", { salary: Number(salary) });
    setMessage("✅ Salary updated successfully!");
    setTimeout(() => setMessage(""), 3000);
    fetchAnalytics();
  };

  const pieData =
    analytics &&
    Object.entries(analytics.categoryData).map(([key, value]) => ({
      name: key,
      value
    }));

  const topCategory =
    pieData && pieData.length
      ? [...pieData].sort((a, b) => b.value - a.value)[0].name
      : "N/A";

  const expenseRatio =
    analytics && analytics.salary > 0
      ? ((analytics.totalExpense / analytics.salary) * 100).toFixed(1)
      : 0;

  return (
    <div className="layout">

      {/* SIDEBAR */}
      <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <h2>{collapsed ? "" : "BUDGETBUDDY"}</h2>
         <button
            className="toggle-btn-circle"
            onClick={() => setCollapsed(!collapsed)}
            >
            {collapsed ? "››" : "‹"}
        </button>
        </div>

        <ul>
          <li
            className={activeTab==="dashboard"?"active":""}
            onClick={()=>setActiveTab("dashboard")}
          >
            <LayoutDashboard size={18}/> {!collapsed && "Dashboard"}
          </li>

          <li
            className={activeTab==="add"?"active":""}
            onClick={()=>setActiveTab("add")}
          >
            <PlusCircle size={18}/> {!collapsed && "Add Expense"}
          </li>

          <li
            className={activeTab==="transactions"?"active":""}
            onClick={()=>setActiveTab("transactions")}
          >
            <Receipt size={18}/> {!collapsed && "Transactions"}
          </li>

          <li
            className={activeTab==="settings"?"active":""}
            onClick={()=>setActiveTab("settings")}
          >
            <Settings size={18}/> {!collapsed && "Settings"}
          </li>
        </ul>

        <button
          className="logout-btn"
          onClick={()=>{
            localStorage.removeItem("token");
            navigate("/");
          }}
        >
          <LogOut size={18}/> {!collapsed && "Logout"}
        </button>
      </div>

      {/* MAIN */}
      <div className="main">

        {message && <div className="success-msg">{message}</div>}

        {/* DASHBOARD TAB */}
        {activeTab==="dashboard" && analytics && (
          <>
            <h2>Overview</h2>

           {isEightyPercentReached && showSalaryAlert && (
  <div className="salary-alert">
    <div className="alert-content">
      🚨 You have used {salaryUsedPercent.toFixed(0)}% of your salary.
      Be careful with further spending.
    </div>

    <button
      className="alert-close"
      onClick={() => setShowSalaryAlert(false)}
    >
      ✕
    </button>
  </div>
)}



            {/* Month Filter */}
            <div className="month-filter-card">
              <div className="filter-group">
                <label>Month</label>
                <select
                  value={selectedMonth}
                  onChange={(e)=>setSelectedMonth(e.target.value)}
                >
                  {MONTHS.map((m,i)=>(
                    <option key={i+1} value={i+1}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Year</label>
                <input
                  type="number"
                  value={selectedYear}
                  onChange={(e)=>setSelectedYear(e.target.value)}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="stats">
              <div className="stat-card">
                <h4>Total Expense</h4>
                <p>₹ {analytics.totalExpense}</p>
              </div>

              <div className="stat-card">
                <h4>Remaining</h4>
                <p>₹ {analytics.remaining}</p>
              </div>

              <div className="stat-card">
                <h4>Savings %</h4>
                <p>{analytics.savingsPercent}%</p>
              </div>
            </div>

            {/* Extra Analytics */}
            <div className="extra-analytics">
              <div className="stat-card">
                <h4>Total Transactions</h4>
                <p>{expenses.length}</p>
              </div>

              <div className="stat-card">
                <h4>Expense Ratio</h4>
                <p>{expenseRatio}%</p>
              </div>

              <div className="stat-card">
                <h4>Top Category</h4>
                <p>{topCategory}</p>
              </div>
            </div>

            
            <div className="analytics-grid">

      {/* PIE CHART */}
    <div className="chart-card">
        <h3>Category Breakdown</h3>
        <ResponsiveContainer width="100%" height={350}>
        <PieChart>
            <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            outerRadius={120}
            >
            {pieData.map((entry, index) => (
                <Cell
                key={index}
                fill={COLORS[index % COLORS.length]}
                />
            ))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36}/>
        </PieChart>
        </ResponsiveContainer>

        <div className="insight-grid">

        <div className="stat-card">
            <h4>Highest Expense</h4>
            <p>
            {highestExpense
                ? `₹ ${highestExpense.amount} (${highestExpense.title})`
                : "No data"}
            </p>
        </div>

        <div className="stat-card">
            <h4>Average Daily Spending</h4>
            <p>₹ {averageDailySpending}</p>
        </div>

        </div>

    </div>

    {/* MONTHLY BAR CHART */}
    <div className="chart-card">
        <h3>Monthly Expense Comparison</h3>
        <ResponsiveContainer width="100%" height={350}>
        <BarChart data={monthlyData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="month" stroke="#94a3b8" />
        <YAxis stroke="#94a3b8" />
        <Tooltip formatter={(value) => `₹ ${value}`} />
        <Legend />
        <Bar
            dataKey="total"
            fill="#4646a5"
            radius={[8, 8, 0, 0]}
        />
        </BarChart>
        </ResponsiveContainer>
    </div>

    <div className="recent-card">
        <h3>Recently Added</h3>

        <table className="recent-table">
             <thead>
            <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
            </tr>
            </thead>
            <tbody>
            {recentTransactions.map((e) => (
                <tr key={e._id}>
                <td>{e.title}</td>
                <td>{e.category}</td>
                <td>{new Date(e.date).toLocaleDateString()}</td>
                <td className="amount">₹ {e.amount}</td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>

      {/* ================= AI FINANCIAL ADVISOR ================= */}

<div className="chart-card">

  <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
    <h3>AI Financial Advisor</h3>
    <button onClick={fetchAIInsights} className="ai-btn">
      Ask AI
    </button>
  </div>

  {/* Initial State */}
  {!aiData && !aiLoading && (
    <p style={{ marginTop: "20px", opacity: 0.7 }}>
      Click "Ask AI" to generate a complete financial health analysis
      and start an intelligent financial conversation.
    </p>
  )}

  {/* Loading */}
  {aiLoading && (
    <p style={{ marginTop: "20px" }}>
      Analyzing your financial profile...
    </p>
  )}

  {/* Structured AI Response */}
  {aiData && (
    <>
      <div className="ai-structured">

        <div className="health-score">
          <h2>{aiData.financial_health_score}/100</h2>
          <p>Financial Health Score</p>
        </div>

        <h4>📊 Summary</h4>
        <p>{aiData.summary}</p>

        <h4>📈 Spending Analysis</h4>
        <ul>
          {aiData.spending_analysis?.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>

        <h4>⚙ Optimization Strategies</h4>
        <ul>
          {aiData.optimization_strategies?.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>

        <h4>💰 Investment Recommendations</h4>
        <ul>
          {aiData.investment_recommendations?.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>

        <h4>🚀 Financial Freedom Plan</h4>
        <ul>
          {aiData.financial_freedom_plan?.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>

      {/* Divider */}
      <hr style={{ margin: "30px 0", borderColor: "#334155" }} />

      {/* ===== CHAT SECTION (ONLY AFTER AI REPORT) ===== */}
      <h4 style={{marginBottom:"15px"}}>Continue Conversation</h4>

      <div className="chat-window">

        {chatMessages.length === 0 && (
          <div className="ai-msg">
            I’ve analyzed your finances. Ask me anything about improving them.
          </div>
        )}

        {chatMessages.map((msg, index) => (
          <div
            key={index}
            className={`chat-message ${
              msg.role === "user" ? "user-msg" : "ai-msg"
            }`}
          >
            {msg.content}
          </div>
        ))}

        {chatLoading && (
          <div className="ai-msg">AI is typing...</div>
        )}

      </div>

      <div className="chat-input">
        <input
          type="text"
          placeholder="Ask follow-up questions..."
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>

    </>
  )}

</div>
    


    
    </div>
            


          </>
        )}

        {/* ADD EXPENSE */}
        {activeTab==="add" && (
        <>
          <div className="add-card">
            <h2>Add Expense</h2>
            <input
              placeholder="Title"
              value={form.title}
              onChange={(e)=>setForm({...form,title:e.target.value})}
            />
            <input
              type="number"
              placeholder="Amount"
              value={form.amount}
              onChange={(e)=>setForm({...form,amount:e.target.value})}
            />
            <input
              placeholder="Category"
              value={form.category}
              onChange={(e)=>setForm({...form,category:e.target.value})}
            />
            <button onClick={addExpense}>Add Expense</button>
          </div>

        <div className="recent-card">
        <h3>Recently Added</h3>

        <table className="recent-table">
             <thead>
            <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
            </tr>
            </thead>
            <tbody>
            {recentTransactions.map((e) => (
                <tr key={e._id}>
                <td>{e.title}</td>
                <td>{e.category}</td>
                <td>{new Date(e.date).toLocaleDateString()}</td>
                <td className="amount">₹ {e.amount}</td>
                </tr>
            ))}
            </tbody>
        </table>
        </div>

        </>
        )}

        {/* TRANSACTIONS */}
        {activeTab === "transactions" && (
    <>
        <h2>Transactions</h2>

        {/* FILTER SECTION */}
        <div className="transaction-filters">
        <input
            type="text"
            placeholder="Search by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
        />

        <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
        >
            <option value="">All Months</option>
            {MONTHS.map((m, i) => (
            <option key={i} value={i + 1}>
                {m}
            </option>
            ))}
        </select>

        <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
        />
        </div>

        {/* TRANSACTION LIST */}
        {expenses
        .filter((e) => {
            const matchesSearch =
            e.title.toLowerCase().includes(search.toLowerCase()) ||
            e.category.toLowerCase().includes(search.toLowerCase());

            const matchesMonth = filterMonth
            ? new Date(e.date).getMonth() + 1 === Number(filterMonth)
            : true;

            const matchesDate = filterDate
            ? new Date(e.date).toISOString().slice(0, 10) === filterDate
            : true;

            return matchesSearch && matchesMonth && matchesDate;
        })
        .map((e) => (
            <div key={e._id} className="transaction-card">
            <div>
                <h4>{e.title}</h4>
                <p>{e.category}</p>
            </div>

            <div className="transaction-actions">
                <span>₹ {e.amount}</span>

                <button
                className="view-btn"
                onClick={() => setSelectedTransaction(e)}
                >
                View
                </button>

                <button
                className="delete-btn"
                onClick={async () => {
                    await API.delete(`/expenses/${e._id}`);
                    fetchExpenses();
                    fetchAnalytics();
                }}
                >
                Delete
                </button>
            </div>
            </div>
        ))}
    </>
    )}

        {/* SETTINGS */}
      {activeTab === "settings" && (
  <div className="settings-container">

    {/* PROFILE HEADER */}
    <div className="profile-header">
      <div className="avatar-large">
        {user?.name?.charAt(0)?.toUpperCase() || "U"}
      </div>

      <div className="profile-details">
        <h2>{user?.name || "User"}</h2>
        <p>{user?.email}</p>
        <span className="member-since">
          Member since{" "}
          {user?.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "-"}
        </span>
      </div>
    </div>

    {/* SETTINGS GRID */}
    <div className="settings-grid">

      {/* SALARY CARD */}
      <div className="settings-card">
        <h3>Salary Management</h3>
        <p className="salary-label">Current Salary</p>
        <h2 className="salary-value">₹ {salary}</h2>

        <input
          type="number"
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
        />

        <button onClick={updateSalary}>
          Update Salary
        </button>
      </div>

      {/* FINANCIAL SUMMARY */}
      <div className="settings-card">
        <h3>Financial Summary</h3>

        <div className="info-row">
          <span>Total Expenses</span>
          <span>₹ {analytics?.totalExpense || 0}</span>
        </div>

        <div className="info-row">
          <span>Remaining Balance</span>
          <span>₹ {analytics?.remaining || 0}</span>
        </div>

        <div className="info-row">
          <span>Savings %</span>
          <span>{analytics?.savingsPercent || 0}%</span>
        </div>
      </div>

    </div>
  </div>
)}


      </div>

      {/* TRANSACTION MODAL */}
      {selectedTransaction && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Transaction Details</h3>
            <p><strong>Title:</strong> {selectedTransaction.title}</p>
            <p><strong>Amount:</strong> ₹ {selectedTransaction.amount}</p>
            <p><strong>Category:</strong> {selectedTransaction.category}</p>
            <p><strong>Date:</strong> {new Date(selectedTransaction.date).toLocaleString()}</p>
            <p><strong>ID:</strong> {selectedTransaction._id}</p>
            <button onClick={()=>setSelectedTransaction(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;