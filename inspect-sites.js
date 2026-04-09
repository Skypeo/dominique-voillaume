// Visite chaque site SOTD, prend un screenshot + extrait les patterns CSS clés
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const links = require('./awwwards-links.json');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await ctx.newPage();

  if (!fs.existsSync('shots')) fs.mkdirSync('shots');

  // Step 1: get external URL from each awwwards page
  const sites = [];
  for (let i = 0; i < links.length; i++) {
    try {
      console.log('  → ' + (i+1) + '/' + links.length + ' awwwards page');
      await page.goto(links[i], { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(1500);
      // The "Visit website" button on awwwards pages
      const target = await page.evaluate(() => {
        const btn = document.querySelector('a[target="_blank"][href^="http"]:not([href*="awwwards"]):not([href*="facebook"]):not([href*="twitter"]):not([href*="instagram"]):not([href*="linkedin"]):not([href*="youtube"])');
        return btn?.href;
      });
      const title = await page.title();
      sites.push({ awwwards: links[i], title, target });
    } catch (e) {
      sites.push({ awwwards: links[i], error: e.message });
    }
  }

  fs.writeFileSync('awwwards-targets.json', JSON.stringify(sites, null, 2));
  console.log('\nTargets:');
  sites.forEach((s,i) => console.log(`  [${i+1}] ${s.target || 'NONE'}`));

  // Step 2: visit each target, screenshot + extract patterns
  const inspections = [];
  for (let i = 0; i < sites.length; i++) {
    const s = sites[i];
    if (!s.target) continue;
    try {
      console.log('  → screenshot ' + (i+1) + ': ' + s.target);
      await page.goto(s.target, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(3000);

      const slug = (s.target.replace(/https?:\/\//,'').replace(/\/.*/,'').replace(/[^a-z0-9]/gi,'_'));
      const file = path.join('shots', `${String(i+1).padStart(2,'0')}_${slug}.png`);
      await page.screenshot({ path: file, fullPage: false });

      // Scroll a bit and second shot
      await page.evaluate(() => window.scrollBy(0, 1500));
      await page.waitForTimeout(1200);
      const file2 = path.join('shots', `${String(i+1).padStart(2,'0')}_${slug}_b.png`);
      await page.screenshot({ path: file2, fullPage: false });

      // Extract style fingerprint
      const sig = await page.evaluate(() => {
        const body = getComputedStyle(document.body);
        const h1 = document.querySelector('h1');
        const h1s = h1 ? getComputedStyle(h1) : null;
        // Check for common patterns
        const patterns = {
          bgColor: body.backgroundColor,
          textColor: body.color,
          fontFamily: body.fontFamily,
          h1FontFamily: h1s?.fontFamily,
          h1FontSize: h1s?.fontSize,
          h1FontWeight: h1s?.fontWeight,
          h1Transform: h1s?.textTransform,
          h1LetterSpacing: h1s?.letterSpacing,
          h1Text: h1?.innerText?.slice(0,80),
          // Detect heavy use of curves
          hasGsap: !!window.gsap || !!document.querySelector('script[src*="gsap"]'),
          hasLenis: !!window.lenis || !!document.querySelector('script[src*="lenis"]'),
          hasThree: !!window.THREE || !!document.querySelector('script[src*="three"]'),
          // Border radius collected from cards/buttons
          radii: Array.from(document.querySelectorAll('button, [class*="card"], [class*="btn"]')).slice(0,8).map(e => getComputedStyle(e).borderRadius),
          // First few section bg colors
          sectionBg: Array.from(document.querySelectorAll('section, main > div')).slice(0,4).map(e => getComputedStyle(e).backgroundColor)
        };
        return patterns;
      });

      inspections.push({ url: s.target, file, file2, sig });
    } catch (e) {
      inspections.push({ url: s.target, error: e.message });
    }
  }

  fs.writeFileSync('inspections.json', JSON.stringify(inspections, null, 2));
  console.log('\nDone. Screenshots in shots/, data in inspections.json');

  await browser.close();
})();
