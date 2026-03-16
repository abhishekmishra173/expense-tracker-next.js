# Expense Tracker - Unified Mentor Project

## Project Description
[cite_start]The Expense Tracker is a responsive web application designed to help users manage their finances seamlessly[cite: 5, 6]. [cite_start]It allows users to input their expenses and income, categorize transactions, and view a detailed summary of their financial activities[cite: 6]. 

[cite_start]While the baseline requirement was to use HTML, CSS, and JavaScript [cite: 5][cite_start], this project was elevated using **Next.js**, **Tailwind CSS**, and **Recharts** to ensure a highly responsive, modern, and visually appealing user interface[cite: 26, 27].

## 🚀 Features
* [cite_start]**Transaction Management:** Add income and expense transactions separately[cite: 14].
* [cite_start]**Categorization:** Categorize transactions (e.g., Food, Transportation, Entertainment, etc.)[cite: 15].
* [cite_start]**Calculations:** Automatically calculates total income, total expenses, and net income[cite: 17, 23].
* [cite_start]**Data Persistence:** Uses Local Storage so your data remains even after refreshing the page[cite: 32, 33].
* [cite_start]**Validation:** Prevents incomplete or invalid data entries and displays appropriate errors[cite: 29, 30].
* **Bonus Features Implemented:**
  * **Sorting:** Sort transaction history by Date (Newest/Oldest) or Amount (Highest/Lowest).
  * [cite_start]**Filtering:** Filter transaction history by category[cite: 35].
  * [cite_start]**Data Visualization:** Dynamic Pie Chart to represent expense distribution[cite: 36].
  * [cite_start]**Edit Transactions:** Edit and update existing entries[cite: 37].
  * [cite_start]**Export/Import:** Download or upload transaction data via JSON[cite: 38].

## 🛠️ Technologies Used
* **Framework:** Next.js (React)
* **Styling:** Tailwind CSS (Custom "Plasma Magenta" and "Core Black" theme)
* **Icons:** Lucide React
* **Charts:** Recharts

## 📖 How to Run the Project
1. **Clone or Extract the folder:** Ensure you are in the project root directory.
2. **Install Dependencies:** Run `npm install` in your terminal to install Next.js, Tailwind, Recharts, and Lucide React.
3. **Start the Development Server:** Run `npm run dev`.
4. **View the App:** Open your browser and navigate to `http://localhost:3000`.

## 💡 How to Use the Application
1. **Adding a Transaction:** Fill out the form on the left by selecting the type (Income/Expense), setting a date, adding a description, choosing a category, and entering the amount. Click "Add".
2. **Viewing Summaries:** The top cards will instantly update to reflect your new Total Income, Total Expenses, and Net Balance.
3. **Analyzing Data:** If you added expenses, a Pie Chart will appear showing the breakdown of your spending by category.
4. **Managing History:** * Scroll through the "Transaction History" list.
   * Use the "Sort" dropdown to order your transactions by date or amount.
   * Use the "Filter" dropdown to view specific categories.
   * Hover over any transaction to reveal the **Edit** and **Delete** buttons.
5. **Export/Import:** Click "Export" at the top right to download your data as a JSON file. Click "Import" to upload a previously saved JSON file.

## 🏗️ Code Structure Documentation
The application is built using a component-driven approach inside Next.js. 

* `src/app/page.js` (Main Entry Point): Contains the entire core logic and UI components for the application.
  * **State Management:** Uses React `useState` to manage `transactions`, `formData`, `error` messages, `editingId`, `filterCategory`, and `sortBy`.
  * **Side Effects (`useEffect`):** Handles checking for existing local storage data on the initial load and syncing the `transactions` state to local storage whenever a change is made.
  * **Derived State (Calculations):** Variables like `totalIncome`, `totalExpense`, `netIncome`, and `expensesByCategory` are recalculated dynamically on every render based on the current `transactions` array.
  * **Handlers:** Functions like `addOrUpdateTransaction()`, `handleEdit()`, and `deleteTransaction()` handle the complex logic of validating user input, updating the state immutably, and switching between "Add" and "Edit" modes.
* `src/app/globals.css`: Contains custom CSS for the dark-mode scrollbar styling and Tailwind directives.

---
**Author:** Abhishek Mishra