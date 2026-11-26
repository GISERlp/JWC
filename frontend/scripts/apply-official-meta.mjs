/**
 * 把 scripts/out/official-notices.json（官方原文页实测结果）合并回 src/data/notices.json。
 *
 * 合并内容仅限"可核实元信息"：
 *  - 完整标题（原首页列表被省略号截断的部分，用官方原文页 h3 补全）
 *  - 发布日期（官方原文页「发布时间」）
 *  - 附件清单（名称 / 地址 / 类型）
 * 不写入正文，保持"不抓录、不编造正文"的既有边界。
 *
 * 用法：node scripts/apply-official-meta.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const official = JSON.parse(await readFile(resolve(here, 'out/official-notices.json'), 'utf8'));
const noticesPath = resolve(root, 'src/data/notices.json');
const notices = JSON.parse(await readFile(noticesPath, 'utf8'));

const byId = new Map(official.map((r) => [r.id, r]));
let filledTitles = 0;
let filledDates = 0;
let attachmentCount = 0;

const merged = notices.map((item) => {
  const meta = byId.get(item.id);
  if (!meta || !meta.ok) return item;

  const next = { ...item };
  const officialTitle = (meta.heading || '').trim();

  // 官方标题通常与列表标题同源；只在官方标题更长（即列表被截断）时替换
  if (officialTitle && officialTitle.replace(/\s/g, '').length > item.title.replace(/[.\s]/g, '').length) {
    next.listTitle = item.title;
    next.title = officialTitle;
    next.displayTitle = officialTitle;
    next.titleCompletedFrom = meta.sourceUrl;
    filledTitles += 1;
  }

  if (meta.publishedAt) {
    next.publishedAt = meta.publishedAt;
    next.dateStatus = 'VERIFIED';
    next.dateVerifiedFrom = meta.sourceUrl;
    filledDates += 1;
  }

  if (Array.isArray(meta.attachments) && meta.attachments.length > 0) {
    next.attachments = meta.attachments.map((a) => ({
      name: a.name.replace(/\s+/g, ' ').trim(),
      href: a.href,
      type: a.type
    }));
    attachmentCount += next.attachments.length;
  } else {
    next.attachments = [];
  }

  return next;
});

await writeFile(noticesPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
console.log(`更新 ${noticesPath}`);
console.log(`补全标题 ${filledTitles} 条 · 补全日期 ${filledDates} 条 · 附件 ${attachmentCount} 个`);
