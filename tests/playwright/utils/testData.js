// @ts-nocheck
require('dotenv').config({ path: '../../.env' });

/**
 * testData.js — Centralised test data for Kimai MERN Playwright tests
 * Credentials pulled from environment or use safe defaults.
 */
const testData = {
  // Auth credentials
  admin: {
    email: process.env.TEST_EMAIL || 'admin@kimai.local',
    password: process.env.TEST_PASSWORD || 'admin123',
    name: process.env.TEST_NAME || 'Admin',
  },

  // Invalid credentials for negative tests
  invalidCredentials: {
    email: 'wrong@example.com',
    password: 'wrongpassword',
  },

  // Project data for creation tests
  project: {
    name: `Test Project ${Date.now()}`,
    description: 'Automated test project created by Playwright',
    budget: '40',
    status: 'active',
  },

  // Customer data for creation tests
  customer: {
    name: `Test Customer ${Date.now()}`,
    company: 'Playwright Inc.',
    email: 'playwright@test.com',
    phone: '+1 555 0100',
    city: 'Test City',
    country: 'US',
  },

  // Time entry data
  timeEntry: {
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:30',
    task: 'Playwright automated test task',
    description: 'Created by automated Playwright test',
  },

  // Updated task name used during edit tests
  timeEntryUpdated: {
    task: 'Updated by Playwright',
    startTime: '10:00',
    endTime: '11:00',
  },
};

module.exports = { testData };
