/**
 * 通知公告板块改版视觉回归截图（本机 dev server）。
 * 用法：node scripts/shots.mjs [baseUrl]
 * 输出：scripts/out/shots/*.png
 */
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, 'out/shots');
const base = process.argv[2] || 'http://127.0.0.1:5173';

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function shoot(name, opts = {}) {
  const { path = '/', viewport = { width: 1600, height: 1000 }, selector, hover, fullPage = false, scrollTo } = opts;
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'zh-CN' });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(900);

  if (scrollTo) {
    await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'instant' });
    }, scrollTo);
    await page.waitForTimeout(1200);
  }

  if (hover) {
    await page.hover(hover);
    await page.waitForTimeout(700);
  }

  const target = selector ? page.locator(selector).first() : page;
  await target.screenshot({ path: resolve(outDir, `${name}.png`), fullPage: selector ? false : fullPage });
  console.log('shot:', name, selector || fullPage ? '(element/full)' : '(viewport)');
  await context.close();
}

await shoot('home-notice', { scrollTo: '.notice-section', selector: '.notice-section' });
await shoot('home-notice-hover', {
  scrollTo: '.notice-section',
  selector: '.notice-section',
  hover: '.notice-card:nth-child(2) .notice-card__link'
});
await shoot('home-notice-mobile', {
  viewport: { width: 390, height: 900 },
  scrollTo: '.notice-section',
  selector: '.notice-section'
});
await shoot('list-notice', { path: '/category/tongzhigonggao', viewport: { width: 1600, height: 1200 } });
await shoot('list-notice-hover', {
  path: '/category/tongzhigonggao',
  viewport: { width: 1600, height: 1200 },
  hover: '.ny-notice-row:nth-child(2) .ny-notice-link'
});
await shoot('article-notice', { path: '/article/notice-1', viewport: { width: 1600, height: 1400 } });
await shoot('article-notice-mobile', {
  path: '/article/notice-1',
  viewport: { width: 390, height: 900 },
  fullPage: true
});

await browser.close();
console.log('done ->', outDir);
