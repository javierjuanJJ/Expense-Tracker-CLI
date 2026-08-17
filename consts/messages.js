const MESSAGES = {
  ADD_SUCCESS: (id) => `Expense added successfully (ID: ${id})`,
  UPDATE_SUCCESS: 'Expense updated successfully',
  DELETE_SUCCESS: 'Expense deleted successfully',
  EMPTY_LIST: 'No expenses recorded yet. Add one with: expense-tracker add --description "Lunch" --amount 20',
  USAGE: [
    'Usage: expense-tracker <command> [options]',
    '',
    'Commands:',
    '  add --description "<text>" --amount <number> [--date YYYY-MM-DD]',
    '  update --id <id> [--description "<text>"] [--amount <number>] [--date YYYY-MM-DD]',
    '  delete --id <id>',
    '  list',
    '  summary [--month <1-12>]'
  ].join('\n')
};

module.exports = { MESSAGES };
