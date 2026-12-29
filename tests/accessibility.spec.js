const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const username = process.env.SAUCE_USERNAME || 'standard_user';
const password = process.env.SAUCE_PASSWORD || 'secret_sauce';
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('Accessibility', { tag: '@a11y' }, () => {
  test('login page has no automated WCAG A/AA violations', async ({ page }) => {
    await page.goto('/');
    await expectNoAccessibilityViolations(page);
  });

  test('product catalog has no automated WCAG A/AA violations', async ({ page }) => {
    await login(page);
    await expectNoAccessibilityViolations(page);
  });

  test('cart has no automated WCAG A/AA violations', async ({ page }) => {
    await login(page);
    const product = page.locator('.inventory_item').filter({ hasText: 'Sauce Labs Backpack' });
    await product.getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('[data-test="shopping-cart-link"]').click();

    await expectNoAccessibilityViolations(page);
  });
});

async function login(page) {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill(username);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory\.html$/);
}

async function expectNoAccessibilityViolations(page) {
  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  const summary = results.violations.map(({ id, impact, help, nodes }) =>
    `${id} (${impact}; ${nodes.length} node(s)): ${help}`
  );

  expect(results.violations, summary.join('\n')).toEqual([]);
}
