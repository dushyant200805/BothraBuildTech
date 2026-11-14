import { test, expect } from '@playwright/test';

test.describe('UI Restoration & Admin Routing Verification', () => {
  test('Authentic bespoke homepage UI is completely restored with all animations and components', async ({ page }) => {
    await page.goto('/');

    // 1. Home hero banner exists with authentic classes
    const homeHero = page.locator('.home-hero');
    await expect(homeHero).toBeVisible();

    // 2. Typewriter heading and typed lines exist
    const heroH1 = page.locator('.home-hero h1');
    await expect(heroH1).toBeVisible();
    const typedLines = page.locator('.home-hero__typed-line');
    expect(await typedLines.count()).toBeGreaterThanOrEqual(1);

    // 3. Intro section with ParallaxRevealImage exists
    const introSection = page.locator('.intro-section');
    await expect(introSection).toBeVisible();
    const introImg = page.locator('.intro-section .intro-image');
    await expect(introImg).toBeVisible();

    // 4. Statement band exists
    const statementBand = page.locator('.statement-band');
    await expect(statementBand).toBeVisible();

    // 5. Project preview with authentic .home-project-card and status pills
    const projectPreview = page.locator('.project-preview');
    await expect(projectPreview).toBeVisible();
    const projectCards = page.locator('.home-project-card');
    expect(await projectCards.count()).toBeGreaterThanOrEqual(1);
    const statusTags = page.locator('.project-status-tag');
    expect(await statusTags.count()).toBeGreaterThanOrEqual(1);

    // 6. Process section with 01, 02, 03 steps
    const processSection = page.locator('.process-section');
    await expect(processSection).toBeVisible();
    const processItems = page.locator('.process-item');
    expect(await processItems.count()).toBe(3);

    // 7. Group preview section
    const groupPreview = page.locator('.group-preview');
    await expect(groupPreview).toBeVisible();

    // 8. FAQ section with accordion
    const faqSection = page.locator('.faq-section');
    await expect(faqSection).toBeVisible();

    // 9. Testimonial marquee
    const marquee = page.locator('.testimonial-lanes');
    await expect(marquee).toBeVisible();

    // 10. Contact band ("Let's build what's next.")
    const contactBand = page.locator('.contact-band');
    await expect(contactBand).toBeVisible();

    // 11. Check Light Mode Hero Text Color Contrast
    const heroColor = await heroH1.evaluate((el) => window.getComputedStyle(el).color);
    expect(heroColor).toBe('rgb(255, 255, 255)');
  });

  test('Page hero contrast on interior pages in Light Mode', async ({ page }) => {
    for (const path of ['/about-us', '/projects', '/other-businesses', '/contact']) {
      await page.goto(path);
      const pageHero = page.locator('.page-hero');
      await expect(pageHero).toBeVisible();
      const heroH1 = page.locator('.page-hero h1');
      await expect(heroH1).toBeVisible();
      const color = await heroH1.evaluate((el) => window.getComputedStyle(el).color);
      expect(color).toBe('rgb(255, 255, 255)');
    }
  });

  test('Admin panel is not blank and renders correctly', async ({ page }) => {
    await page.goto('/admin');
    // Admin should show either Login form or Dashboard, never empty root
    await expect(page.locator('#root')).not.toBeEmpty();
    const hasAdminContent = await page.evaluate(() => {
      const text = document.body.innerText;
      return text.includes('Bothra') || text.includes('Sign in') || text.includes('Dashboard');
    });
    expect(hasAdminContent).toBe(true);
  });
});
