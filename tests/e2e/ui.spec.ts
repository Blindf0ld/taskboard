import { test, expect } from '@playwright/test';

test('adds a task in the UI', async ({ page }) => {
  const title = `ui-${crypto.randomUUID()}`;
  await page.goto('/');
  await page.getByLabel('New task').fill(title);
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByText(title)).toBeVisible();
});

test('a title of 101 characters is rejected', async ({ page }) => {
  const title = `ui-${crypto.randomUUID()}`.padEnd(101, 'x');
  await page.goto('/');
  await page.getByLabel('New task').fill(title);
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByText(title)).not.toBeVisible();
});

test('ask added through the API appears in the UI', async ({ page, request }) => {
  const title = `api-${crypto.randomUUID()}`;
  await request.post('/api/tasks', { data: { title } });
  await page.goto('/');
  await expect(page.getByText(title)).toBeVisible();
});