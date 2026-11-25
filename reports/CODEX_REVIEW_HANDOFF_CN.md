# Codex 独立复核交接单（LZU JWC Portal V1）

本文档专供 Codex（或其他复核者）在只读检查或自动化验收时快速定位 V1 交付物、核对冻结边界、复现构建测试并审查已知风险。

---

## 1. 仓库与冻结基线信息

- **工作区根目录**：`E:\frontend_rebuild_workflow`（根 `.git` 保持 0 次提交、未做任何修改；根 `.gitignore` 保持原样）
- **项目独立 Git 仓库**：`E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign\.git`（分支 `main`）
  - **重建前冻结基线提交（R0）**：`28f33c6d4c5e0993141a638a9d7da9952e3af476`（`chore(r0): freeze pre-rebuild Codex capture, content, and P1 reports baseline`）
  - **V1 冻结提交（R8）**：执行 `git -C E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign log -n 2 --oneline` 查看最新 `feat(v1)` 提交 SHA（本交接单随同该冻结提交一并入库，保证工作树洁净）
- **冻结文件零改动验证**：以下预存文件自 R0 起保持只读未改，可用 `reports/HANDOVER_MANIFEST.json` 中 29 项 SHA-256 随时复算校验：
  - 根目录 `AGENTS.md`、`README.md`、`ANTIGRAVITY_HANDOVER_LZU_PORTAL_CN.md`、`.gitignore`、`package.json`、`.runtime/**`、`templates/**`、`reports/**`
  - 项目内 `capture/**`、`content/lzu/{home-observed-20261125,site-map,news,notices}.json`、`reports/P1_*.md`、`logs/*.mjs`

---

## 2. 一键复现与核验命令（Windows PowerShell）

```powershell
# 0. 检查根仓库洁净度与项目仓库提交记录
git -C E:\frontend_rebuild_workflow status --short
git -C E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign log -n 3 --oneline
git -C E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign status --short

# 1. 注入项目级 Node & Playwright 环境（不改全局 PATH）
$env:PATH = "E:\frontend_rebuild_workflow\.runtime\tools\node-v24.22.3-win-x64;" + $env:PATH
$env:PLAYWRIGHT_BROWSERS_PATH = "E:\frontend_rebuild_workflow\.runtime\ms-playwright"
$env:npm_config_cache = "E:\frontend_rebuild_workflow\.runtime\cache\npm"
Set-Location -LiteralPath 'E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign\frontend'

# 2. 类型检查与生产构建
npm run typecheck
npm run build

# 3. 全量 6 组 Playwright E2E 与合规性验收（含强制断网拦截）
npm run test
```

### 已实测通过结果（2026-11-25）
- `npm run typecheck` (`vue-tsc -b`)：**EXIT 0**（0 errors）
- `npm run build` (`vite v8.3.8`)：**EXIT 0**（`dist/assets/index-*.css 93.16 kB`, `index-*.js 327.42 kB`）
- `npm run test` (`tests/portal.spec.ts`)：**6 passed / 0 failed (32.2s)**，JSON 报告位于 `qa/test-results/playwright-results.json`
- `visual-audit.mjs round-2-final`：**5/5 视口零横向溢出、27/27 图片正常、0 未显隐块、0 控制台/页面/请求错误**
- `qa-artifacts.mjs`：Pixelmatch 同态重载差异 **`0 / 2,073,600 px (0%)`**，服务条切换差异 **`98,373 px (4.7441%)`**，已产出 MP4 交互录屏与 7 张关键帧

---

## 3. 建议 Codex 重点复核路径

1. **合规与防泄露**：`frontend/src/data/*.json`、`frontend/src/views/ArticleView.vue`、`frontend/src/components/layout/PortalFooter.vue`（确认无山大残留、无编造日期、无登录表单、无外部 CDN）。
2. **设计系统与缺失资源回退**：`design/design-system.md`、`design/resource-fallback-registry.json`、`frontend/src/styles/tokens.css`、`frontend/public/assets/decorative/*.svg`。
3. **核心交互组件**：`HeroBanner.vue`、`ServiceAccordionBar.vue`、`CharacteristicMatrixSection.vue`、`CategoryView.vue`、`SearchDialog.vue`、`useScrollReveal.ts`。
4. **视觉证据核对**：
   - `qa/screenshots/round-2-final/`（5 视口首屏 + 全页 + 3 种内页 + 404 + 移动抽屉 + 交互态）
   - `qa/comparisons/compare-home-1920x1080-sdu-vs-lzu.png`
   - `qa/comparisons/diff-service-tab1-vs-tab2.png`
   - `qa/videos/lzu-portal-v1-walkthrough.mp4`

---

## 4. 明确风险、限制与禁止重采清单

- **禁止重复抓取的已阻断地址**：
  - `https://jwc.lzu.edu.cn/`（此前自动化请求返回 HTTP 412）
  - `https://www.bkjx.sdu.edu.cn/`（此前存在连接中断及代表性文章页无访问权限）
- **已知数据边界**：
  - 全部通知/新闻 `publishedAt` 保持 `null`（UI 显示“发布日期未核实”），`bodyHtml` 保持 `null`（详情页引导外链至官方原文）。
  - 7 条原首页节略标题保持原样，未猜测补全。
  - `content/lzu/asset-rights-manifest.json` 登记 10 项本地媒体副本为 `rights_status: UNKNOWN`，正式公开部署前需用户确认授权或替换。
  - `ArticleView.vue` 与 `TeachingStyleCarousel.vue` 视觉封面已显式标记为 `INFERRED` / 示意版式。
