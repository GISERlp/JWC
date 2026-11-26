import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const projectDir = path.resolve(frontendDir, '..');
const workflowRoot = path.resolve(projectDir, '..', '..');

const require = createRequire(path.join(workflowRoot, 'package.json'));
const { chromium } = require('playwright');

const round = process.argv[2] || 'round-1';
const baseUrl = process.argv[3] || 'http://127.0.0.1:5173';
const outDir = path.join(projectDir, 'qa', 'screenshots', round);
fs.mkdirSync(outDir, { recursive: true });

async function scrollThroughPage(page) {
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 250));
    window.scrollTo({ top: 0, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 750));
  });
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const report = {
    round,
    baseUrl,
    capturedAt: new Date().toISOString(),
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
    viewports: {},
    geometry1920: null
  };

  try {
    const viewports =
      round === 'round-1'
        ? [
            { name: '1920x1080', width: 1920, height: 1080 },
            { name: '1440x900', width: 1440, height: 900 }
          ]
        : [
            { name: '1920x1080', width: 1920, height: 1080 },
            { name: '1440x900', width: 1440, height: 900 },
            { name: '1366x768', width: 1366, height: 768 },
            { name: '768x1024', width: 768, height: 1024 },
            { name: '390x844', width: 390, height: 844 }
          ];

    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1
      });
      const page = await context.newPage();

      // Block external network requests so local offline independence is continuously verified
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost') || url.startsWith('data:') || url.startsWith('blob:')) {
          route.continue();
        } else {
          route.abort();
        }
      });

      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          report.consoleErrors.push({ viewport: vp.name, text: msg.text() });
        }
      });
      page.on('pageerror', (err) => {
        report.pageErrors.push({ viewport: vp.name, text: String(err) });
      });
      page.on('requestfailed', (req) => {
        if (req.url().startsWith('http://127.0.0.1')) {
          report.failedRequests.push({ viewport: vp.name, url: req.url(), error: req.failure()?.errorText });
        }
      });

      await page.goto(baseUrl, { waitUntil: 'networkidle' });
      await page.waitForTimeout(600);

      // Pause banner autoplay for deterministic screenshot framing
      const pauseBtn = page.locator('.hero-banner__pause');
      if (await pauseBtn.count()) {
        const label = await pauseBtn.getAttribute('aria-label');
        if (label && label.includes('暂停')) {
          await pauseBtn.click();
          await page.waitForTimeout(150);
        }
      }

      await page.screenshot({ path: path.join(outDir, `home-viewport-${vp.name}.png`), fullPage: false });

      // Scroll through page to trigger all IntersectionObserver reveals cleanly before fullPage screenshot
      await scrollThroughPage(page);
      await page.waitForTimeout(450);

      const metrics = await page.evaluate(() => {
        const docEl = document.documentElement;
        const imgs = Array.from(document.querySelectorAll('img'));
        const brokenImgs = imgs.filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.getAttribute('src'));
        const hiddenSections = Array.from(document.querySelectorAll('.reveal-block')).filter(
          (el) => parseFloat(getComputedStyle(el).opacity) < 0.9
        ).length;
        return {
          scrollWidth: docEl.scrollWidth,
          innerWidth: window.innerWidth,
          hasHorizontalOverflow: docEl.scrollWidth > window.innerWidth + 1,
          scrollHeight: document.body.scrollHeight,
          totalImages: imgs.length,
          brokenImages: brokenImgs,
          stuckHiddenSections: hiddenSections
        };
      });

      report.viewports[vp.name] = metrics;

      if (vp.name === '1920x1080' || vp.name === '390x844' || round !== 'round-1') {
        await page.screenshot({ path: path.join(outDir, `home-full-${vp.name}.png`), fullPage: true });
      }

      if (vp.name === '1920x1080') {
        report.geometry1920 = await page.evaluate(() => {
          const rect = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { width: Math.round(r.width), height: Math.round(r.height), top: Math.round(r.top), left: Math.round(r.left) };
          };
          return {
            header: rect('#fixedNav'),
            container: rect('.portal-header__inner'),
            hero: rect('.hero-banner'),
            serviceBar: rect('.service-bar__desktop'),
            activeServiceTab: rect('.service-bar__item.is-active'),
            footer: rect('.portal-footer')
          };
        });

        // Interactive state 1: Hover desktop nav dropdown ("机构设置")
        const navItem = page.locator('.portal-nav__item').nth(1);
        await navItem.hover();
        await page.waitForTimeout(380);
        await page.screenshot({ path: path.join(outDir, 'state-nav-dropdown-1920.png'), fullPage: false });
        await page.mouse.move(10, 500);
        await page.waitForTimeout(320);

        // Interactive state 2: Switch Service Bar to Tab 2 ("教师服务")
        const teacherTab = page.locator('.service-bar__item').nth(1);
        await teacherTab.hover();
        await page.waitForTimeout(560);
        await page.screenshot({ path: path.join(outDir, 'state-service-teacher-1920.png'), fullPage: false });

        // Interactive state 3: Open Search Dialog & type query
        await page.locator('.portal-header__search-btn').click();
        await page.waitForTimeout(500);
        await page.locator('.search-dialog-box__input').fill('本科教学');
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(outDir, 'state-search-dialog-1920.png'), fullPage: false });
        await page.keyboard.press('Escape');
        await page.waitForTimeout(350);

        // Inner pages in round-2+
        if (round !== 'round-1') {
          await page.goto(`${baseUrl}/category/tongzhigonggao`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(450);
          await scrollThroughPage(page);
          await page.screenshot({ path: path.join(outDir, 'category-notices-1920.png'), fullPage: true });

          await page.goto(`${baseUrl}/category/jiaoxuexinwendongtai`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(450);
          await scrollThroughPage(page);
          await page.screenshot({ path: path.join(outDir, 'category-news-1920.png'), fullPage: true });

          await page.goto(`${baseUrl}/category/jigoushezhi`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(450);
          await page.screenshot({ path: path.join(outDir, 'category-directory-1920.png'), fullPage: true });

          await page.goto(`${baseUrl}/article/notice-1`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(450);
          await page.screenshot({ path: path.join(outDir, 'article-detail-1920.png'), fullPage: true });

          await page.goto(`${baseUrl}/article/news-1`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(450);
          await page.screenshot({ path: path.join(outDir, 'article-news-photo-1920.png'), fullPage: true });

          await page.goto(`${baseUrl}/non-existent-route`, { waitUntil: 'networkidle' });
          await page.waitForTimeout(350);
          await page.screenshot({ path: path.join(outDir, 'not-found-1920.png'), fullPage: false });
        }
      }

      if (vp.name === '390x844' && round !== 'round-1') {
        await page.locator('.mobile-header__icon-btn').nth(1).click();
        await page.waitForTimeout(350);
        await page.screenshot({ path: path.join(outDir, 'state-mobile-drawer-390.png'), fullPage: false });

        await page.goto(`${baseUrl}/category/tongzhigonggao`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(outDir, 'category-notices-390.png'), fullPage: true });
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(outDir, 'audit-summary.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
