const { ValidationError } = require('./errors');

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function monthOf(dateStr) {
  return Number(dateStr.slice(5, 7));
}

function validateDate(value) {
  if (value === undefined || value === '') {
    return todayStr();
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError(
      `Invalid date "${value}". Use the YYYY-MM-DD format (e.g. --date 2026-08-17).`
    );
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new ValidationError(`Invalid date "${value}". The date does not exist in the calendar.`);
  }

  return value;
}

module.exports = { todayStr, monthOf, validateDate };
