# SauceDemo end-to-end tests

Playwright Test automation for `https://www.saucedemo.com`.

## Setup

```powershell
npm install
npx playwright install chromium
```

## Run tests

```powershell
npm test
npm run test:headed
npm run test:ui
npm run test:report
npm run test:pdf
```

`npm test` runs the full suite and generates:

- HTML report: `playwright-report/index.html`
- JUnit XML report: `test-results/junit.xml`

Open the HTML report after a run with `npm run test:report`.
Create a PDF summary from the latest JUnit results with `npm run test:pdf`.

GitHub Actions runs the end-to-end suite on pushes and pull requests targeting
`main`. The workflow uploads the HTML and JUnit reports as the
`playwright-reports` artifact, including when tests fail.

Tests use the supplied SauceDemo standard account by default. Override credentials
or the target URL with `SAUCE_USERNAME`, `SAUCE_PASSWORD`, and `BASE_URL`
environment variables when needed.

The suite covers successful and rejected logins, catalog navigation and sorting,
product details, cart operations, required checkout fields, checkout cancellation,
order totals and completion, and logout. This is broad automated functional
coverage, not a guarantee of every possible input or browser/device combination.
Playwright also saves traces, screenshots, and video for failures.
