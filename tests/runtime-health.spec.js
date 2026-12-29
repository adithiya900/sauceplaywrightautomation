const { test, expect } = require('@playwright/test');

const username = process.env.SAUCE_USERNAME || 'standard_user';
const password = process.env.SAUCE_PASSWORD || 'secret_sauce';

test('critical shopping journey has no uncaught browser errors', { tag: ['@smoke', '@runtime'] }, async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];

  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    const isBrowserPermissionsWarning =
      message.type() === 'error' &&
      message.text().includes('Permissions policy violation: unload is not allowed');

    if (message.type() === 'error' && !isBrowserPermissionsWarning) {
      consoleErrors.push(message.text());
    }
  });

  await page.goto('/');
  await page.getByPlaceholder('Username').fill(username);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();

  await page.locator('.inventory_item').filter({ hasText: 'Sauce Labs Backpack' })
    .getByRole('button', { name: 'Add to cart' }).click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await page.getByRole('button', { name: 'Checkout' }).click();
  await page.getByLabel('First Name').fill('Test');
  await page.getByLabel('Last Name').fill('Customer');
  await page.getByLabel('Zip/Postal Code').fill('12345');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Finish' }).click();

  await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
  expect(pageErrors, 'uncaught page errors').toEqual([]);
  expect(consoleErrors, 'browser console errors').toEqual([]);
});
