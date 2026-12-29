import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('health check', async ({ request }) => {
  const response = await request.get('/health');
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'ok' });
});

test('creates a task', async ({ request }) => {
  const title = `api-${randomUUID()}`;
  const created = await request.post('/api/tasks', { data: { title } });
  expect(created.status()).toBe(201);
  const tasks = await (await request.get('/api/tasks')).json();
  expect(tasks).toContainEqual({ title });
});

test('rejects an empty title', async ({ request }) => {
  const response = await request.post('/api/tasks', { data: { title: '' } });
  expect(response.status()).toBe(422);
});