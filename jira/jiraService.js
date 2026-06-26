// jiraService.js — Core Jira REST API v2 service layer
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const jiraConfig = require('./jiraConfig');
const logger = require('./logger');

/**
 * Make an authenticated HTTP request to the Jira REST API v2.
 * Returns parsed JSON body or throws an error.
 *
 * @param {string} method  - HTTP method (GET, POST, PUT, etc.)
 * @param {string} endpoint - API path e.g. '/rest/api/2/issue'
 * @param {object|null} body - JSON body for POST/PUT
 * @returns {Promise<object>}
 */
function jiraRequest(method, endpoint, body = null) {
  return new Promise((resolve, reject) => {
    if (!jiraConfig.isValid()) {
      return reject(new Error('Jira configuration is incomplete. Check .env variables.'));
    }

    const url = new URL(endpoint, jiraConfig.baseUrl);
    const isHttps = url.protocol === 'https:';
    const lib = isHttps ? https : http;

    const bodyStr = body ? JSON.stringify(body) : null;

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method,
      headers: {
        Authorization: `Basic ${jiraConfig.authHeader}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {}),
      },
    };

    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            reject(new Error(`Jira API ${res.statusCode}: ${JSON.stringify(parsed)}`));
          }
        } catch (e) {
          reject(new Error(`Failed to parse Jira response: ${data}`));
        }
      });
    });

    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

/**
 * Create a new Jira issue.
 * @param {{ summary: string, description: string, issuetype?: string, priority?: string, labels?: string[] }} issueData
 * @returns {Promise<{ key: string, id: string }>}
 */
async function createIssue(issueData) {
  const payload = {
    fields: {
      project: { key: jiraConfig.projectKey },
      summary: issueData.summary,
      description: issueData.description || '',
      issuetype: { name: issueData.issuetype || 'Bug' },
      priority: { name: issueData.priority || 'High' },
      labels: issueData.labels || ['automated', 'playwright', 'kimai-mern'],
    },
  };

  const result = await jiraRequest('POST', '/rest/api/2/issue', payload);
  logger.success(`Created Jira issue: ${result.key}`);
  return result;
}

/**
 * Get the available transitions for an issue.
 * @param {string} issueKey - e.g. 'SCRUM-1'
 * @returns {Promise<Array<{ id: string, name: string }>>}
 */
async function getTransitions(issueKey) {
  const result = await jiraRequest('GET', `/rest/api/2/issue/${issueKey}/transitions`);
  return result.transitions || [];
}

/**
 * Transition an issue to a new status by name.
 * @param {string} issueKey - e.g. 'SCRUM-1'
 * @param {string} statusName - e.g. 'Done', 'In Progress'
 */
async function updateIssueStatus(issueKey, statusName) {
  const transitions = await getTransitions(issueKey);
  const transition = transitions.find(
    (t) => t.name.toLowerCase() === statusName.toLowerCase()
  );

  if (!transition) {
    const available = transitions.map((t) => t.name).join(', ');
    throw new Error(`Transition '${statusName}' not found. Available: ${available}`);
  }

  await jiraRequest('POST', `/rest/api/2/issue/${issueKey}/transitions`, {
    transition: { id: transition.id },
  });

  logger.success(`Transitioned ${issueKey} to '${statusName}'`);
}

/**
 * Attach a file to a Jira issue.
 * Uses multipart/form-data via raw HTTP.
 * @param {string} issueKey
 * @param {string} filePath - absolute path to the file
 */
async function addAttachment(issueKey, filePath) {
  if (!fs.existsSync(filePath)) {
    logger.warn(`Attachment file not found: ${filePath}`);
    return null;
  }

  const boundary = `----FormBoundary${Date.now()}`;
  const filename = path.basename(filePath);
  const fileContent = fs.readFileSync(filePath);

  const prelude = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`
  );
  const epilogue = Buffer.from(`\r\n--${boundary}--\r\n`);
  const bodyBuffer = Buffer.concat([prelude, fileContent, epilogue]);

  return new Promise((resolve, reject) => {
    const url = new URL(
      `/rest/api/2/issue/${issueKey}/attachments`,
      jiraConfig.baseUrl
    );
    const isHttps = url.protocol === 'https:';
    const lib = isHttps ? https : http;

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname,
      method: 'POST',
      headers: {
        Authorization: `Basic ${jiraConfig.authHeader}`,
        'X-Atlassian-Token': 'no-check',
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': bodyBuffer.length,
      },
    };

    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          logger.success(`Attachment uploaded to ${issueKey}: ${filename}`);
          resolve(JSON.parse(data || '[]'));
        } else {
          logger.warn(`Attachment upload failed for ${issueKey}: ${res.statusCode}`);
          resolve(null);
        }
      });
    });

    req.on('error', (err) => {
      logger.warn(`Attachment upload error: ${err.message}`);
      resolve(null);
    });

    req.write(bodyBuffer);
    req.end();
  });
}

/**
 * Search Jira issues using JQL.
 * @param {string} jql - JQL query string
 * @param {number} [maxResults=50]
 * @returns {Promise<Array<object>>}
 */
// async function searchIssues(jql, maxResults = 50) {
//   const encoded = encodeURIComponent(jql);
//   const result = await jiraRequest('GET', `/rest/api/2/search?jql=${encoded}&maxResults=${maxResults}`);
//   return result.issues || [];
// }
async function searchIssues(jql, maxResults = 50) {
  const result = await jiraRequest('POST', '/rest/api/3/search/jql', {
    jql,
    maxResults,
    fields: ['summary', 'status', 'issuetype', 'priority', 'labels']
  });
  return result.issues || [];
}

/**
 * Create an issue link (e.g. 'relates to', 'is blocked by').
 * @param {string} inwardKey  - source issue key
 * @param {string} outwardKey - target issue key
 * @param {string} [linkType='Relates'] - link type name
 */
async function linkIssues(inwardKey, outwardKey, linkType = 'Relates') {
  const payload = {
    type: { name: linkType },
    inwardIssue: { key: inwardKey },
    outwardIssue: { key: outwardKey },
  };
  await jiraRequest('POST', '/rest/api/2/issueLink', payload);
  logger.info(`Linked ${inwardKey} -> ${outwardKey} (${linkType})`);
}

module.exports = {
  createIssue,
  updateIssueStatus,
  addAttachment,
  searchIssues,
  linkIssues,
};
