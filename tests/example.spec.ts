import { test, expect } from '@playwright/test';

test.describe('J&R NW Construction - Website Tests', () => {

  test('Homepage loads correctly', async ({ page }) => {
    await page.goto('https://jandrnw.com/');
    await expect(page).toHaveTitle(/J&R NW Construction/);
  });

  test('Navigation links are visible', async ({ page }) => {
    await page.goto('https://jandrnw.com/');
    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Services' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Projects' })).toBeVisible();
  });

test('Contact form is visible', async ({ page }) => {
  await page.goto('https://jandrnw.com/');
  await expect(page.getByRole('button', { name: 'Get Free Estimate →' })).toBeVisible();
});

});