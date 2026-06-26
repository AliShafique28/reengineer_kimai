const config = require('./jira/jiraConfig');
const { createIssue } = require('./jira/jiraService');

console.log('Config valid:', config.isValid());
console.log('Base URL:', config.baseUrl);
console.log('Email:', config.email);
console.log('Project Key:', config.projectKey);
console.log('Token set:', !!config.apiToken);

// Ek test bug banao
createIssue({
    summary: '[TEST] Manual connection test',
    description: 'Testing Jira connection',
    issuetype: 'Bug',
    priority: 'Low',
    labels: ['test']
}).then(issue => {
    console.log('✅ SUCCESS! Issue created:', issue.key);
}).catch(err => {
    console.log('❌ FAILED:', err.message);
});