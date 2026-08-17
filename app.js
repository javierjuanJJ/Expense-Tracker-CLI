#!/usr/bin/env node

const { COMMANDS } = require('./consts/commands');
const { MESSAGES } = require('./consts/messages');
const { parseArgs } = require('./lib/args');
const { buildAddPayload, buildUpdatePayload, buildDeleteId, parseSummaryMonth } = require('./lib/validator');
const { getAllExpenses, addExpense, updateExpense, deleteExpense, summaryExpenses } = require('./lib/expenses');
const { renderTable, formatSummary } = require('./lib/display');
const { ValidationError, NotFoundError, FileError } = require('./lib/errors');

const { command, flags } = parseArgs(process.argv.slice(2));

if (!command || !Object.values(COMMANDS).includes(command)) {
  console.log(`Unknown command: ${command || '(none)'}`);
  console.log();
  console.log(MESSAGES.USAGE);
  process.exit(1);
}

try {
  switch (command) {
    case COMMANDS.ADD: {
      const payload = buildAddPayload(flags);
      const id = addExpense(payload);
      console.log(MESSAGES.ADD_SUCCESS(id));
      break;
    }

    case COMMANDS.UPDATE: {
      const { id, updates } = buildUpdatePayload(flags);
      updateExpense(id, updates);
      console.log(MESSAGES.UPDATE_SUCCESS);
      break;
    }

    case COMMANDS.DELETE: {
      const id = buildDeleteId(flags);
      deleteExpense(id);
      console.log(MESSAGES.DELETE_SUCCESS);
      break;
    }

    case COMMANDS.LIST: {
      const expenses = getAllExpenses();
      console.log(renderTable(expenses));
      break;
    }

    case COMMANDS.SUMMARY: {
      const month = parseSummaryMonth(flags);
      const total = summaryExpenses(month);
      console.log(formatSummary(total, month));
      break;
    }
  }
} catch (err) {
  if (err instanceof ValidationError) {
    console.error(`Error: ${err.message}`);
  } else if (err instanceof NotFoundError) {
    console.error(`Error: ${err.message}`);
  } else if (err instanceof FileError) {
    console.error(`Error: ${err.message}`);
  } else {
    console.error(`Unexpected error: ${err.message}`);
  }

  process.exitCode = 1;
}
