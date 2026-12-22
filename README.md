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
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:headed
npm run test:ui
npm run test:report
npm run test:pdf
```

Install all three browser engines before running the full suite locally:

```powershell
npx playwright install chromium firefox webkit
```

`npm test` runs the suite in Chromium, Firefox, and WebKit. Use the
browser-specific commands above to run one engine.

`npm test` runs the full suite and generates:

- HTML report: `playwright-report/index.html`
- JUnit XML report: `test-results/junit.xml`

Open the HTML report after a run with `npm run test:report`.
Create a PDF summary from the latest JUnit results with `npm run test:pdf`.
The generated PDF is saved to `reports/saucedemo-test-report.pdf` and includes
the latest execution results, the test-type inventory, and the defect register.

See [docs/TEST-STRATEGY.md](docs/TEST-STRATEGY.md) for the full manual and
automated test-case catalogue, smoke checklist, and defect-tracking guidance.

GitHub Actions runs the end-to-end suite in Chromium, Firefox, and WebKit on
pushes and pull requests targeting `main`. Each browser job uploads its HTML
and JUnit reports as a separate artifact, including when tests fail.

Tests use the supplied SauceDemo standard account by default. Override credentials
or the target URL with `SAUCE_USERNAME`, `SAUCE_PASSWORD`, and `BASE_URL`
environment variables when needed.

The regression suite covers successful and rejected logins, catalog navigation
and sorting, product details, cart operations, required checkout fields, checkout
cancellation, order totals and completion, and logout. Smoke and negative subsets
can be selected independently. This is broad automated functional coverage, not
a guarantee of every possible input or browser/device combination.
Playwright also saves traces, screenshots, and video for failures.
