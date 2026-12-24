const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const resultsPath = path.join(process.cwd(), 'test-results', 'junit.xml');
const outputPath = path.join(process.cwd(), 'reports', 'saucedemo-test-report.pdf');

if (!fs.existsSync(resultsPath)) {
  throw new Error('JUnit results not found. Run "npm test" before creating the PDF report.');
}

const xml = fs.readFileSync(resultsPath, 'utf8');
const summaryTag = xml.match(/<testsuites\b([^>]*)>/);
if (!summaryTag) {
  throw new Error('JUnit results do not contain a testsuites summary.');
}

function attribute(attributes, name) {
  const match = attributes.match(new RegExp(`${name}="([^"]*)"`));
  return match ? match[1] : '';
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

const summary = summaryTag[1];
const total = Number(attribute(summary, 'tests'));
const failures = Number(attribute(summary, 'failures'));
const errors = Number(attribute(summary, 'errors'));
const skipped = Number(attribute(summary, 'skipped'));
const passed = total - failures - errors - skipped;
const generatedAt = new Date().toLocaleString();
const cases = Array.from(xml.matchAll(/<testcase\b([^>]*)>([\s\S]*?)<\/testcase>/g));

if (cases.length === 0) {
  throw new Error('JUnit results contain no test cases.');
}

const rows = cases.map(([, attributes, body]) => {
  const failed = /<(failure|error)\b/.test(body);
  const wasSkipped = /<skipped\b/.test(body);
  const status = failed ? 'FAIL' : wasSkipped ? 'SKIPPED' : 'PASS';
  const name = attribute(attributes, 'name').replaceAll('›', '-');
  const duration = Number(attribute(attributes, 'time') || 0).toFixed(2);

  return `<tr>
    <td>${escapeHtml(name)}</td>
    <td class="status ${status.toLowerCase()}">${status}</td>
    <td class="duration">${duration}s</td>
  </tr>`;
}).join('');

const testTypes = [
  ['Smoke', 'Critical login, cart, and checkout journey'],
  ['Negative', 'Invalid login credentials and required checkout fields'],
  ['Regression', 'Automated functional baseline across login, catalog, cart, and checkout'],
  ['Ad hoc / exploratory', 'Manual input, navigation, and recovery exploration'],
  ['Compatibility / responsive', 'Manual browser and viewport coverage'],
  ['Accessibility / usability', 'Automated axe-core WCAG scan plus manual keyboard, assistive-technology, and clarity checks'],
  ['Performance / integration / security', 'Requires dedicated measurements, access, and authorization']
];
const typeRows = testTypes.map(([type, coverage]) =>
  `<tr><td>${escapeHtml(type)}</td><td>${escapeHtml(coverage)}</td></tr>`
).join('');
const defectRows = [
  ['None confirmed', 'No confirmed application defects are reported by the automated run.'],
  ['Unverified candidates', 'Responsive layout, cart persistence, transient-network recovery, accessibility feedback, and performance thresholds require investigation.']
].map(([status, detail]) =>
  `<tr><td>${escapeHtml(status)}</td><td>${escapeHtml(detail)}</td></tr>`
).join('');

const status = failures + errors === 0 ? 'PASSED' : 'FAILED';
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>SauceDemo End-to-End Test Report</title>
  <style>
    @page { size: A4; margin: 18mm 15mm 18mm; }
    * { box-sizing: border-box; }
    body { font-family: Arial, sans-serif; color: #17212b; font-size: 10pt; }
    h1 { margin: 0 0 6px; color: #193b55; font-size: 24pt; }
    .subtitle { color: #526170; margin-bottom: 20px; }
    .result { display: inline-block; padding: 6px 12px; border-radius: 4px; background: #e4f5ea; color: #17653a; font-weight: bold; }
    .failed { background: #fde8e7; color: #9c2520; }
    .summary { display: flex; gap: 12px; margin: 18px 0 22px; }
    .metric { flex: 1; border: 1px solid #d5dee6; border-radius: 5px; padding: 12px; }
    .metric strong { display: block; font-size: 18pt; margin-top: 5px; }
    h2 { color: #193b55; font-size: 14pt; margin-top: 22px; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; background: #193b55; color: white; }
    th, td { padding: 8px; border: 1px solid #d5dee6; vertical-align: top; }
    tr { break-inside: avoid; }
    .status { font-weight: bold; }
    .pass { color: #17653a; }
    .fail { color: #9c2520; }
    .skipped { color: #735a11; }
    .duration { text-align: right; white-space: nowrap; }
    .note { margin-top: 20px; color: #526170; font-size: 9pt; }
    .section-note { color: #526170; font-size: 9pt; }
  </style>
</head>
<body>
  <h1>SauceDemo Test Report</h1>
  <div class="subtitle">End-to-end browser tests | https://www.saucedemo.com</div>
  <span class="result ${status === 'FAILED' ? 'failed' : ''}">${status}</span>
  <div class="summary">
    <div class="metric">Total tests<strong>${total}</strong></div>
    <div class="metric">Passed<strong>${passed}</strong></div>
    <div class="metric">Failed<strong>${failures + errors}</strong></div>
    <div class="metric">Skipped<strong>${skipped}</strong></div>
  </div>
  <p><strong>Generated:</strong> ${escapeHtml(generatedAt)}</p>
  <h2>Test case results</h2>
  <table>
    <thead><tr><th>Test case</th><th>Status</th><th>Duration</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <h2>Testing types and coverage</h2>
  <table>
    <thead><tr><th>Type</th><th>Scope</th></tr></thead>
    <tbody>${typeRows}</tbody>
  </table>
  <h2>Defect register</h2>
  <table>
    <thead><tr><th>Finding status</th><th>Details</th></tr></thead>
    <tbody>${defectRows}</tbody>
  </table>
  <p class="section-note">Manual-only areas are recommendations, not completed tests. Candidate areas are unverified and are not confirmed defects.</p>
  <p class="note">Results are generated from the latest Playwright JUnit report. They describe this test run and do not guarantee coverage of every possible input or environment.</p>
</body>
</html>`;

async function createPdf() {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.pdf({
      path: outputPath,
      format: 'A4',
      printBackground: true,
      margin: { top: '18mm', right: '15mm', bottom: '18mm', left: '15mm' },
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: '<div style="font:9px Arial;color:#526170;width:100%;text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'
    });
  } finally {
    await browser.close();
  }
  console.log(`PDF report created: ${outputPath}`);
}

createPdf();
