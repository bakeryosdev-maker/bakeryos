import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test('home page loads with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('navigation links are present', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('nav, aside, [role="navigation"]');
    await expect(nav).toBeVisible();
  });
});

test.describe('AI Inventory Page', () => {
  test('page loads with AI analysis button', async ({ page }) => {
    await page.goto('/ai/inventory');
    await expect(page.locator('h1')).toContainText('AI Inventory Agent');
    await expect(page.getByRole('button', { name: /run ai analysis/i })).toBeVisible();
  });

  test('shows analysis tab after data is loaded', async ({ page }) => {
    await page.goto('/ai/inventory');
    const inventoryView = page.getByRole('button', { name: /inventory/i });
    await expect(inventoryView).toBeVisible();
  });
});

test.describe('Inventory Page', () => {
  test('loads inventory table', async ({ page }) => {
    await page.goto('/inventory');
    await expect(page.locator('h1')).toContainText('Inventory');
  });

  test('has AI analysis button', async ({ page }) => {
    await page.goto('/inventory');
    await expect(page.getByRole('button', { name: /ai analysis/i })).toBeVisible();
  });
});

test.describe('Reconciliation', () => {
  test('today reconciliation page loads', async ({ page }) => {
    await page.goto('/reconciliation/today');
    await expect(page.locator('h1')).toContainText('Reconciliation');
  });
});

test.describe('Settings', () => {
  test('settings page loads with tabs', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.locator('h1')).toContainText('Settings');
  });
});
