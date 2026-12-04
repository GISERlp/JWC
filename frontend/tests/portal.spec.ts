import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect, type Page } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectDir = path.resolve(__dirname, '..', '..');

const observedHome = JSON.parse(
  fs.readFileSync(path.join(projectDir, 'content', 'lzu', 'home-observed-20261125.json'), 'utf8')
);
const observedSiteMap = JSON.parse(
  fs.readFileSync(path.join(projectDir, 'content', 'lzu', 'site-map.json'), 'utf8')
);

async function enforceOffline(page: Page) {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (
      url.startsWith('http://127.0.0.1') ||
      url.startsWith('http://localhost') ||
      url.startsWith('data:') ||
      url.startsWith('blob:')
    ) {
      route.continue();
    } else {
      route.abort();
    }
  });
}

async function scrollFullPage(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(320, Math.floor(window.innerHeight * 0.75));
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 70));
    }
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 650));
  });
}

test.describe('LZU Academic Affairs Portal V1 — E2E & Compliance Suite', () => {
  test('1. Offline independence, zero runtime errors, zero broken images, and brand/security guardrails', async ({
    page
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedLocalRequests: string[] = [];

    await enforceOffline(page);
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));
    page.on('requestfailed', (req) => {
      if (req.url().startsWith('http://127.0.0.1')) {
        failedLocalRequests.push(`${req.url()} (${req.failure()?.errorText})`);
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await scrollFullPage(page);
    await page.waitForTimeout(300);

    const audit = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      const imgs = Array.from(document.querySelectorAll('img'));
      const brokenImgs = imgs
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'));
      const badHrefs = Array.from(document.querySelectorAll('a[href]'))
        .map((a) => a.getAttribute('href') || '')
        .filter((href) => href === '#' || href.toLowerCase().startsWith('javascript:'));
      return {
        bodyText,
        imgCount: imgs.length,
        brokenImgs,
        iframeCount: document.querySelectorAll('iframe').length,
        passwordInputCount: document.querySelectorAll('input[type="password"]').length,
        badHrefs,
        hiddenReveals: Array.from(document.querySelectorAll('.reveal-block')).filter(
          (el) => parseFloat(getComputedStyle(el).opacity) < 0.9
        ).length
      };
    });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(failedLocalRequests).toEqual([]);
    expect(audit.imgCount).toBeGreaterThanOrEqual(15);
    expect(audit.brokenImgs).toEqual([]);
    expect(audit.iframeCount).toBe(0);
    expect(audit.passwordInputCount).toBe(0);
    expect(audit.badHrefs).toEqual([]);
    expect(audit.hiddenReveals).toBe(0);

    // LZU identity present, zero SDU leakage
    expect(audit.bodyText).toContain('兰州大学');
    expect(audit.bodyText).toContain('改造演示原型');
    expect(audit.bodyText).toContain('官方原文页核实');
    expect(audit.bodyText).not.toContain('山东大学');
    expect(audit.bodyText).not.toContain('本科生院');
    expect(audit.bodyText).not.toContain('山大');
    expect(audit.bodyText).not.toContain('bkjx.sdu.edu.cn');

    // No dormant AI floating chat widget rendered on V1 homepage
    await expect(page.locator('[data-assistant-widget]')).toHaveCount(0);
  });

  test('2. Five-viewport responsive zero horizontal overflow', async ({ browser }) => {
    const viewports = [
      { width: 1920, height: 1080 },
      { width: 1440, height: 900 },
      { width: 1366, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 }
    ];

    for (const vp of viewports) {
      const context = await browser.newContext({ viewport: vp });
      const page = await context.newPage();
      await enforceOffline(page);
      await page.goto('/', { waitUntil: 'networkidle' });
      await scrollFullPage(page);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(
        overflow.scrollWidth,
        `Viewport ${vp.width}x${vp.height} should have zero horizontal overflow`
      ).toBeLessThanOrEqual(overflow.innerWidth + 1);

      await context.close();
    }
  });

  test('3. Header dropdown, Hero banner controls, Service Accordion 4 tabs, Search dialog, and BackToTop', async ({
    page
  }) => {
    await enforceOffline(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    // Nav hover dropdown
    const navItem = page.locator('.portal-nav__item').nth(1); // 机构设置
    await navItem.hover();
    await expect(navItem.locator('.portal-subnav')).toBeVisible();
    await expect(navItem.locator('.portal-subnav__link').first()).toContainText('教务处简介');

    // Hero pause toggle & manual slide switch
    const pauseBtn = page.locator('.hero-banner__pause');
    await expect(pauseBtn).toBeVisible();
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute('aria-label', /恢复|播放/);
    await page.locator('.hero-banner__arrow--next').click();

    // Service accordion switching across all 4 tabs
    for (let i = 0; i < 4; i++) {
      const item = page.locator('.service-bar__item').nth(i);
      await item.locator('.service-bar__trigger').click();
      await expect(item).toHaveClass(/is-active/);
      await expect
        .poll(async () => (await item.boundingBox())?.width ?? 0, { timeout: 2500 })
        .toBeGreaterThan(850);
    }

    // Search dialog open, filter, and Escape close
    await page.locator('.portal-header__search-btn').click();
    const searchInput = page.locator('.search-dialog-box__input');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('本科教学');
    await expect(page.locator('.search-dialog-box__result-link').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.search-dialog-box')).not.toHaveClass(/is-open/);

    // Scroll down triggers header solid state and BackToTop button
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await expect(page.locator('#fixedNav')).toHaveClass(/is-scrolled/);
    const backTop = page.locator('.back-to-top');
    await expect(backTop).toBeVisible();
    await backTop.click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 3500 }).toBeLessThan(80);
  });

  test('4. Category list pagination, tag filtering, sidebar switching, and directory mode', async ({
    page
  }) => {
    await enforceOffline(page);
    await page.goto('/category/tongzhigonggao', { waitUntil: 'networkidle' });

    await expect(page.locator('.ny-right__title')).toHaveText('通知公告');
    await expect(page.locator('.ny-notice-row')).toHaveCount(6);

    // Go to page 2 (remaining 4 of 10 real notices)
    await page.locator('.ny-page-btn', { hasText: '下页' }).click();
    await expect(page.locator('.ny-notice-row')).toHaveCount(4);

    // Switch via left sidebar to Teaching News
    await page.locator('.ny-subnav__link', { hasText: '教学新闻动态' }).click();
    await expect(page).toHaveURL(/\/category\/jiaoxuexinwendongtai/);
    await expect(page.locator('.ny-news-row')).toHaveCount(6);

    // Directory category with verified children
    await page.goto('/category/jigoushezhi', { waitUntil: 'networkidle' });
    await expect(page.locator('.ny-dir-card')).toHaveCount(4);
  });

  test('5. Article detail honest official-link CTA, prev/next navigation, assistant hook & 404 route', async ({
    page
  }) => {
    await enforceOffline(page);
    await page.goto('/article/notice-1', { waitUntil: 'networkidle' });

    await expect(page.locator('.article-inferred-badge')).toContainText('INFERRED');
    await expect(page.locator('.arc-files')).toBeVisible();
    const officialCta = page.locator('.article-cta-primary');
    await expect(officialCta).toHaveAttribute(
      'href',
      'https://jwc.lzu.edu.cn/tongzhigonggao/jiaoxuejianshe/2026/1117/340360.html'
    );

    // Navigate to next article
    await page.locator('.arc-sib-link').first().click();
    await expect(page).toHaveURL(/\/article\/notice-2/);

    // Article with verified local photo
    await page.goto('/article/news-1', { waitUntil: 'networkidle' });
    await expect(page.locator('.article-figure img')).toBeVisible();
    await expect(page.locator('.news-detail__pending')).toContainText('正文待补充');
    await expect(page.locator('.news-detail__paper a[target="_blank"]')).toHaveCount(0);

    // News with locally rendered content
    await page.goto('/article/news-6', { waitUntil: 'networkidle' });
    await expect(page.locator('.news-detail__body h2')).toHaveText('报道摘要');
    await expect(page.locator('.news-detail__body p')).toHaveCount(3);
    await expect(page.locator('.news-detail__paper a[target="_blank"]')).toHaveCount(0);

    // Reserved assistant slot & 404 route
    await page.goto('/assistant', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toContainText('教务智能体接入位');

    await page.goto('/does-not-exist-test', { waitUntil: 'networkidle' });
    await expect(page.locator('.not-found__code')).toHaveText('404');
  });

  test('6. External quick-system URLs strictly match frozen LZU baseline & reduced-motion support', async ({
    browser
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await enforceOffline(page);
    await page.goto('/', { waitUntil: 'networkidle' });

    // Every quick business system href must exist in frozen LZU baseline site-map.json / home-observed
    const allowedUrls = new Set<string>(
      observedSiteMap.items.map((item: { url: string }) => item.url)
    );
    for (const group of observedHome.services || []) {
      for (const item of group.items || []) allowedUrls.add(item.url);
    }
    const renderedSystemUrls = await page
      .locator('.systems-grid a[href]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') || ''));

    expect(renderedSystemUrls).toHaveLength(8);
    for (const url of renderedSystemUrls) {
      expect(allowedUrls.has(url), `Quick system URL ${url} must come from frozen LZU baseline`).toBe(true);
    }

    // Under prefers-reduced-motion: reduce, all reveal-blocks must immediately be opacity 1
    const hiddenCount = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll('.reveal-block')).filter(
          (el) => parseFloat(getComputedStyle(el).opacity) < 0.9
        ).length
    );
    expect(hiddenCount).toBe(0);

    await context.close();
  });
});
