// checkJiraSetup.js — Verify Jira credentials and API connection from .env
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });

const jiraConfig = require('../jira/jiraConfig');
const logger = require('../jira/logger');
const { searchIssues } = require('../jira/jiraService');

async function checkJiraSetup() {
  logger.info('=== Jira Setup Verification ===');

  // 1. Check required env variables
  const requiredVars = ['JIRA_BASE_URL', 'JIRA_EMAIL', 'JIRA_API_TOKEN', 'JIRA_PROJECT_KEY'];
  let allPresent = true;

  for (const varName of requiredVars) {
    const value = process.env[varName];
    if (value) {
      // Mask sensitive values in log output
      const display = varName.includes('TOKEN') ? '***' + value.slice(-4) : value;
      logger.success(`${varName} = ${display}`);
    } else {
      logger.error(`${varName} is NOT set in .env`);
      allPresent = false;
    }
  }

  if (!allPresent) {
    logger.error('❌ Jira setup incomplete — set the missing variables in your .env file.');
    process.exit(1);
  }

  // 2. Test API connection by fetching project issues (lightweight JQL)
  logger.info(`Testing API connection to: ${jiraConfig.baseUrl}`);
  logger.info(`Project key: ${jiraConfig.projectKey}`);

  try {
    const jql = `project = "${jiraConfig.projectKey}" ORDER BY created DESC`;
    const issues = await searchIssues(jql, 1);

    logger.success(`✅ Jira API connection successful!`);
    logger.info(`   Retrieved ${issues.length} issue(s) from project ${jiraConfig.projectKey}`);

    if (issues.length > 0) {
      logger.info(`   Latest issue: ${issues[0].key} — ${issues[0].fields?.summary}`);
    }
  } catch (err) {
    logger.error(`❌ Jira API connection FAILED: ${err.message}`);
    logger.error('   Check your JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN values.');
    process.exit(1);
  }

  logger.success('=== Jira setup is valid and API is reachable ===');
}

checkJiraSetup().catch((err) => {
  console.error('checkJiraSetup error:', err.message);
  process.exit(1);
});
