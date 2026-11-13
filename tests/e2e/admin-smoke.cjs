const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.type(), msg.text()));
  page.on('response', resp => {
    if (resp.url().includes('/api/')) {
      console.log('API RESPONSE:', resp.url(), resp.status());
    }
  });

  await page.goto('https://bothrabuildtech-mxx9-ten.vercel.app/admin/login', { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', 'admin@bothrabuildtech.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');

  await page.waitForTimeout(3000);
  console.log('Final URL:', page.url());

  await browser.close();
})();
