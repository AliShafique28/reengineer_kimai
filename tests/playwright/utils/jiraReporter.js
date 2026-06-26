// @ts-nocheck
// jiraReporter.js — Custom Playwright reporter that auto-creates Jira bugs on test failure
const path = require('path');

// Resolve paths relative to the project root (2 levels up from tests/playwright/utils/)
const JIRA_DIR = path.resolve(__dirname, '..', '..', '..', 'jira');

let bugReporter, duplicateChecker, logger;

try {
  bugReporter = require(path.join(JIRA_DIR, 'bugReporter'));
  duplicateChecker = require(path.join(JIRA_DIR, 'duplicateChecker'));
  logger = require(path.join(JIRA_DIR, 'logger'));
} catch (err) {
  // Graceful degradation: if jira/ modules aren't available, log and skip
  console.warn(`[JiraReporter] Could not load Jira modules: ${err.message}`);
  console.warn('[JiraReporter] Jira bug reporting will be disabled for this run.');
}

/**
 * JiraReporter — Playwright custom reporter class.
 * Implements the Reporter interface:
 * https://playwright.dev/docs/api/class-reporter
 *
 * Registered in playwright.config.js under reporter[].
 */
class JiraReporter {
  /**
   * Called when a test finishes (pass, fail, skip, etc.)
   * @param {import('@playwright/test/reporter').TestCase} test
   * @param {import('@playwright/test/reporter').TestResult} result
   */
  async onTestEnd(test, result) {
    if (!logger || !bugReporter || !duplicateChecker) {
      // Jira modules unavailable — skip silently
      return;
    }

    const testTitle = test.titlePath().join(' > ');

    if (result.status === 'failed') {
      // Extract error details

      const errorMessage = result.error?.message || 'No error message captured';
      const stackTrace = result.error?.stack || 'No stack trace available';
      const executionTime = result.duration || 0;

      // Find screenshot from attachments (Playwright attaches it automatically on failure)
      const screenshotAttachment = result.attachments.find(
        (a) => a.name === 'screenshot' && a.path
      );
      const screenshotPath = screenshotAttachment ? screenshotAttachment.path : null;

      logger.error(`Test FAILED: ${testTitle}`);

      try {
        // Check for duplicate open bug before creating a new one
        const duplicate = await duplicateChecker.isDuplicate(testTitle);

        if (!duplicate) {
          const issue = await bugReporter.createBugFromFailure({
            scenarioName: testTitle,
            errorMessage,
            stackTrace,
            screenshotPath,
            executionTime,
          });

          if (issue) {
            logger.success(`Jira bug created: ${issue.key}`);
          }
        } else {
          logger.warn(`Skipped Jira bug creation — duplicate exists for: ${testTitle}`);
        }
      } catch (err) {
        logger.error(`JiraReporter error during onTestEnd: ${err.message}`);
      }
    } else if (result.status === 'passed') {
      if (logger) {
        logger.success(`Test passed: ${testTitle}`);
      }
    } else if (result.status === 'skipped') {
      if (logger) {
        logger.info(`Test skipped: ${testTitle}`);
      }
    }
  }

  /**
   * Called when the entire test run begins.
   */
  onBegin(config, suite) {
    if (logger) {
      const total = suite.allTests().length;
      logger.info(`=== Playwright run started — ${total} test(s) ===`);
    }
  }

  /**
   * Called when the entire test run ends.
   * @param {import('@playwright/test/reporter').FullResult} result
   */
  onEnd(result) {
    if (logger) {
      logger.info(`=== Playwright run finished — status: ${result.status} ===`);
    }
  }
}

module.exports = JiraReporter;
