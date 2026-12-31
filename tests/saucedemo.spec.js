const { test, expect } = require('@playwright/test');

const username = process.env.SAUCE_USERNAME || 'standard_user';
const password = process.env.SAUCE_PASSWORD || 'secret_sauce';

test.describe('Login', { tag: '@regression' }, () => {
  test('logs in with the standard user credentials', { tag: '@smoke' }, async ({ page }) => {
    await login(page);

    await expect(page.getByText('Products', { exact: true })).toBeVisible();
    await expect(page.locator('.inventory_item')).toHaveCount(6);
  });

  for (const scenario of [
    { name: 'empty username and password', username: '', password: '', message: 'Username is required' },
    { name: 'missing password', username: 'standard_user', password: '', message: 'Password is required' },
    { name: 'missing username', username: '', password: 'secret_sauce', message: 'Username is required' },
    { name: 'invalid credentials', username: 'invalid_user', password: 'wrong_password', message: 'Username and password do not match' },
    { name: 'incorrect password for a valid user', username: 'standard_user', password: 'wrong_password', message: 'Username and password do not match' },
    { name: 'unknown username with a valid password', username: 'unknown_user', password: 'secret_sauce', message: 'Username and password do not match' },
    { name: 'locked-out account', username: 'locked_out_user', password: 'secret_sauce', message: 'Sorry, this user has been locked out' }
  ]) {
    test(`rejects ${scenario.name}`, { tag: '@negative' }, async ({ page }) => {
      await page.goto('/');
      await page.getByPlaceholder('Username').fill(scenario.username);
      await page.getByPlaceholder('Password').fill(scenario.password);
      await page.getByRole('button', { name: 'Login' }).click();

      await expect(page.getByRole('alert')).toContainText(scenario.message);
      await expect(page).toHaveURL('/');
    });
  }

  test('logs out and returns to the login page', async ({ page }) => {
    await login(page);
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByRole('button', { name: 'Logout' }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });
});

test.describe('Product catalog', { tag: '@regression' }, () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('sorts names A to Z and Z to A', async ({ page }) => {
    const sort = page.getByRole('combobox', { name: 'Sort products' });
    const names = page.locator('.inventory_item_name');

    await sort.selectOption('az');
    let displayedNames = await names.allTextContents();
    expect(displayedNames).toEqual([...displayedNames].sort());

    await sort.selectOption('za');
    displayedNames = await names.allTextContents();
    expect(displayedNames).toEqual([...displayedNames].sort().reverse());
  });

  test('sorts prices from low to high and high to low', async ({ page }) => {
    const sort = page.getByRole('combobox', { name: 'Sort products' });
    const prices = page.locator('.inventory_item_price');

    await sort.selectOption('lohi');
    let displayedPrices = await numericPrices(prices);
    expect(displayedPrices).toEqual([...displayedPrices].sort((a, b) => a - b));

    await sort.selectOption('hilo');
    displayedPrices = await numericPrices(prices);
    expect(displayedPrices).toEqual([...displayedPrices].sort((a, b) => b - a));
  });

  test('opens a product and returns to the catalog', async ({ page }) => {
    await page.getByRole('button', { name: 'View details for Sauce Labs Backpack' }).first().click();

    await expect(page).toHaveURL(/inventory-item\.html/);
    await expect(page.getByRole('button', { name: 'Back to products' })).toBeVisible();
    await page.getByRole('button', { name: 'Back to products' }).click();
    await expect(page).toHaveURL(/inventory\.html$/);
  });

  test('adds multiple products and removes only the selected product', { tag: '@smoke' }, async ({ page }) => {
    await addProduct(page, 'Sauce Labs Backpack');
    await addProduct(page, 'Sauce Labs Bike Light');
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
    await page.locator('[data-test="shopping-cart-link"]').click();

    await expect(page.locator('.cart_item')).toHaveCount(2);
    await page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' })
      .getByRole('button', { name: 'Remove' }).click();

    await expect(page.locator('.cart_item')).toHaveCount(1);
    await expect(page.getByText('Sauce Labs Bike Light', { exact: true })).toBeVisible();
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toHaveCount(0);
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
  });

  test('continues shopping from the cart', async ({ page }) => {
    await addProduct(page, 'Sauce Labs Backpack');
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.getByRole('button', { name: 'Continue Shopping' }).click();

    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('preserves the cart when the catalog page is refreshed', { tag: '@smoke' }, async ({ page }) => {
    await addProduct(page, 'Sauce Labs Backpack');
    await page.reload();

    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page.locator('.cart_item')).toHaveCount(1);
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
  });

  test('shows an empty cart when no products have been added', async ({ page }) => {
    await page.locator('[data-test="shopping-cart-link"]').click();

    await expect(page.getByText('Your Cart', { exact: true })).toBeVisible();
    await expect(page.locator('.cart_item')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeVisible();
  });
});

test.describe('Checkout', { tag: '@regression' }, () => {
  for (const scenario of [
    { field: 'First Name', missing: 'First Name', message: 'First Name is required' },
    { field: 'Last Name', missing: 'Last Name', message: 'Last Name is required' },
    { field: 'Zip/Postal Code', missing: 'Zip/Postal Code', message: 'Postal Code is required' }
  ]) {
    test(`requires ${scenario.field}`, { tag: '@negative' }, async ({ page }) => {
      await startCheckout(page);
      for (const field of ['First Name', 'Last Name', 'Zip/Postal Code']) {
        if (field !== scenario.missing) {
          await page.getByLabel(field).fill('Test');
        }
      }
      await page.getByRole('button', { name: 'Continue' }).click();

      await expect(page.getByRole('alert')).toContainText(scenario.message);
      await expect(page).toHaveURL(/checkout-step-one\.html$/);
    });
  }

  test('cancels checkout and returns to the cart', async ({ page }) => {
    await startCheckout(page);
    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page).toHaveURL(/cart\.html$/);
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
  });

  test('calculates totals and completes an order', { tag: '@smoke' }, async ({ page }) => {
    await startCheckout(page);
    await page.getByLabel('First Name').fill('Test');
    await page.getByLabel('Last Name').fill('Customer');
    await page.getByLabel('Zip/Postal Code').fill('12345');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
    await expect(page.getByText('Item total: $29.99')).toBeVisible();
    await expect(page.getByText('Tax: $2.40')).toBeVisible();
    await expect(page.getByText('Total: $32.39')).toBeVisible();

    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByText('Your order has been dispatched, and will arrive')).toBeVisible();
    await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
  });
});

async function login(page) {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill(username);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory\.html$/);
}

async function addProduct(page, name) {
  const product = page.locator('.inventory_item').filter({ hasText: name });
  await product.getByRole('button', { name: 'Add to cart' }).click();
}

async function startCheckout(page) {
  await login(page);
  await addProduct(page, 'Sauce Labs Backpack');
  await page.locator('[data-test="shopping-cart-link"]').click();
  await page.getByRole('button', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
}

async function numericPrices(priceLocator) {
  const prices = await priceLocator.allTextContents();
  return prices.map((price) => Number(price.replace('$', '')));
}
