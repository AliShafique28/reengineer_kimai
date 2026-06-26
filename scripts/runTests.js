// runTests.js — Master script to execute all Playwright tests and report results
const { execSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const PLAYWRIGHT_DIR = path.resolve(__dirname, '..', 'tests', 'playwright');
const REPORT_DIR = path.resolve(__dirname, '..', 'reports', 'playwright-report');
const LOG_DIR = path.resolve(__dirname, '..', 'logs');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function log(msg) {
  const line = `[${new Date().toISOString()}] [INFO] ${msg}`;
  console.log(line);
  try {
    fs.appendFileSync(path.join(LOG_DIR, 'automation.log'), line + '\n', 'utf8');
  } catch (_) { }
}

function logSection(title) {
  const border = '═'.repeat(60);
  const line = `\n${border}\n  ${title}\n${border}`;
  console.log(line);
}

/**
 * Parse Playwright JSON output for summary stats.
 * Falls back gracefully if JSON report isn't available.
 */
function parseResults(jsonReportPath) {
  if (!fs.existsSync(jsonReportPath)) return null;
  try {
    const raw = fs.readFileSync(jsonReportPath, 'utf8');
    const data = JSON.parse(raw);
    const suites = data.suites || [];

    let total = 0, passed = 0, failed = 0, skipped = 0;
    function walkSuite(suite) {
      (suite.specs || []).forEach((spec) => {
        (spec.tests || []).forEach((t) => {
          total++;
          const status = t.results?.[0]?.status;
          if (status === 'passed') passed++;
          else if (status === 'failed') failed++;
          else skipped++;
        });
      });
      (suite.suites || []).forEach(walkSuite);
    }
    suites.forEach(walkSuite);
    return { total, passed, failed, skipped };
  } catch (_) {
    return null;
  }
}

async function run() {
  logSection('Kimai MERN — Playwright Test Runner');
  log('Starting Playwright test suite...');
  log(`Playwright directory: ${PLAYWRIGHT_DIR}`);
  log(`Report output: ${REPORT_DIR}`);

  const startTime = Date.now();
  const jsonReportPath = path.join(PLAYWRIGHT_DIR, 'test-results', 'results.json');

  // Build the command
  // --reporter=json outputs machine-readable results alongside HTML
  const cmd = 'npx';
  const args = [
    'playwright',
    'test',
    '--reporter=html,json',
    `--output="${path.join(PLAYWRIGHT_DIR, 'test-results')}"`,
  ];

  log(`Running: ${cmd} ${args.join(' ')}`);

  let exitCode = 0;

  try {
    // Use execSync for simpler output capture; inherit stdio so user sees live output
    execSync(`${cmd} ${args.join(' ')}`, {
      cwd: PLAYWRIGHT_DIR,
      stdio: 'inherit',
      env: { ...process.env },
    });
  } catch (err) {
    // execSync throws on non-zero exit (test failures)
    exitCode = err.status || 1;
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(1);

  logSection('Test Run Summary');

  // Try to parse JSON results for detailed stats
  const stats = parseResults(jsonReportPath);

  if (stats) {
    log(`Total Tests  : ${stats.total}`);
    log(`Passed       : ${stats.passed}`);
    log(`Failed       : ${stats.failed}`);
    log(`Skipped      : ${stats.skipped}`);
  } else {
    log('(Detailed stats unavailable — see HTML report)');
  }

  log(`Duration     : ${duration}s`);
  log(`Exit Code    : ${exitCode}`);
  log(`HTML Report  : ${REPORT_DIR}/index.html`);

  if (exitCode !== 0) {
    log('⚠  Some tests failed. Check HTML report and Jira for auto-created bug tickets.');
  } else {
    log('✓  All tests passed!');
  }

  process.exit(exitCode);
}

run().catch((err) => {
  console.error('runTests.js error:', err.message);
  process.exit(1);
});
