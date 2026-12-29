const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    { name: 'chromium', grepInvert: /@availability/, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', grepInvert: /@availability/, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', grepInvert: /@availability/, use: { ...devices['Desktop Safari'] } },
    {
      name: 'mobile-chromium-smoke',
      grep: /@smoke/,
      grepInvert: /@availability/,
      use: { ...devices['Pixel 7'] }
    },
    { name: 'availability', grep: /@availability/ }
  ]
});
