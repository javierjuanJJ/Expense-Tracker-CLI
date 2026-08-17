const { readExpenses, writeExpenses } = require('./file');
const { NotFoundError } = require('./errors');
const { monthOf } = require('./dates');

function nextId(expenses) {
  return expenses.reduce((max, expense) => Math.max(max, expense.id), 0) + 1;
}

function findIndexById(expenses, id) {
  return expenses.findIndex((expense) => expense.id === id);
}

function getAllExpenses() {
  return readExpenses();
}

function addExpense({ description, amount, date }) {
  const expenses = readExpenses();
  const id = nextId(expenses);

  expenses.push({ id, description, amount, date });
  writeExpenses(expenses);

  return id;
}

function updateExpense(id, updates) {
  const expenses = readExpenses();
  const index = findIndexById(expenses, id);

  if (index === -1) {
    throw new NotFoundError(`Expense with ID ${id} was not found.`);
  }

  expenses[index] = { ...expenses[index], ...updates };
  writeExpenses(expenses);
}

function deleteExpense(id) {
  const expenses = readExpenses();
  const index = findIndexById(expenses, id);

  if (index === -1) {
    throw new NotFoundError(`Expense with ID ${id} was not found.`);
  }

  expenses.splice(index, 1);
  writeExpenses(expenses);
}

function summaryExpenses(month) {
  const expenses = readExpenses();
  const filtered =
    month === undefined ? expenses : expenses.filter((expense) => monthOf(expense.date) === month);

  return filtered.reduce((total, expense) => total + expense.amount, 0);
}

module.exports = { getAllExpenses, addExpense, updateExpense, deleteExpense, summaryExpenses };
