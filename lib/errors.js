class ExpenseTrackerError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
  }
}

class ValidationError extends ExpenseTrackerError {}

class NotFoundError extends ExpenseTrackerError {}

class FileError extends ExpenseTrackerError {}

module.exports = { ExpenseTrackerError, ValidationError, NotFoundError, FileError };
