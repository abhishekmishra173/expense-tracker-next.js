"use client";

import { useState, useEffect, useRef } from "react";
import {
  PlusCircle,
  Trash2,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Edit2,
  Download,
  Upload,
  PieChart as ChartIcon,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

export default function ExpenseTracker() {
  // --- State Management ---
  const [transactions, setTransactions] = useState([]);
  const [formData, setFormData] = useState({
    type: "expense",
    date: "",
    description: "",
    category: "Food",
    amount: "",
  });
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date-desc"); // New State for Sorting
  const [isMounted, setIsMounted] = useState(false);

  const fileInputRef = useRef(null);
  const categories = [
    "Food",
    "Transportation",
    "Entertainment",
    "Housing",
    "Salary",
    "Utilities",
    "Other",
  ];

  // Theme Colors
  const COLORS = [
    "#E445FF",
    "#A855F7",
    "#3B82F6",
    "#10B981",
    "#F59E0B",
    "#EF4444",
    "#6B7280",
  ];

  // --- Persistence ---
  useEffect(() => {
    setIsMounted(true);
    const savedTransactions = JSON.parse(localStorage.getItem("transactions"));
    if (savedTransactions) {
      setTransactions(savedTransactions);
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("transactions", JSON.stringify(transactions));
    }
  }, [transactions, isMounted]);

  // --- Calculations ---
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, curr) => acc + parseFloat(curr.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, curr) => acc + parseFloat(curr.amount), 0);

  const netIncome = totalIncome - totalExpense;

  // --- Data Visualization Data ---
  const expensesByCategory = categories
    .map((cat) => {
      const amount = transactions
        .filter((t) => t.type === "expense" && t.category === cat)
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      return { name: cat, value: amount };
    })
    .filter((item) => item.value > 0);

  // --- Handlers ---
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addOrUpdateTransaction = (e) => {
    e.preventDefault();

    if (!formData.date || !formData.description || !formData.amount) {
      setError("Please fill out all fields.");
      return;
    }
    if (parseFloat(formData.amount) <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    setError("");

    const transactionData = {
      ...formData,
      id: editingId || Date.now(),
      amount: parseFloat(formData.amount),
    };

    if (editingId) {
      setTransactions(
        transactions.map((t) => (t.id === editingId ? transactionData : t)),
      );
      setEditingId(null);
    } else {
      setTransactions([transactionData, ...transactions]);
    }

    setFormData({ ...formData, date: "", description: "", amount: "" });
  };

  const handleEdit = (transaction) => {
    setFormData(transaction);
    setEditingId(transaction.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  // --- Export / Import ---
  const exportData = () => {
    const dataStr = JSON.stringify(transactions);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expense_tracker_data.json";
    link.click();
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedTransactions = JSON.parse(event.target.result);
          if (Array.isArray(importedTransactions)) {
            setTransactions(importedTransactions);
            setError("");
          } else {
            setError("Invalid file format.");
          }
        } catch (err) {
          setError("Error reading file.");
        }
      };
      reader.readAsText(file);
    }
  };

  // --- Filtering & Sorting ---
  const filteredAndSortedTransactions = transactions
    .filter((t) => filterCategory === "All" || t.category === filterCategory)
    .sort((a, b) => {
      if (sortBy === "date-desc") return new Date(b.date) - new Date(a.date);
      if (sortBy === "date-asc") return new Date(a.date) - new Date(b.date);
      if (sortBy === "amount-desc") return b.amount - a.amount;
      if (sortBy === "amount-asc") return a.amount - b.amount;
      return 0;
    });

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-[#141418] text-gray-200 p-4 md:p-8 font-sans transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header & Actions */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in-down">
          <div className="text-center md:text-left space-y-1">
            <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#E445FF] to-blue-500 tracking-tight">
              Expense Tracker
            </h1>
            <p className="text-gray-400 font-medium tracking-wide">
              Financial control, redefined.
            </p>
          </div>

          <div className="flex gap-3">
            <input
              type="file"
              accept=".json"
              className="hidden"
              ref={fileInputRef}
              onChange={importData}
            />
            <button
              onClick={() => fileInputRef.current.click()}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-all hover:scale-105"
            >
              <Upload size={18} /> Import
            </button>
            <button
              onClick={exportData}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-[#E445FF] rounded-lg transition-all hover:scale-105 border border-[#E445FF]/30"
            >
              <Download size={18} /> Export
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-800 flex items-center space-x-4 hover:border-gray-700 transition-all duration-300 hover:-translate-y-1">
            <div className="p-3 bg-green-500/10 text-green-400 rounded-full">
              <TrendingUp size={28} />
            </div>
            <div>
              <p className="text-sm text-gray-400 font-medium">Total Income</p>
              <p className="text-2xl font-bold text-white flex items-center">
                <IndianRupee size={20} className="mr-1" />
                {totalIncome.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-800 flex items-center space-x-4 hover:border-gray-700 transition-all duration-300 hover:-translate-y-1">
            <div className="p-3 bg-red-500/10 text-red-400 rounded-full">
              <TrendingDown size={28} />
            </div>
            <div>
              <p className="text-sm text-gray-400 font-medium">
                Total Expenses
              </p>
              <p className="text-2xl font-bold text-white flex items-center">
                <IndianRupee size={20} className="mr-1" />
                {totalExpense.toFixed(2)}
              </p>
            </div>
          </div>

          <div
            className={`p-6 rounded-2xl shadow-lg border flex items-center space-x-4 transition-all duration-300 hover:-translate-y-1 ${netIncome >= 0 ? "bg-gradient-to-br from-[#1a1a24] to-[#231a2e] border-[#E445FF]/30" : "bg-gradient-to-br from-[#2a1616] to-[#141418] border-red-500/30"}`}
          >
            <div
              className={`p-3 rounded-full ${netIncome >= 0 ? "bg-[#E445FF]/20 text-[#E445FF]" : "bg-red-500/20 text-red-400"}`}
            >
              <IndianRupee size={28} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Net Balance</p>
              <p
                className={`text-2xl font-bold flex items-center ${netIncome >= 0 ? "text-[#E445FF]" : "text-red-400"}`}
              >
                {netIncome.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-800 backdrop-blur-sm">
              <h2 className="text-xl font-bold mb-4 flex items-center text-white">
                {editingId ? (
                  <Edit2 className="mr-2 text-[#E445FF]" size={20} />
                ) : (
                  <PlusCircle className="mr-2 text-[#E445FF]" size={20} />
                )}
                {editingId ? "Edit Transaction" : "Add Transaction"}
              </h2>

              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 text-red-400 text-sm rounded-lg animate-pulse">
                  {error}
                </div>
              )}

              <form onSubmit={addOrUpdateTransaction} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full p-2.5 bg-[#141418] border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-[#E445FF] focus:border-[#E445FF] outline-none transition-all"
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full p-2.5 bg-[#141418] border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-[#E445FF] focus:border-[#E445FF] outline-none transition-all [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    name="description"
                    placeholder="e.g., Groceries"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full p-2.5 bg-[#141418] border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-[#E445FF] focus:border-[#E445FF] outline-none transition-all placeholder-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full p-2.5 bg-[#141418] border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-[#E445FF] focus:border-[#E445FF] outline-none transition-all"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">
                    Amount
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                      <IndianRupee size={16} />
                    </div>
                    <input
                      type="number"
                      name="amount"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={handleInputChange}
                      className="w-full pl-9 p-2.5 bg-[#141418] border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-[#E445FF] focus:border-[#E445FF] outline-none transition-all placeholder-gray-600"
                    />
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-[#E445FF] hover:bg-[#c93ae0] text-[#141418] font-black tracking-wide rounded-lg shadow-[0_0_10px_rgba(228,69,255,0.2)] hover:shadow-[0_0_20px_rgba(228,69,255,0.5)] transition-all duration-300 transform hover:-translate-y-1 active:scale-95"
                  >
                    {editingId ? "Update" : "Add"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setFormData({
                          ...formData,
                          date: "",
                          description: "",
                          amount: "",
                        });
                      }}
                      className="px-4 py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-all"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Chart Section */}
            {expensesByCategory.length > 0 && (
              <div className="bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-800 backdrop-blur-sm">
                <h2 className="text-xl font-bold mb-4 flex items-center text-white">
                  <ChartIcon className="mr-2 text-[#E445FF]" size={20} />{" "}
                  Expense Breakdown
                </h2>
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expensesByCategory}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {expensesByCategory.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => `₹${value}`}
                        contentStyle={{
                          backgroundColor: "#141418",
                          borderColor: "#374151",
                          borderRadius: "8px",
                          color: "#fff",
                        }}
                        itemStyle={{ color: "#E445FF" }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: "12px", color: "#9CA3AF" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Transaction History & Filters */}
          <div className="lg:col-span-2 bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-800 backdrop-blur-sm flex flex-col h-[800px]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <h2 className="text-xl font-bold text-white">
                Transaction History
              </h2>

              <div className="flex flex-wrap items-center gap-3">
                {/* Sort Dropdown */}
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-400 hidden sm:block">
                    Sort:
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="p-1.5 text-sm bg-[#141418] border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-[#E445FF] outline-none cursor-pointer"
                  >
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="amount-desc">Highest Amount</option>
                    <option value="amount-asc">Lowest Amount</option>
                  </select>
                </div>

                {/* Filter Dropdown */}
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-400 hidden sm:block">
                    Filter:
                  </label>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="p-1.5 text-sm bg-[#141418] border border-gray-700 text-white rounded-lg focus:ring-1 focus:ring-[#E445FF] outline-none cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {filteredAndSortedTransactions.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-gray-500 border-2 border-dashed border-gray-800 rounded-xl">
                <p>No transactions found. Add one to get started!</p>
              </div>
            ) : (
              <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                {filteredAndSortedTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className={`flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-gray-800 bg-[#141418] hover:border-gray-600 hover:shadow-lg transition-all duration-300 group ${editingId === transaction.id ? "ring-1 ring-[#E445FF]" : ""}`}
                  >
                    <div className="flex items-center space-x-4 mb-3 sm:mb-0 w-full sm:w-auto">
                      <div
                        className={`w-1.5 h-12 rounded-full shadow-[0_0_8px_currentColor] ${transaction.type === "income" ? "bg-green-400 text-green-400" : "bg-red-400 text-red-400"}`}
                      ></div>
                      <div>
                        <p className="font-semibold text-gray-100 text-lg">
                          {transaction.description}
                        </p>
                        <div className="flex items-center space-x-2 text-xs text-gray-400 mt-1">
                          <span className="bg-gray-800 px-2 py-0.5 rounded-md border border-gray-700">
                            {transaction.category}
                          </span>
                          <span>•</span>
                          <span>{transaction.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto space-x-4">
                      <span
                        className={`font-bold text-lg flex items-center ${transaction.type === "income" ? "text-green-400" : "text-red-400"}`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        <IndianRupee size={16} />
                        {transaction.amount.toFixed(2)}
                      </span>
                      <div className="flex space-x-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => handleEdit(transaction)}
                          className="p-2 text-gray-400 hover:text-[#E445FF] hover:bg-[#E445FF]/10 rounded-lg transition-colors"
                          aria-label="Edit transaction"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => deleteTransaction(transaction.id)}
                          className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                          aria-label="Delete transaction"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
