import React, { useState, useEffect } from "react";
import { transactions } from "./data/data";
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis } from "recharts";
import "./index.css";

function App() {
  // search + role state
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("viewer");

  // theme (stored in localStorage)
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  // main transaction data
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : transactions;
  });

  // form state
  const [form, setForm] = useState({
    date: "",
    category: "",
    amount: "",
    type: "expense",
  });

  // track editing
  const [editId, setEditId] = useState(null);

  // persist transactions
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(data));
  }, [data]);

  // persist theme
  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // handle add or update
  const handleSubmit = () => {
    if (!form.date || !form.category || !form.amount) {
      alert("Please fill all fields");
      return;
    }

    if (editId) {
      // update existing
      setData((prev) =>
        prev.map((t) =>
          t.id === editId
            ? { ...form, id: editId, amount: Number(form.amount) }
            : t,
        ),
      );
      setEditId(null);
    } else {
      // add new
      const newItem = {
        ...form,
        id: Date.now(),
        amount: Number(form.amount),
      };
      setData((prev) => [newItem, ...prev]);
    }

    // reset form
    setForm({
      date: "",
      category: "",
      amount: "",
      type: "expense",
    });
  };

  // delete transaction
  const handleDelete = (id) => {
    setData((prev) => prev.filter((t) => t.id !== id));
  };

  // edit transaction
  const handleEdit = (t) => {
    setForm({
      date: t.date,
      category: t.category,
      amount: t.amount,
      type: t.type,
    });
    setEditId(t.id);
  };

  // calculations
  const income = data
    .filter((t) => t.type === "income")
    .reduce((a, b) => a + b.amount, 0);

  const expense = data
    .filter((t) => t.type === "expense")
    .reduce((a, b) => a + b.amount, 0);

  const balance = income - expense;

  const highestExpense =
    data
      .filter((t) => t.type === "expense")
      .reduce((max, t) => (t.amount > max.amount ? t : max), {
        amount: 0,
      }) || null;

  const pieData = [
    { name: "Income", value: income },
    { name: "Expense", value: expense },
  ];

  // search filter
  const filtered = data.filter((t) =>
    t.category.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className={darkMode ? "container dark" : "container"}>
      <h1>Finance Dashboard 💰</h1>

      {/* theme toggle */}
      <button className="btn" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "Light Mode ☀️" : "Dark Mode 🌙"}
      </button>

      {/* role switch */}
      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        className="dropdown"
      >
        <option value="viewer">Viewer</option>
        <option value="admin">Admin</option>
      </select>

      {/* summary cards */}
      <div className="cards">
        <div className="card">
          <p>Balance</p>
          <h2>₹{balance}</h2>
        </div>
        <div className="card">
          <p>Income</p>
          <h2 className="income">₹{income}</h2>
        </div>
        <div className="card">
          <p>Expense</p>
          <h2 className="expense">₹{expense}</h2>
        </div>
      </div>

      {/* insights */}
      <div className="insights">
        <h2>Insights</h2>
        <p>Highest Spending: {highestExpense?.category || "No expenses"}</p>
        <p>Total Expense: ₹{expense}</p>
      </div>

      {/* charts */}
      <div className="charts">
        <PieChart width={250} height={250}>
          <Pie data={pieData} dataKey="value" outerRadius={90}>
            <Cell fill="#4CAF50" />
            <Cell fill="#F44336" />
          </Pie>
        </PieChart>

        <LineChart width={350} height={250} data={data}>
          <XAxis dataKey="date" />
          <YAxis />
          <Line type="monotone" dataKey="amount" stroke="#2196F3" />
        </LineChart>
      </div>

      {/* form (admin only) */}
      {role === "admin" && (
        <div className="form">
          <h3>{editId ? "Edit Transaction" : "Add Transaction"}</h3>

          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />

          <input
            type="text"
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          />

          <input
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />

          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <button onClick={handleSubmit} className="btn">
            {editId ? "Update" : "Add"}
          </button>
        </div>
      )}

      {/* transactions */}
      <div className="transactions">
        <h2>Transactions</h2>

        <input
          type="text"
          placeholder="Search by category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search"
        />

        <div>
          {filtered.length === 0 ? (
            <p>No transactions found</p>
          ) : (
            filtered.map((t) => (
              <div key={t.id} className="transaction-item">
                <span>{t.date}</span>
                <span>{t.category}</span>
                <span>₹{t.amount}</span>
                <span className={t.type === "income" ? "income" : "expense"}>
                  {t.type}
                </span>

                {role === "admin" && (
                  <>
                    <button onClick={() => handleEdit(t)}>✏️</button>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="delete-btn"
                    >
                      ❌
                    </button>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
