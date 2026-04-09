// Script Playwright — récupère liens SOTD + extrait patterns design
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await ctx.newPage();

  console.log('→ awwwards SOTD list');
  await page.goto('https://www.awwwards.com/websites/sites_of_the_day/', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => window.scrollBy(0, 1500));
  await page.waitForTimeout(2000);

  // Extract any links to /sites/...
  const links = await page.evaluate(() => {
    const set = new Set();
    document.querySelectorAll('a[href*="/sites/"]').forEach(a => {
      if (a.href.match(/\/sites\/[a-z0-9-]+$/i)) set.add(a.href);
    });
    return [...set].slice(0, 15);
  });

  console.log('Found', links.length, 'site links');
  fs.writeFileSync('awwwards-links.json', JSON.stringify(links, null, 2));

  // For each, get the actual website URL by visiting awwwards page
  const sites = [];
  for (let i = 0; i < Math.min(links.length, 10); i++) {
    try {
      console.log('  → ' + (i+1) + '/' + Math.min(links.length, 10) + ' ' + links[i]);
      await page.goto(links[i], { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(1500);
      const data = await page.evaluate(() => {
        const title = document.querySelector('h1, [class*="heading"]')?.innerText?.trim();
        const visit = document.querySelector('a[href^="http"]:not([href*="awwwards.com"]):not([href*="facebook"]):not([href*="twitter"]):not([href*="instagram"])');
        const tags = Array.from(document.querySelectorAll('a[href*="/websites/"], .tags a, [class*="tag"]'))
          .map(a => a.innerText?.trim()).filter(Boolean).slice(0, 10);
        return {
          title,
          target: visit?.href,
          tags
        };
      });
      sites.push({ awwwardsPage: links[i], ...data });
    } catch (e) {
      sites.push({ awwwardsPage: links[i], error: e.message });
    }
  }

  fs.writeFileSync('awwwards-sites.json', JSON.stringify(sites, null, 2));
  console.log('\nSites:');
  sites.forEach((s,i) => console.log(`  [${i+1}] ${s.title || '?'} → ${s.target || '?'}`));

  await browser.close();
})();
