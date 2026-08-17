const { ValidationError } = require('./errors');
const { validateDate } = require('./dates');

function validateId(value) {
  if (value === undefined || value === '') {
    throw new ValidationError('Missing required flag --id. Please provide the expense ID (e.g. --id 1).');
  }

  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError(`Invalid ID "${value}". The ID must be a positive integer (e.g. --id 1).`);
  }

  return id;
}

function validateAmount(value) {
  if (value === undefined || value === '') {
    throw new ValidationError('Missing required flag --amount. Please provide the expense amount (e.g. --amount 20).');
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ValidationError(`Invalid amount "${value}". The amount must be a positive number (e.g. --amount 20).`);
  }

  return amount;
}

function validateDescription(value) {
  if (value === undefined || value.trim() === '') {
    throw new ValidationError(
      'Missing or empty flag --description. Please provide a short description (e.g. --description "Lunch").'
    );
  }

  return value.trim();
}

function buildAddPayload(flags) {
  return {
    description: validateDescription(flags.description),
    amount: validateAmount(flags.amount),
    date: validateDate(flags.date)
  };
}

function buildUpdatePayload(flags) {
  const id = validateId(flags.id);
  const updates = {};

  if (flags.description !== undefined && flags.description !== '') {
    updates.description = validateDescription(flags.description);
  }

  if (flags.amount !== undefined && flags.amount !== '') {
    updates.amount = validateAmount(flags.amount);
  }

  if (flags.date !== undefined && flags.date !== '') {
    updates.date = validateDate(flags.date);
  }

  if (Object.keys(updates).length === 0) {
    throw new ValidationError('Nothing to update. Provide at least one of: --description, --amount, --date.');
  }

  return { id, updates };
}

function buildDeleteId(flags) {
  return validateId(flags.id);
}

function parseSummaryMonth(flags) {
  if (flags.month === undefined || flags.month === '') {
    return undefined;
  }

  const month = Number(flags.month);

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new ValidationError(
      `Invalid month "${flags.month}". The month must be an integer between 1 and 12 (e.g. --month 8).`
    );
  }

  return month;
}

module.exports = {
  buildAddPayload,
  buildUpdatePayload,
  buildDeleteId,
  parseSummaryMonth
};
