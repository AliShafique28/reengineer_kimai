// duplicateChecker.js — Prevent duplicate bug tickets for the same test failure
const { searchIssues } = require('./jiraService');
const jiraConfig = require('./jiraConfig');
const logger = require('./logger');

/**
 * Check if an open bug ticket already exists for the given scenario name.
 * Searches for issues matching the auto-generated summary pattern.
 *
 * @param {string} scenarioName - Test title / scenario name
 * @returns {Promise<boolean>} - true if duplicate exists, false otherwise
 */
async function isDuplicate(scenarioName) {
  try {
    // Build JQL: look for open bugs with this exact summary prefix
    const escapedName = scenarioName.replace(/"/g, '\\"');
    const jql = [
      `project = "${jiraConfig.projectKey}"`,
      `issuetype = Bug`,
      `summary ~ "[AUTO][PLAYWRIGHT] Failed - ${escapedName}"`,
      `statusCategory != Done`,
    ].join(' AND ');

    const issues = await searchIssues(jql, 1);

    if (issues.length > 0) {
      logger.warn(`Duplicate found for '${scenarioName}': ${issues[0].key}`);
      return true;
    }

    return false;
  } catch (err) {
    // If search fails, assume no duplicate to allow bug creation
    logger.warn(`Duplicate check failed: ${err.message} — assuming not duplicate`);
    return false;
  }
}

module.exports = { isDuplicate };
