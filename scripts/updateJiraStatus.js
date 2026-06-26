// updateJiraStatus.js — CLI tool to transition a Jira issue to a new status
// Usage: node scripts/updateJiraStatus.js <ISSUE_KEY> <STATUS>
// Example: node scripts/updateJiraStatus.js SCRUM-6 Done
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });

const logger = require('../jira/logger');
const { updateIssueStatus } = require('../jira/jiraService');

async function main() {
  const [issueKey, ...statusParts] = process.argv.slice(2);
  const statusName = statusParts.join(' ');

  if (!issueKey || !statusName) {
    console.error('Usage: node scripts/updateJiraStatus.js <ISSUE_KEY> <STATUS>');
    console.error('Example: node scripts/updateJiraStatus.js SCRUM-6 Done');
    process.exit(1);
  }

  logger.info(`Updating ${issueKey} → '${statusName}'`);

  try {
    await updateIssueStatus(issueKey, statusName);
    logger.success(`✅ ${issueKey} successfully transitioned to '${statusName}'`);
  } catch (err) {
    logger.error(`❌ Failed to update ${issueKey}: ${err.message}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('updateJiraStatus error:', err.message);
  process.exit(1);
});
