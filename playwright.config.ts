import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = process.env.BASE_URL || 'https://demowebshop.tricentis.com';
const ENV = process.env.ENV || 'dev';

export default defineConfig({
  testDir: './tests',

  timeout: 60 * 1000,

  expect: {
    timeout: 10 * 1000,
  },

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 1,

  workers: process.env.CI ? 2 : 2,

  reporter: [
    ['list'],
    ['html', {
      outputFolder: 'playwright-report',  // ← fixed: no conflict with test-results
      open: 'never',
    }],
    ['junit', {
      outputFile: 'test-results/junit-report.xml',
    }],
    ['allure-playwright', {
      outputFolder: 'allure-results',
      detail: true,
      suiteTitle: true,
      environmentInfo: {
        Environment: ENV,
        'Base URL': BASE_URL,
        Application: 'Tricentis Demo Web Shop',
        'Node Version': process.version,
      },
    }],
  ],

  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    navigationTimeout: 30 * 1000,
    actionTimeout: 15 * 1000,
    ignoreHTTPSErrors: true,
  },

  projects: [
    {
      name: "API Tests",
      testDir: "tests/restful-api",
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
});