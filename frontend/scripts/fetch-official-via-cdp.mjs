/**
 * 用「真实窗口」的 Edge 通过 CDP 抓取兰大教务处原文页元信息。
 *
 * 站点前置了瑞数类 JS 挑战（curl 直取返回 412、无头浏览器被 ERR_CONNECTION_CLOSED 拒绝），
 * 因此这里启动一个带远程调试端口的常规（非无头）Edge 实例，再由 Playwright 以 CDP 附加，
 * 用真实渲染管线通过挑战后读取标题、日期与附件清单。
 *
 * 用法：node scripts/fetch-official-via-cdp.mjs
 * 输出：scripts/out/official-notices.json
 */
import { spawn } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const outDir = resolve(here, 'out');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;
const PROFILE = resolve(process.env.TEMP || '.', 'lzu-cdp-profile');

const notices = JSON.parse(await readFile(resolve(root, 'src/data/notices.json'), 'utf8'));

const edge = spawn(
  EDGE,
  [
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    '--no-first-run',
    '--no-default-browser-check',
    // 系统代理 127.0.0.1:7890 对内网站点的 TLS 握手会失败，这里直连
    '--no-proxy-server',
    '--window-size=1440,940',
    '--window-position=40,40',
    'about:blank'
  ],
  { detached: false, stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let browser = null;
for (let i = 0; i < 30 && !browser; i += 1) {
  await sleep(500);
  try {
    browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`);
  } catch {
    /* 端口还没起来，继续等 */
  }
}
if (!browser) {
  edge.kill();
  throw new Error('无法连接 Edge CDP 端口 ' + PORT);
}

const context = browser.contexts()[0];
const results = [];

for (const item of notices) {
  const page = await context.newPage();
  const record = {
    id: item.id,
    sourceUrl: item.sourceUrl,
    listTitle: item.title,
    titleTruncatedOnList: item.titleTruncated,
    ok: false,
    finalUrl: null,
    pageTitle: null,
    heading: null,
    publishedAt: null,
    attachments: [],
    error: null
  };

  try {
    await page.goto(item.sourceUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await sleep(3000);
    // 挑战页跳转完成后重新进入目标页
    if (!page.url().includes(new URL(item.sourceUrl).pathname)) {
      await page.goto(item.sourceUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await sleep(2000);
    }
    record.finalUrl = page.url();

    const data = await page.evaluate(() => {
      const t = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : null);
      // 兰大教务处正文页把标题放在 .article > h3，新闻站放在 h1
      const article = document.querySelector('.article');
      const heading =
        t(article && article.querySelector('h3, h1')) ||
        t(document.querySelector('.show-title, .v_news_content h1, h1, h3')) ||
        null;
      const body = document.body ? document.body.innerText : '';
      const m = body.match(/发布时间[:：]\s*(20\d{2})[-年/.](\d{1,2})[-月/.](\d{1,2})/) ||
        body.match(/(20\d{2})[-年/.](\d{1,2})[-月/.](\d{1,2})/);
      const attachments = Array.from(document.querySelectorAll('a[href]'))
        .filter((a) => /\.(pdf|docx?|xlsx?|zip|rar|pptx?)(\?|#|$)/i.test(a.getAttribute('href') || ''))
        .map((a) => {
          const own = (a.textContent || '').replace(/\s+/g, ' ').trim();
          // 官方页面常把附件名拆成多个行内节点，向上取最长的祖先文本拼出完整名称
          let best = own;
          let node = a.parentElement;
          for (let i = 0; i < 4 && node; i += 1, node = node.parentElement) {
            const txt = (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim();
            if (txt.length > best.length && txt.length < 220) best = txt;
          }
          const name = (a.getAttribute('title') || '').trim() || best;
          return {
            name: name.replace(/^附件[:：]\s*/, ''),
            href: new URL(a.getAttribute('href'), location.href).href,
            type: (a.getAttribute('href').match(/\.([a-z0-9]+)(?:\?|#|$)/i) || [, 'file'])[1].toLowerCase()
          };
        })
        .filter((a, i, arr) => Boolean(a.name) && arr.findIndex((x) => x.href === a.href) === i);
      return {
        heading,
        pageTitle: document.title,
        date: m ? `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}` : null,
        attachments,
        blocked: /412|安全检查|访问验证|请稍候/.test(body.slice(0, 400))
      };
    });

    record.heading = data.heading;
    record.pageTitle = data.pageTitle;
    record.publishedAt = data.date;
    record.attachments = data.attachments;
    record.blocked = data.blocked;
    record.ok = Boolean(data.heading || (data.pageTitle && !data.blocked));
  } catch (err) {
    record.error = String(err && err.message ? err.message : err);
  } finally {
    await page.close();
  }

  results.push(record);
  console.log(
    `${record.id}\t${record.ok ? 'OK ' : 'ERR'}\t${record.publishedAt || '--'}\t附件${record.attachments.length}\t${(
      record.heading || record.error || ''
    ).slice(0, 56)}`
  );
}

await mkdir(outDir, { recursive: true });
await writeFile(resolve(outDir, 'official-notices.json'), JSON.stringify(results, null, 2) + '\n', 'utf8');
console.log(`\n写入 ${resolve(outDir, 'official-notices.json')}`);

await browser.close();
edge.kill();
