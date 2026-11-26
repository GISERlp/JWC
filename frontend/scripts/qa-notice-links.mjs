/**
 * 通知公告板块「跳转核查」自动化脚本（本地站点侧）。
 *
 * 核对内容：
 * 1. 首页 6 张通知卡片的跳转目标是否命中 /article/notice-N 详情页
 * 2. 列表页每一行的跳转是否命中同一篇文章
 * 3. 详情页「前往兰州大学官方原文」是否指向该条的官方 sourceUrl
 * 4. 「查看更多」是否进入 /category/tongzhigonggao 列表页
 *
 * 用法：node scripts/qa-notice-links.mjs [baseUrl]
 * 退出码：0 全部通过，1 存在失败项
 */
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const base = process.argv[2] || 'http://127.0.0.1:5173';
const notices = JSON.parse(await readFile(resolve(root, 'src/data/notices.json'), 'utf8'));
const byRoute = new Map(notices.map((n) => [n.localRoute, n]));

const rows = [];
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1500, height: 1000 }, locale: 'zh-CN' });
const page = await context.newPage();

// 1) 首页卡片 + 「查看更多」
await page.goto(base, { waitUntil: 'networkidle' });
const homeCards = await page.$$eval('.notice-card a', (as) =>
  as.map((a) => ({ href: a.getAttribute('href'), title: a.textContent.replace(/\s+/g, ' ').trim() }))
);
const moreHref = await page.getAttribute('.notice-section .portal-section-title__more', 'href');
rows.push({
  scope: '首页 / 查看更多',
  target: moreHref,
  expect: '/category/tongzhigonggao',
  ok: moreHref === '/category/tongzhigonggao'
});
console.log(`首页卡片 ${homeCards.length} 张 · 查看更多 → ${moreHref}`);

for (const card of homeCards) {
  const record = byRoute.get(card.href);
  rows.push({
    scope: '首页卡片',
    target: card.href,
    expect: record ? record.localRoute : '未知路由',
    ok: Boolean(record),
    title: record ? record.title : card.title
  });
}

// 2) 逐条打开详情页，核对标题与官方原文链接
for (const [route, record] of byRoute) {
  await page.goto(base + route, { waitUntil: 'networkidle' });
  const heading = (await page.textContent('.arc-tit__heading'))?.replace(/\s+/g, ' ').trim();
  const officialHref = await page.getAttribute('.article-cta-primary', 'href');
  const okTitle = heading === record.title;
  const okOfficial = officialHref === record.sourceUrl;
  rows.push({
    scope: '详情页',
    target: route,
    expect: record.title.slice(0, 26) + '…',
    ok: okTitle && okOfficial,
    note: okOfficial ? '官方原文链接一致' : `官方链接不一致：${officialHref}`
  });
}

// 3) 列表页每一行
await page.goto(base + '/category/tongzhigonggao', { waitUntil: 'networkidle' });
const listHrefs = await page.$$eval('.ny-notice-link', (as) => as.map((a) => a.getAttribute('href')));
for (const href of listHrefs) {
  rows.push({
    scope: '列表行',
    target: href,
    expect: '命中已核实条目',
    ok: byRoute.has(href)
  });
}
console.log(`列表页当前页 ${listHrefs.length} 行`);

await browser.close();

const failed = rows.filter((r) => !r.ok);
for (const r of rows) {
  if (!r.ok) console.log(`FAIL [${r.scope}] ${r.target} → ${r.expect} ${r.note || ''}`);
}
console.log(`\n核查 ${rows.length} 项，失败 ${failed.length} 项`);
process.exit(failed.length === 0 ? 0 : 1);
