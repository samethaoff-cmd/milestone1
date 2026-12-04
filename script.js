
// Get HTML elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const emptyMessage = document.getElementById("emptyMessage");
const errorMessage = document.getElementById("errorMessage");
const search = document.getElementById("search");
const filter = document.getElementById("filter");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

// Set today's date
date.value = new Date().toLocaleDateString("en-CA");

// Save transactions in LocalStorage
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Format amount
function formatMoney(value) {
    return "₹" + value.toFixed(2);
}

// Add transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const desc = description.value.trim();
    const money = Number(amount.value);
    const selectedType = type.value;
    const selectedCategory = category.value;
    const selectedDate = date.value;

    // Form validation
    if (
        !desc ||
        !amount.value ||
        !selectedCategory ||
        !selectedDate
    ) {
        errorMessage.textContent =
            "Please fill in all the fields.";
        return;
    }

    if (!Number.isFinite(money) || money <= 0) {
        errorMessage.textContent =
            "Amount must be a positive number.";
        return;
    }

    if (selectedDate > new Date().toLocaleDateString("en-CA")) {
        errorMessage.textContent =
            "Date cannot be in the future.";
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now() + Math.random(),
        description: desc,
        amount: money,
        type: selectedType,
        category: selectedCategory,
        date: selectedDate
    };

    transactions.push(transaction);

    saveData();
    renderTransactions();

    form.reset();
    date.value = new Date().toLocaleDateString("en-CA");
    errorMessage.textContent = "";
});

// Display transactions
function renderTransactions() {

    transactionList.innerHTML = "";

    // Search and filter
    const keyword = search.value.toLowerCase();

    const filteredTransactions = transactions.filter(item => {

        const matchesSearch =
            item.description.toLowerCase().includes(keyword) ||
            item.category.toLowerCase().includes(keyword);

        const matchesFilter =
            filter.value === "all" ||
            item.type === filter.value;

        return matchesSearch && matchesFilter;
    });

    // Empty message
    emptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    filteredTransactions.forEach(item => {

        const row = document.createElement("tr");

        const typeClass =
            item.type === "income" ? "income-text" : "expense-text";

        const sign =
            item.type === "income" ? "+" : "-";

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td class="${typeClass}"></td>
            <td class="${typeClass}"></td>
            <td>
                <button class="delete-btn"
                    data-id="${item.id}">
                    Delete
                </button>
            </td>
        `;

        // Safely display user-entered text
        row.cells[0].textContent = item.description;
        row.cells[1].textContent = item.category;
        row.cells[2].textContent = item.date;
        row.cells[3].textContent =
            item.type.charAt(0).toUpperCase() + item.type.slice(1);
        row.cells[4].textContent =
            sign + formatMoney(item.amount);

        transactionList.appendChild(row);
    });

    updateSummary();
    updateCategorySummary();
}

// Update income, expenses and balance
function updateSummary() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const currentBalance = income - expenses;

    totalIncome.textContent = formatMoney(income);
    totalExpense.textContent = formatMoney(expenses);
    balance.textContent = formatMoney(currentBalance);
}

// Delete transaction
transactionList.addEventListener("click", function(event) {

    if (event.target.classList.contains("delete-btn")) {

        const id = Number(event.target.dataset.id);

        transactions = transactions.filter(
            item => item.id !== id
        );

        saveData();
        renderTransactions();
    }
});

// Search transactions
search.addEventListener("input", renderTransactions);

// Filter transactions
filter.addEventListener("change", renderTransactions);

// Category-wise expense summary
function updateCategorySummary() {

    const categorySummary =
        document.getElementById("categorySummary");

    categorySummary.innerHTML = "";

    const expenses = transactions.filter(
        item => item.type === "expense"
    );

    const totals = {};

    expenses.forEach(item => {
        totals[item.category] =
            (totals[item.category] || 0) + item.amount;
    });

    const total = expenses.reduce(
        (sum, item) => sum + item.amount, 0
    );

    if (total === 0) {
        categorySummary.textContent =
            "No expense data available yet.";
        return;
    }

    Object.entries(totals).forEach(([name, value]) => {

        const percentage = (value / total) * 100;

        const item = document.createElement("div");
        item.className = "category-item";

        const info = document.createElement("div");
        info.className = "category-info";

        const categoryName = document.createElement("span");
        categoryName.textContent = name;

        const categoryAmount = document.createElement("span");
        categoryAmount.textContent =
            formatMoney(value) + " (" + percentage.toFixed(1) + "%)";

        info.append(categoryName, categoryAmount);

        const progress = document.createElement("div");
        progress.className = "progress";

        const bar = document.createElement("div");
        bar.className = "progress-bar";
        bar.style.width = percentage + "%";

        progress.appendChild(bar);
        item.append(info, progress);

        categorySummary.appendChild(item);
    });
}

// Dark and light mode
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent =
        isDark ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);
});

// Load saved theme
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Light Mode";
}

// Export transactions as CSV
document.getElementById("exportBtn").addEventListener(
    "click", function() {

        if (transactions.length === 0) {
            alert("No transactions to export!");
            return;
        }

        const headers = [
            "Description", "Amount", "Type", "Category", "Date"
        ];

        const rows = transactions.map(item => [
            item.description,
            item.amount,
            item.type,
            item.category,
            item.date
        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(value =>
                '"' + String(value).replace(/"/g, '""') + '"'
            ).join(","))
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "SpendWise_Transactions.csv";
        link.click();

        URL.revokeObjectURL(url);
    }
);

// Initial display
renderTransactions();
