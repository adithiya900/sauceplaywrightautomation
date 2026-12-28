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
npm run test:smoke
npm run test:negative
npm run test:regression
npm run test:availability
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
The generated PDF is saved to `reports/saucedemo-test-report.pdf` and includes
the latest execution results, the test-type inventory, and the defect register.

`npm run test:availability` checks that the configured storefront responds
successfully with an HTML page containing the SauceDemo title. GitHub Actions
runs this lightweight check alongside the browser suite.

See [docs/TEST-STRATEGY.md](docs/TEST-STRATEGY.md) for the full manual and
automated test-case catalogue, smoke checklist, and defect-tracking guidance.

GitHub Actions checks storefront availability and runs the end-to-end suite on
pushes and pull requests targeting `main`. Each job uploads the HTML and JUnit
reports as a separate artifact, including when tests fail.

Tests use the supplied SauceDemo standard account by default. Override credentials
or the target URL with `SAUCE_USERNAME`, `SAUCE_PASSWORD`, and `BASE_URL`
environment variables when needed.

The regression suite covers successful and rejected logins, catalog navigation
and sorting, product details, cart operations, required checkout fields, checkout
cancellation, order totals and completion, and logout. Smoke and negative subsets
can be selected independently. This is broad automated functional coverage, not
a guarantee of every possible input or browser/device combination.
Playwright also saves traces, screenshots, and video for failures.
