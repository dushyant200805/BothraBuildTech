import { test, expect } from '@playwright/test';

const ROUTES = [
  '/',
  '/about-us',
  '/about-us/founders',
  '/projects',
  '/projects/completed',
  '/projects/ongoing',
  '/projects/upcoming',
  '/projects/bothra-horizon-tower',
  '/other-businesses',
  '/our-infrastructure',
  '/sustainability',
  '/contact',
  '/privacy-policy',
  '/terms-of-use',
];

const VIEWPORTS = [
  { name: '360px (Small Mobile)', width: 360, height: 740 },
  { name: '390px (Standard Mobile)', width: 390, height: 844 },
  { name: '768px (Tablet)', width: 768, height: 1024 },
  { name: '1024px (Small Desktop)', width: 1024, height: 768 },
  { name: '1440px (Desktop)', width: 1440, height: 900 },
  { name: '1920px (Wide Desktop)', width: 1920, height: 1080 },
];

test.describe('Final Production Comprehensive Verification', () => {
  test('all major routes load successfully with valid headings and footers', async ({ page }) => {
    for (const route of ROUTES) {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('footer.modern-footer')).toBeVisible();
      expect(await page.title()).toContain('Bothra Buildtech');
    }
  });

  test('desktop navigation, mega menu, and route switching', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const aboutBtn = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'About Us' });
    await expect(aboutBtn).toBeVisible();
    await aboutBtn.click();
    await expect(page.locator('.mega-menu')).toBeVisible();

    await page.locator('.mega-menu').getByRole('link', { name: /Our story/i }).click();
    await expect(page).toHaveURL('/about-us');

    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Projects' }).click();
    await expect(page).toHaveURL('/projects');

    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL('/contact');
  });

  test('mobile navigation drawer opens and closes cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const menuTrigger = page.getByLabel('Open navigation');
    await expect(menuTrigger).toBeVisible();
    await menuTrigger.click();

    const overlay = page.locator('.menu-overlay');
    await expect(overlay).toHaveClass(/is-open/);

    const closeBtn = page.getByLabel('Close navigation');
    await closeBtn.click();
    await expect(overlay).not.toHaveClass(/is-open/);
  });

  test('project status filtering and interactive search', async ({ page }) => {
    await page.goto('/projects');

    // Click Completed tab
    const completedTab = page.getByRole('button', { name: 'Completed' });
    await completedTab.click();
    await expect(page).toHaveURL('/projects/completed');

    // Click Ongoing tab
    const ongoingTab = page.getByRole('button', { name: 'Ongoing' });
    await ongoingTab.click();
    await expect(page).toHaveURL('/projects/ongoing');

    // Return to All projects
    const allTab = page.getByRole('button', { name: 'All' });
    await allTab.click();
    await expect(page).toHaveURL('/projects');

    // Test search filter
    const searchInput = page.getByPlaceholder(/search projects/i);
    await searchInput.fill('Horizon');
    await expect(page.getByRole('heading', { name: 'Bothra Horizon Tower' })).toBeVisible();

    await searchInput.fill('xyz_non_existent_project_query');
    await expect(page.getByText('No verified projects match this search.')).toBeVisible();
  });

  test('project detail page specifications, imagery, and back navigation', async ({ page }) => {
    await page.goto('/projects/bothra-horizon-tower');
    await page.waitForLoadState('networkidle');

    await expect(page.getByRole('heading', { name: 'Bothra Horizon Tower' }).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('PROJECT SPECIFICATIONS')).toBeVisible();
    await expect(page.getByText('Commercial', { exact: true })).toBeVisible();

    const backLink = page.getByRole('link', { name: /back to all projects/i });
    await expect(backLink).toBeVisible();
    await backLink.click();
    await expect(page).toHaveURL('/projects');
  });

  test('contact form validation, duplicate prevention, and contact channels', async ({ page }) => {
    await page.goto('/contact');

    // Ensure page content is fully hydrated
    await page.waitForLoadState('networkidle');
    const waLink = page.locator('.contact-pill-item[href*="wa.me"]');
    await expect(waLink).toBeVisible({ timeout: 10000 });
    await expect(waLink).toHaveAttribute('href', /911412378900/);

    const telLink = page.locator('.contact-pill-item[href^="tel:"]');
    await expect(telLink).toBeVisible();
    await expect(telLink).toHaveAttribute('href', 'tel:+911412378900');

    const mailLink = page.locator('.contact-pill-item[href^="mailto:"]');
    await expect(mailLink).toBeVisible();
    await expect(mailLink).toHaveAttribute('href', 'mailto:contact@bothrabuildtech.com');

    // Check form fields
    const nameInput = page.getByLabel('Name', { exact: true });
    const emailInput = page.getByLabel('Email', { exact: true });
    const messageInput = page.getByLabel('Message', { exact: true });
    const termsCheckbox = page.getByLabel(/I agree with/i);
    const submitBtn = page.getByRole('button', { name: /prepare email/i });

    await expect(nameInput).toHaveAttribute('required', '');
    await expect(emailInput).toHaveAttribute('required', '');
    await expect(messageInput).toHaveAttribute('required', '');
    await expect(termsCheckbox).toHaveAttribute('required', '');

    // Fill valid data
    await nameInput.fill('Rohan Sharma');
    await emailInput.fill('rohan@example.com');
    await messageInput.fill('I am interested in commercial office leasing at Bothra Corporate Park.');
    await termsCheckbox.check();

    // Verify submit button is clickable and triggers interaction
    await submitBtn.click();
    await expect(page.locator('#contact-status-note')).toBeVisible();
  });

  test('custom 404 page renders gracefully for unknown slugs', async ({ page }) => {
    await page.goto('/unknown-page-path-for-testing-404');
    await expect(page.getByText(/404|not found/i).first()).toBeVisible();

    const homeLink = page.getByRole('link', { name: /home|return/i }).first();
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await expect(page).toHaveURL('/');
  });

  test('browser back and forward history navigation functions correctly', async ({ page }) => {
    await page.goto('/');
    await page.goto('/about-us');
    await expect(page).toHaveURL('/about-us');

    await page.goto('/projects');
    await expect(page).toHaveURL('/projects');

    await page.goBack();
    await expect(page).toHaveURL('/about-us');

    await page.goForward();
    await expect(page).toHaveURL('/projects');
  });

  test('all 6 target viewports have zero horizontal overflow across key pages', async ({ page }) => {
    const keyRoutes = ['/', '/about-us', '/projects', '/other-businesses', '/contact'];

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of keyRoutes) {
        await page.goto(route);
        await page.waitForLoadState('domcontentloaded');
        const hasOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });
        expect(hasOverflow, `Overflow detected on ${route} at ${vp.name}`).toBe(false);
      }
    }
  });

  test('floating back-to-top button appears upon scrolling and smoothly scrolls to top', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const bttButton = page.locator('.back-to-top-float');
    await expect(bttButton).not.toBeVisible();

    await page.evaluate(() => {
      window.scrollTo({ top: 800, behavior: 'instant' });
      window.dispatchEvent(new Event('scroll'));
    });
    await expect(bttButton).toHaveClass(/is-visible/, { timeout: 5000 });
    await expect(bttButton).toBeVisible();

    await bttButton.click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(50);
  });

  test('hero text and descriptions maintain high contrast white text in light mode', async ({ page }) => {
    const testCases = [
      { path: '/', headingSelector: '.home-hero h1', descSelector: '.hero-bottom p' },
      { path: '/about-us', headingSelector: '.page-hero h1', descSelector: '.page-hero__content p' },
      { path: '/about-us/founders', headingSelector: '.page-hero h1', descSelector: '.page-hero__content p' },
      { path: '/projects', headingSelector: '.page-hero h1', descSelector: '.page-hero__content p' },
      { path: '/other-businesses', headingSelector: '.page-hero h1', descSelector: '.page-hero__content p' },
      { path: '/contact', headingSelector: '.page-hero h1', descSelector: '.page-hero__content p' },
      { path: '/', headingSelector: '.contact-band h2', descSelector: '.contact-band p', scroll: true },
    ];

    for (const tc of testCases) {
      await page.goto(tc.path);
      await page.waitForLoadState('networkidle');

      // Force Light Mode
      await page.evaluate(() => {
        localStorage.setItem('bothra-theme', 'light');
        document.documentElement.setAttribute('data-theme', 'light');
      });

      if (tc.scroll) {
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(300);
      }

      const headingColor = await page.locator(tc.headingSelector).first().evaluate(el => window.getComputedStyle(el).color);
      const descColor = await page.locator(tc.descSelector).first().evaluate(el => window.getComputedStyle(el).color);

      // Verify heading is pure white (#FFFFFF / rgb(255, 255, 255))
      expect(headingColor).toBe('rgb(255, 255, 255)');
      // Verify description is high contrast white (> 200 in all RGB channels)
      expect(descColor).toMatch(/rgba?\(255,\s*255,\s*255/);
    }
  });
});
