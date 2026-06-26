// jiraConfig.js — Jira API configuration loaded from .env
// Loads from root-level .env regardless of calling script location
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const jiraConfig = {
  baseUrl: process.env.JIRA_BASE_URL || '',
  email: process.env.JIRA_EMAIL || '',
  apiToken: process.env.JIRA_API_TOKEN || '',
  projectKey: process.env.JIRA_PROJECT_KEY || 'SCRUM',
};

// Derived: base64 encoded Basic Auth header value
jiraConfig.authHeader = Buffer.from(`${jiraConfig.email}:${jiraConfig.apiToken}`).toString('base64');

// Validate required fields are set
jiraConfig.isValid = () => {
  return !!(jiraConfig.baseUrl && jiraConfig.email && jiraConfig.apiToken && jiraConfig.projectKey);
};

module.exports = jiraConfig;
