const { MONTHS } = require('../consts/months');

function formatCurrency(amount) {
  return `$${amount}`;
}

function renderTable(expenses) {
  if (expenses.length === 0) {
    return 'No expenses recorded yet.';
  }

  const header = ['ID', 'Date', 'Description', 'Amount'];
  const rows = expenses.map((expense) => [
    String(expense.id),
    expense.date,
    expense.description,
    formatCurrency(expense.amount)
  ]);
  const widths = header.map((column, i) =>
    Math.max(column.length, ...rows.map((row) => row[i].length))
  );
  const separator = widths.map((width) => '-'.repeat(width)).join('-|-');
  const formatRow = (cells) => cells.map((cell, i) => cell.padEnd(widths[i])).join(' | ');

  return [formatRow(header), separator, ...rows.map(formatRow)].join('\n');
}

function formatSummary(total, month) {
  if (month !== undefined) {
    return `Total expenses for ${MONTHS[month - 1]}: ${formatCurrency(total)}`;
  }

  return `Total expenses: ${formatCurrency(total)}`;
}

module.exports = { renderTable, formatSummary, formatCurrency };
