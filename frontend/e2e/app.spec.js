import { test, expect } from '@playwright/test';

test.describe('nidanLens_AI Core E2E Flows', () => {
  test('landing page loads with brand and tagline', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('nidanLens_AI').first()).toBeVisible();
    await expect(page.getByText(/Understand Your Reports/i)).toBeVisible();
  });

  test('unauthenticated user is redirected from /dashboard to /login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('navigates from landing page to register and login', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Get Started/i }).click();
    await expect(page).toHaveURL(/\/register/);
    await page.getByRole('link', { name: /Sign in/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });
});
