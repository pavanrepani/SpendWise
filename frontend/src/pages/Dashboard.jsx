import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [filterType, setFilterType] = useState("all");
  const [searchCategory, setSearchCategory] = useState("");

  const [form, setForm] = useState({
    type: "expense",
    amount: "",
    category: "",
    description: "",
    date: new Date().toISOString().slice(0, 10)
  });

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });

  const fetchExpenses = async () => {
    try {
      const response = await API.get("/expenses");
      setExpenses(response.data.expenses);
    } catch (error) {
      setMessage("Could not fetch transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setForm({
      type: "expense",
      amount: "",
      category: "",
      description: "",
      date: new Date().toISOString().slice(0, 10)
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const transactionData = {
      ...form,
      amount: Number(form.amount)
    };

    try {
      if (editingId) {
        await API.patch(
          `/expenses/${editingId}`,
          transactionData
        );
        setMessage("Transaction updated successfully!");
      } else {
        await API.post("/expenses", transactionData);
        setMessage("Transaction added successfully!");
      }

      resetForm();
      await fetchExpenses();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong"
      );
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);

    setForm({
      type: item.type,
      amount: item.amount,
      category: item.category,
      description: item.description || "",
      date: new Date(item.date).toISOString().slice(0, 10)
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) {
      return;
    }

    try {
      await API.delete(`/expenses/${id}`);

      if (editingId === id) resetForm();

      setMessage("Transaction deleted successfully!");
      await fetchExpenses();

    } catch (error) {
      setMessage("Failed to delete transaction");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const income = expenses
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const totalExpense = expenses
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const balance = income - totalExpense;

  const filteredExpenses = expenses.filter((item) => {
    const matchesType =
      filterType === "all" || item.type === filterType;

    const matchesCategory = item.category
      .toLowerCase()
      .includes(searchCategory.toLowerCase().trim());

    return matchesType && matchesCategory;
  });

  return (
    <main className="dashboard">

      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">PERSONAL FINANCE MANAGER</p>
          <h1>Dashboard</h1>
          <p className="subtitle">Track your money. Make smarter decisions.</p>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Summary cards */}
      <div className="summary">

        <div className="summary-card income-card">
          <div className="card-label">Total Income</div>
          <div className="card-value">
            ₹{formatCurrency(income)}
          </div>
          <span className="card-icon">↗</span>
        </div>

        <div className="summary-card expense-card">
          <div className="card-label">Total Expenses</div>
          <div className="card-value">
            ₹{formatCurrency(totalExpense)}
          </div>
          <span className="card-icon">↘</span>
        </div>

        <div className="summary-card balance-card">
          <div className="card-label">Available Balance</div>
          <div className="card-value">
            ₹{formatCurrency(balance)}
          </div>
          <span className="card-icon">₹</span>
        </div>

      </div>

      {/* Transaction form */}
      <section className="panel">

        <div className="section-heading">
          <div>
            <p className="eyebrow">TRANSACTION MANAGEMENT</p>
            <h2>{editingId ? "Edit Transaction" : "Add Transaction"}</h2>
          </div>
        </div>

        <form className="transaction-form" onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Transaction Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label>Amount (₹)</label>
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <input
              name="category"
              placeholder={
                form.type === "income"
                  ? "Salary, Freelance, Business..."
                  : "Food, Travel, Shopping..."
              }
              value={form.category}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              name="description"
              placeholder="Optional description"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Date</label>
            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="primary-button">
              {editingId ? "Update Transaction" : "Add Transaction"}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>

        </form>

        {message && <p className="status-message">{message}</p>}

      </section>

      {/* Transaction history */}
      <section className="panel">

        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR FINANCIAL ACTIVITY</p>
            <h2>Transaction History</h2>
          </div>

          <span className="transaction-count">
            {filteredExpenses.length} transactions
          </span>
        </div>

        <div className="filters">

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Transactions</option>
            <option value="income">Income Only</option>
            <option value="expense">Expenses Only</option>
          </select>

          <input
            type="text"
            placeholder="Search by category..."
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value)}
          />

        </div>

        {loading ? (
          <p className="empty-state">Loading transactions...</p>
        ) : filteredExpenses.length === 0 ? (
          <p className="empty-state">No matching transactions found.</p>
        ) : (
          <div className="transaction-list">

            {filteredExpenses.map((item) => (
              <div className="transaction" key={item._id}>

                <div className="transaction-info">
                  <div className={`transaction-symbol ${item.type}`}>
                    {item.type === "income" ? "+" : "−"}
                  </div>

                  <div>
                    <strong>{item.category}</strong>
                    <p>{item.description || "No description"}</p>
                    <small>
                      {new Date(item.date).toLocaleDateString("en-IN")}
                    </small>
                  </div>
                </div>

                <div className="transaction-actions">
                  <strong className={item.type}>
                    {item.type === "income" ? "+" : "-"}₹
                    {formatCurrency(item.amount)}
                  </strong>

                  <button
                    className="edit-button"
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(item._id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}

      </section>

      <footer className="footer">
        SpendWise © 2026 · Manage your money wisely.
      </footer>

    </main>
  );
}

export default Dashboard;