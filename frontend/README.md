# 兰州大学教务处门户重构原型（V1）

> **重要声明**：本项目为本地独立运行的 Vue 3 前端改造演示原型（监听 `127.0.0.1`），**非兰州大学教务处正式官方网站**。本原型不依赖任何原站后端接口，不提供登录认证表单，不采集任何账号、密码、Cookie 或个人凭据。

## 1. 技术栈与目录结构

- **运行框架**：Vue 3 (`3.5.46`) + TypeScript (`6.0.3`) + Vite (`8.3.8`) + Vue Router (`5.5.1`)
- **开源动效与图标**：Swiper (`^14.4.0`, 轮播交互) + `lucide-vue-next` (`^1.0.0`) + 原生 CSS Transitions/Keyframes + `IntersectionObserver` (`v-reveal`)
- **自动化验证**：`@playwright/test` (`1.65.1`)，复用工作区 `.runtime/ms-playwright` 浏览器缓存
- **本地离线独立性**：无外部 CDN 字体、脚本或图片依赖，断网 / 屏蔽非 `127.0.0.1` 请求下完整渲染

```text
frontend/
├── public/assets/           # 本地化媒体副本（branding / banners / news）与原创装饰 SVG（decorative）
├── scripts/
│   ├── visual-audit.mjs     # 5 视口渲染度量、几何校验与交互状态截图脚本
│   └── qa-artifacts.mjs     # 双源对照图合成、Pixelmatch 自回归校验与 Playwright+FFmpeg 交互录屏脚本
├── src/
│   ├── components/
│   │   ├── common/          # PortalLink（统一外链/路由规则）、SectionTitle
│   │   ├── home/            # HeroBanner, ServiceAccordionBar, NoticeGridSection, TeachingNewsSection,
│   │   │                    # SpecialColumnsCarousel, CharacteristicMatrixSection, TeachingStyleCarousel,
│   │   │                    # CampusImpressionsSection, QuickSystemsSection
│   │   ├── layout/          # PortalHeader, PortalFooter, BackToTopButton
│   │   └── navigation/      # SearchDialog, MobileNavDrawer
│   ├── composables/         # useScrollState, useScrollReveal, usePortalSearch, useAssistantSlot
│   ├── data/                # 13 份基于 2026-11-25 兰大首页观察基线确定性生成的结构化 JSON
│   ├── layouts/             # PortalLayout
│   ├── router/              # Vue Router 路由配置（/, /category/:slug, /article/:id, /assistant, 404）
│   ├── styles/              # tokens.css, reset.css, typography.css, animations.css, global.css, responsive.css
│   ├── types/               # portal.ts, assistant.ts（教务智能体无侵入预留契约）
│   └── views/               # HomeView, CategoryView, ArticleView, AssistantPlaceholderView, NotFoundView
├── tests/portal.spec.ts     # 6 组 Playwright E2E 与合规性自动化测试
└── start-dev.ps1            # Windows PowerShell 一键启动脚本（自动注入项目级 Node PATH）
```

## 2. 本地启动方式（Windows PowerShell）

项目复用 `E:\frontend_rebuild_workflow\.runtime\tools\node-v24.22.3-win-x64`，不修改系统全局 Node 或代理配置。

### 方式 A：推荐一键启动

```powershell
Set-Location -LiteralPath 'E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign\frontend'
.\start-dev.ps1
```

默认监听 `http://127.0.0.1:5173/`（仅绑定本地回环地址）。

### 方式 B：手动执行构建与测试命令

```powershell
$env:PATH = "E:\frontend_rebuild_workflow\.runtime\tools\node-v24.22.3-win-x64;" + $env:PATH
$env:PLAYWRIGHT_BROWSERS_PATH = "E:\frontend_rebuild_workflow\.runtime\ms-playwright"
$env:npm_config_cache = "E:\frontend_rebuild_workflow\.runtime\cache\npm"
Set-Location -LiteralPath 'E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign\frontend'

npm run typecheck   # vue-tsc -b 类型校验
npm run build       # 类型校验 + Vite 生产打包（输出 dist/）
npm run preview     # 仅监听 127.0.0.1:4173 预览生产产物
npm run test        # 执行 tests/portal.spec.ts 全量 6 组 Playwright E2E 测试
```

## 3. 路由与外链策略

| 路由 / 入口 | 行为与说明 |
| --- | --- |
| `/` | 兰大教务门户 V1 完整首页（10 个功能视觉带） |
| `/category/:slug` | 14 个本地可浏览栏目页（支持通知列表、新闻图文列表、目录导航网格、子标签筛选与客户端分页） |
| `/article/:id` | 20 条已核实通知/新闻的本地导览详情页（不编造正文与日期，提供已核实官方原文直链按钮；版式标记为 `INFERRED`） |
| `/assistant` | 教务智能体扩展预留位（V1 默认 `featureEnabled: false`，不在首页渲染悬浮气泡） |
| 业务系统与外部链接 | 8 项业务系统及官方子栏目通过 `PortalLink` 新窗口打开已核实 URL（`rel="noopener noreferrer"`）；需认证系统显式标注“需官方登录” |

## 4. 后续教务智能体无侵入扩展说明

`src/types/assistant.ts` 与 `src/composables/useAssistantSlot.ts` 预留了独立的智能体配置契约（`featureEnabled`, `mountMode`, `entryLabel`, `endpoint`, `knowledgeBaseVersion`）。当前 V1 保持关闭，不侵入顶栏、轮播或主体布局；后续接入校内 RAG / 智能问答时，仅需在配置层开启开关并挂载独立抽屉组件即可。
