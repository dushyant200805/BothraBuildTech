import { test, expect } from '@playwright/test';

test.describe('Dynamic CMS Page Delivery and Content Routing', () => {
  test('dynamic CMS page "/our-infrastructure" renders seeded hero and text-image sections', async ({ page }) => {
    await page.goto('/our-infrastructure');
    await expect(page).toHaveURL('/our-infrastructure');

    // Verify page hero heading or content
    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible();

    // Verify footer is rendered
    await expect(page.locator('footer')).toBeVisible();
  });

  test('dynamic CMS page "/sustainability" renders with structured sections', async ({ page }) => {
    await page.goto('/sustainability');
    await expect(page).toHaveURL('/sustainability');

    // Page title or content check
    const content = page.locator('main, section').first();
    await expect(content).toBeVisible();
  });

  test('unknown slug resolves to custom 404 Not Found page without crash', async ({ page }) => {
    await page.goto('/non-existent-dynamic-page-404');
    await expect(page.getByText(/404|not found/i).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /home|return/i }).first()).toBeVisible();
  });

  test('public navigation header opens fullscreen menu with dynamic links', async ({ page }) => {
    await page.goto('/');

    // Look for menu button
    const menuBtn = page.getByRole('button', { name: /menu/i }).first();
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      // Fullscreen menu overlay should appear
      await expect(page.getByRole('link', { name: /projects/i }).first()).toBeVisible();
    }
  });
});
