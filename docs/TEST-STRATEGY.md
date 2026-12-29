# SauceDemo test strategy and defect register

## Scope and execution

This project tests the public SauceDemo storefront at `https://www.saucedemo.com`
using Playwright and the standard test account. Automated coverage includes
browser-based functional checks, an HTTP availability check, and automated
accessibility scans; it does not prove production security, performance,
complete accessibility, or compatibility.

| Suite | Purpose | Run |
| --- | --- | --- |
| Smoke | Fast check of the critical login, add-to-cart, and order journey | `npm run test:smoke` |
| Runtime health | Capture uncaught page exceptions and console errors during the critical shopping journey | `npm run test:runtime` |
| Availability | Verify the configured storefront returns a successful HTML response | `npm run test:availability` |
| Mobile smoke | Run the smoke journey with Pixel 7 mobile emulation in Chromium | `npm run test:mobile` |
| Negative | Verify validation and rejected-input behavior | `npm run test:negative` |
| Regression | Run the automated functional baseline | `npm run test:regression` or `npm test` |
| Accessibility | Scan login, catalog, and cart for automated WCAG 2.0/2.1 A/AA violations | `npm run test:a11y` |

Tests in a category can be combined with `npx playwright test --grep
"@smoke\|@negative"` if needed. The regression suite runs in Chromium, Firefox, and WebKit; select one with
`npm run test:chromium`, `npm run test:firefox`, or `npm run test:webkit`.
The smoke-tagged journey also runs in Pixel 7 mobile emulation with
`npm run test:mobile`. CI runs each desktop browser and the mobile smoke job
independently on pushes and pull requests to `main`.
It also runs the availability check as a separate, browser-free job.

## Test-case catalogue

Priority: P1 = critical, P2 = important, P3 = useful follow-up. “Automated”
means present in this repository; “Manual” is a recommended test that needs
human observation or dedicated tooling before it can be considered covered.

| ID | Type | Priority | Test / expected result | Coverage |
| --- | --- | --- | --- | --- |
| SMK-01 | Smoke / positive | P1 | Standard user logs in and the six-product catalog appears | Automated |
| SMK-02 | Smoke / cart | P1 | Add two products; remove one; remaining product and badge stay in sync | Automated |
| SMK-03 | Smoke / end-to-end | P1 | Submit valid checkout details; totals are correct and confirmation appears | Automated |
| SMK-04 | Smoke / runtime | P1 | Critical shopping journey produces no uncaught page exceptions or browser console errors | Automated |
| NEG-01 | Negative / login | P1 | Empty username and password show the required-username message | Automated |
| NEG-02 | Negative / login | P1 | Missing password shows the required-password message | Automated |
| NEG-03 | Negative / login | P1 | Missing username shows the required-username message | Automated |
| NEG-04 | Negative / login | P1 | Unknown user and wrong password are rejected without leaving login | Automated |
| NEG-05 | Negative / login | P1 | Valid user with incorrect password is rejected | Automated |
| NEG-06 | Negative / login | P1 | Unknown username with otherwise valid password is rejected | Automated |
| NEG-07 | Negative / access | P1 | Locked-out account is rejected with a clear message | Automated |
| NEG-08 | Negative / checkout | P1 | Each required checkout field is validated independently | Automated |
| AV-01 | Availability | P1 | Storefront responds successfully with an HTML page containing the SauceDemo title | Automated |
| FUN-01 | Functional / catalog | P2 | Product names sort A–Z and Z–A | Automated |
| FUN-02 | Functional / catalog | P2 | Prices sort low-to-high and high-to-low | Automated |
| FUN-03 | Functional / navigation | P2 | Product details open and return to the catalog | Automated |
| FUN-04 | Functional / cart | P2 | Continue shopping returns to the catalog; an untouched cart is empty | Automated |
| FUN-05 | Functional / checkout | P2 | Cancel returns to cart; item total, tax, and grand total are accurate | Automated |
| FUN-06 | Functional / session | P2 | Logout returns to the login page | Automated |
| REG-01 | Regression | P1 | Run all automated test cases after a code or application change | Automated |
| ADH-01 | Ad hoc / input | P2 | Try leading/trailing spaces, long values, punctuation, and repeated submit; check validation and no broken layout | Manual |
| EXP-01 | Exploratory | P2 | Explore back/forward navigation, refresh, empty-cart transitions, and browser history | Manual |
| COMP-01 | Compatibility | P2 | Run the automated suite in Chromium, Firefox, and WebKit | Automated |
| RWD-01 | Responsive | P2 | Check login, catalog, cart, and checkout at narrow mobile and tablet widths | Manual |
| A11Y-01 | Accessibility | P2 | Automated WCAG 2.0/2.1 A/AA scan of login, catalog, and cart; keyboard-only flow, visible focus, contrast, and screen-reader announcements | Automated scan / manual checks still required |
| PERF-01 | Performance | P3 | Measure page-load and checkout response against an agreed performance budget | Manual / no budget defined |
| SEC-01 | Security | P1 | Review authentication, session handling, transport, and input handling with authorization | Manual / no security test performed |
| INT-01 | Integration | P2 | Verify application-to-service behavior and error handling when dependencies fail | Manual / internals unavailable |
| REC-01 | Recovery | P3 | Check behavior after reload, transient network failure, and interrupted checkout | Manual |
| US-01 | Usability | P3 | Review clarity of errors, cart feedback, and checkout progress with representative users | Manual |

## Smoke checklist

1. Open the storefront and confirm the login form is usable.
2. Log in using the configured standard account.
3. Confirm the catalog loads with six products.
4. Add a product and confirm the cart badge and cart contents.
5. Complete checkout with valid details and verify the order confirmation.
6. Confirm there are no uncaught page errors or unexpected navigation failures.

Items 1–5 have automated coverage in the smoke subset across Chromium, Firefox,
and WebKit. Browser-console errors and mobile-device observations are not
currently asserted by this suite.

## Defect register

No confirmed application defects are reported by this repository at the time of
writing. A passing test run is not evidence that the manual-only areas above are
defect-free. Record an issue only after reproducing it; do not treat the
exploratory suggestions below as known defects.

| ID | Area to investigate (not a confirmed defect) | Reproduction / evidence to capture | Status |
| --- | --- | --- | --- |
| CAND-01 | Layout or interaction changes at mobile/tablet widths | Record viewport, steps, screenshot, browser, and actual vs expected behavior | Unverified |
| CAND-02 | Cart state after refresh or browser back/forward | Record starting cart, navigation sequence, and resulting badge/items | Unverified |
| CAND-03 | Error handling after a transient network failure | Use an authorized test environment; capture request failure and user-visible recovery | Unverified |
| CAND-04 | Keyboard and assistive-technology feedback | Record focused element, key sequence, expected/actual announcement, and browser/AT | Unverified |
| CAND-05 | Slow or delayed responses | Record environment, timing data, repeat count, and agreed threshold | Unverified |

### Defect report template

For each reproduced defect, capture: defect ID and title; build/environment;
severity and priority; preconditions; numbered reproduction steps; expected and
actual results; reproducibility; screenshot/video/trace; owner; and status
(New, Triaged, In Progress, Fixed, Retest, or Closed). Do not assign severity
until impact is understood.

## Reporting

`npm test` creates the Playwright HTML and JUnit reports. After a successful test
run, `npm run test:pdf` creates `reports/saucedemo-test-report.pdf` with that
run's results and this catalogue's coverage summary. The PDF reflects the most
recent JUnit run, not a full manual QA certification.

The accessibility suite uses axe-core to identify automatically detectable
WCAG 2.0/2.1 A/AA issues on the login, catalog, and cart pages. It does not
assess every accessibility requirement; keyboard, screen-reader, and usability
checks remain manual.
