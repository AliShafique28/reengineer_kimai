// logger.js — Structured logger for Kimai-MERN automation
const fs = require('fs');
const path = require('path');

// Log file path at project root /logs/automation.log
const LOG_DIR = path.resolve(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'automation.log');

// Ensure logs directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * Format: [2024-01-01T12:00:00.000Z] [LEVEL] Message
 * @param {string} level - INFO | WARN | ERROR | SUCCESS
 * @param {string} message
 */
function log(level, message) {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] [${level}] ${message}`;

  // Console output with colour hints (no dependencies)
  const colours = { INFO: '\x1b[36m', WARN: '\x1b[33m', ERROR: '\x1b[31m', SUCCESS: '\x1b[32m' };
  const reset = '\x1b[0m';
  console.log(`${colours[level] || ''}${line}${reset}`);

  // Append to log file
  try {
    fs.appendFileSync(LOG_FILE, line + '\n', 'utf8');
  } catch (err) {
    // Silently fail if file cannot be written (e.g. permission issue)
  }
}

const logger = {
  info: (msg) => log('INFO', msg),
  warn: (msg) => log('WARN', msg),
  error: (msg) => log('ERROR', msg),
  success: (msg) => log('SUCCESS', msg),
};

module.exports = logger;
