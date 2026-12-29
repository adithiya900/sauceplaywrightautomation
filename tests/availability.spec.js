const { test, expect } = require('@playwright/test');

test('storefront responds with the SauceDemo page', { tag: '@availability' }, async ({ request }) => {
  const response = await request.get('/');

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/html');
  const body = await response.text();
  expect(body).toContain('Swag Labs');
});
