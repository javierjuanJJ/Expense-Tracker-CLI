const fs = require('fs');
const path = require('path');
const { DATA_FILE } = require('../consts/filenames');
const { FileError } = require('./errors');

const DATA_PATH = path.join(__dirname, '..', DATA_FILE);

function readExpenses() {
  try {
    if (!fs.existsSync(DATA_PATH)) {
      return [];
    }

    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    const data = JSON.parse(raw);

    if (!Array.isArray(data)) {
      throw new FileError(`The file "${DATA_FILE}" is corrupted. It must contain a JSON array.`);
    }

    return data;
  } catch (err) {
    if (err instanceof FileError) {
      throw err;
    }

    throw new FileError(
      `Could not read the "${DATA_FILE}" file. It may be corrupted or the directory is not readable.`
    );
  }
}

function writeExpenses(expenses) {
  try {
    fs.writeFileSync(DATA_PATH, `${JSON.stringify(expenses, null, 2)}\n`, 'utf8');
  } catch (err) {
    throw new FileError(
      `Could not save the "${DATA_FILE}" file. Check that the directory is writable.`
    );
  }
}

module.exports = { readExpenses, writeExpenses };
