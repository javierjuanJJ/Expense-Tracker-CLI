function parseArgs(argv) {
  const command = argv[0];
  const flags = {};

  for (let i = 1; i < argv.length; i += 1) {
    const token = argv[i];

    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];

      if (next === undefined || next.startsWith('--')) {
        flags[key] = '';
      } else {
        flags[key] = next;
        i += 1;
      }
    }
  }

  return { command, flags };
}

module.exports = { parseArgs };
