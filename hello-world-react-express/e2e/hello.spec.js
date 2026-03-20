import { test, expect } from '@playwright/test';

test('hello world app shows heading and API message', async ({ page }) => {
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto('/');

  // Frontend: heading is visible
  await expect(page.locator('h1')).toHaveText('Hello World');

  // Backend: API response rendered on page
  await expect(page.getByTestId('api-message')).toHaveText('Hello from Express!');

  // No console errors
  expect(consoleErrors).toHaveLength(0);
});
