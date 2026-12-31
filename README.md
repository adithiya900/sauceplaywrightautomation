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
npm run test:runtime
npm run test:availability
npm run test:a11y
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:mobile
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

`npm run test:mobile` runs the smoke-tagged login, cart, and checkout journey
using Pixel 7 mobile emulation in Chromium.

`npm run test:runtime` runs a Chromium check across the critical shopping
journey and fails on uncaught page exceptions or browser console errors. This
runtime-health check is also included in the smoke subset.

The accessibility suite scans the login, product catalog, and cart in Chromium
for automatically detectable WCAG 2.0/2.1 A/AA violations. It is also included
in the full cross-browser suite; use `npm run test:a11y` to run it by itself.
Automated scans do not replace manual keyboard, screen-reader, or usability
checks.

`npm run test:availability` checks that the configured storefront responds
successfully with an HTML page containing the SauceDemo title. GitHub Actions
runs this lightweight check alongside the cross-browser and mobile suites.

`npm test` runs the full suite and generates:

- HTML report: `playwright-report/index.html`
- JUnit XML report: `test-results/junit.xml`

Open the HTML report after a run with `npm run test:report`.
Create a PDF summary from the latest JUnit results with `npm run test:pdf`.
The generated PDF is saved to `reports/saucedemo-test-report.pdf` and includes
the latest execution results, the test-type inventory, and the defect register.

Download a generated test artifact to the local `downloads/` folder with:

```powershell
npm run test:download -- --file html
npm run test:download -- --file junit
npm run test:download -- --file pdf
```

Run `npm run test:download -- --list` to show the available artifacts, or run
`npm run test:download` without arguments to choose an artifact interactively.
The HTML, JUnit XML, and PDF files must already exist, so run the relevant tests
or `npm run test:pdf` before downloading them.

See [docs/TEST-STRATEGY.md](docs/TEST-STRATEGY.md) for the full manual and
automated test-case catalogue, smoke checklist, and defect-tracking guidance.

GitHub Actions checks storefront availability and runs the end-to-end suite in
Chromium, Firefox, and WebKit, plus the smoke-tagged journey with Pixel 7
mobile emulation, on pushes and pull requests targeting `main`. Each job
uploads its HTML and JUnit reports as a separate artifact, including when
tests fail.

Tests use the supplied SauceDemo standard account by default. Override credentials
or the target URL with `SAUCE_USERNAME`, `SAUCE_PASSWORD`, and `BASE_URL`
environment variables when needed.

The regression suite covers successful and rejected logins, catalog navigation
and sorting, product details, cart operations (including cart persistence after
refresh), required checkout fields, checkout cancellation, order totals and
completion, and logout. Smoke and negative subsets can be selected independently.
This is broad automated functional coverage, not a guarantee of every possible
input or browser/device combination.
Playwright also saves traces, screenshots, and video for failures.
