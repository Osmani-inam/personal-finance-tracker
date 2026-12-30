const API_BASE = "/api/transactions";
let categoryChart, trendChart, currentType = "EXPENSE", editingId = null;

if (localStorage.getItem("finance_theme") === "dark") document.body.classList.add("dark");

function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("finance_theme", document.body.classList.contains("dark") ? "dark" : "light");
  loadSummary();
}

function formatCurrency(value) {
  return "₹" + Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

function showError(message) {
  const box = document.getElementById("errorBox");
  box.textContent = message;
  box.style.display = "block";
  setTimeout(() => (box.style.display = "none"), 4000);
}

function setType(type) {
  currentType = type;
  document.getElementById("btnExpense").className = "toggle" + (type === "EXPENSE" ? " active-expense" : "");
  document.getElementById("btnIncome").className = "toggle" + (type === "INCOME" ? " active-income" : "");
}

async function loadTransactions() {
  const params = new URLSearchParams();
  const search = document.getElementById("searchBox").value.trim();
  const type = document.getElementById("typeFilter").value;
  const month = document.getElementById("monthFilter").value;
  if (search) params.set("search", search);
  if (type) params.set("type", type);
  if (month) params.set("month", month);
  try {
    const res = await fetch(API_BASE + (params.toString() ? "?" + params : ""));
    if (!res.ok) throw new Error("Failed to load transactions");
    renderList(await res.json());
  } catch (err) { showError(err.message); }
}

function renderList(transactions) {
  const el = document.getElementById("txnList");
  if (!transactions.length) {
    el.innerHTML = '<div class="empty">No transactions yet. Add your first one above.</div>';
    return;
  }
  el.innerHTML = transactions.map(t => `
    <div class="txn">
      <div>
        <b>${escapeHtml(t.title)}</b><span class="tag ${t.type}">${t.type}</span>
        <div class="meta">${t.date} · ${escapeHtml(t.category)}${t.notes ? " · " + escapeHtml(t.notes) : ""}</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px">
        <span class="amt ${t.type}">${t.type === "INCOME" ? "+" : "−"}${formatCurrency(t.amount)}</span>
        <button class="icon-btn" title="Edit" onclick='editTransaction(${JSON.stringify(t)})'>✏️</button>
        <button class="icon-btn" title="Delete" onclick="deleteTransaction(${t.id})">🗑️</button>
      </div>
    </div>`).join("");
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

async function loadSummary() {
  try {
    const res = await fetch(API_BASE + "/summary");
    if (!res.ok) throw new Error("Failed to load summary");
    const d = await res.json();
    document.getElementById("totalIncome").textContent = formatCurrency(d.totalIncome);
    document.getElementById("totalExpense").textContent = formatCurrency(d.totalExpense);
    document.getElementById("balance").textContent = formatCurrency(d.balance);
    document.getElementById("monthIncome").textContent = "This month: " + formatCurrency(d.monthIncome);
    document.getElementById("monthExpense").textContent = "This month: " + formatCurrency(d.monthExpense);
    document.getElementById("savingsRate").textContent = "Savings rate: " + d.savingsRate + "%";
    document.getElementById("topCategory").textContent = d.topExpenseCategory || "—";
    renderCategoryChart(d.expenseByCategory);
    renderTrendChart(d.monthlyTrend);
  } catch (err) { showError(err.message); }
}

function chartTextColor() {
  return document.body.classList.contains("dark") ? "#c9d4e4" : "#44546a";
}

function renderCategoryChart(data) {
  const labels = Object.keys(data), values = Object.values(data);
  if (categoryChart) categoryChart.destroy();
  categoryChart = new Chart(document.getElementById("categoryChart"), {
    type: "doughnut",
    data: { labels: labels.length ? labels : ["No expenses yet"],
      datasets: [{ data: values.length ? values : [1],
        backgroundColor: ["#1f4e79","#e53935","#f59e0b","#43a047","#6a1b9a","#00838f","#ef6c00","#5e35b1","#00897b","#757575"] }] },
    options: { responsive: true, plugins: { legend: { position: "bottom", labels: { color: chartTextColor() } } } }
  });
}

function renderTrendChart(trend) {
  if (trendChart) trendChart.destroy();
  trendChart = new Chart(document.getElementById("trendChart"), {
    type: "bar",
    data: { labels: trend.map(m => m.month),
      datasets: [
        { label: "Income", data: trend.map(m => m.income), backgroundColor: "#43a047", borderRadius: 6 },
        { label: "Expense", data: trend.map(m => m.expense), backgroundColor: "#e53935", borderRadius: 6 }
      ] },
    options: { responsive: true,
      plugins: { legend: { labels: { color: chartTextColor() } } },
      scales: { x: { ticks: { color: chartTextColor() } },
                y: { ticks: { color: chartTextColor(), callback: v => "₹" + v } } } }
  });
}

function editTransaction(t) {
  editingId = t.id;
  setType(t.type);
  document.getElementById("title").value = t.title;
  document.getElementById("amount").value = t.amount;
  document.getElementById("category").value = t.category;
  document.getElementById("date").value = t.date;
  document.getElementById("notes").value = t.notes || "";
  document.getElementById("formTitle").textContent = "Edit Transaction";
  document.getElementById("submitBtn").textContent = "Save Changes";
  document.getElementById("cancelEditBtn").style.display = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cancelEdit() {
  editingId = null;
  document.getElementById("txnForm").reset();
  document.getElementById("date").value = new Date().toISOString().slice(0, 10);
  setType("EXPENSE");
  document.getElementById("formTitle").textContent = "Add Transaction";
  document.getElementById("submitBtn").textContent = "Add Transaction";
  document.getElementById("cancelEditBtn").style.display = "none";
}

async function deleteTransaction(id) {
  if (!confirm("Delete this transaction?")) return;
  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete transaction");
    toast("Transaction deleted");
    refreshAll();
  } catch (err) { showError(err.message); }
}

function clearFilters() {
  document.getElementById("searchBox").value = "";
  document.getElementById("typeFilter").value = "";
  document.getElementById("monthFilter").value = "";
  loadTransactions();
}

document.getElementById("txnForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById("title").value.trim(),
    amount: parseFloat(document.getElementById("amount").value),
    type: currentType,
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
    notes: document.getElementById("notes").value.trim(),
  };
  try {
    const res = await fetch(editingId ? `${API_BASE}/${editingId}` : API_BASE, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to save transaction - check the fields");
    toast(editingId ? "Transaction updated" : "Transaction added");
    cancelEdit();
    refreshAll();
  } catch (err) { showError(err.message); }
});

function refreshAll() { loadTransactions(); loadSummary(); }

document.getElementById("date").value = new Date().toISOString().slice(0, 10);
refreshAll();
