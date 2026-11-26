# 兰州大学教务处门户重构原型（V1）

> **重要声明**：本项目为本地独立运行的 Vue 3 前端改造演示原型（监听 `127.0.0.1`），**非兰州大学教务处正式官方网站**。本原型不依赖任何原站后端接口，不提供登录认证表单，不采集任何账号、密码、Cookie 或个人凭据。

## 1. 技术栈与目录结构

- **运行框架**：Vue 3 (`3.5.46`) + TypeScript (`6.0.3`) + Vite (`8.3.8`) + Vue Router (`5.5.1`)
- **开源动效与图标**：Swiper (`^14.4.0`, 轮播交互) + `lucide-vue-next` (`^1.0.0`) + 原生 CSS Transitions/Keyframes + `IntersectionObserver` (`v-reveal`)
- **自动化验证**：`@playwright/test` (`1.65.1`)，复用工作区 `.runtime/ms-playwright` 浏览器缓存
- **本地离线独立性**：无外部 CDN 字体、脚本或图片依赖，断网 / 屏蔽非 `127.0.0.1` 请求下完整渲染

```text
frontend/
├── public/assets/           # 本地化媒体副本（branding / banners / news）
│   └── decorative/          # 原创装饰 SVG + 敦煌素材（dunhuang/：卷轴框、四角回纹、祥云、飞天、九色鹿、琵琶、莲花、纹样条）
├── scripts/
│   ├── visual-audit.mjs     # 5 视口渲染度量、几何校验与交互状态截图脚本
│   ├── qa-artifacts.mjs     # 双源对照图合成、Pixelmatch 自回归校验与 Playwright+FFmpeg 交互录屏脚本
│   ├── qa-notice-links.mjs  # 通知公告 23 项跳转核查（卡片 / 详情 / 分页 / 查看更多）
│   ├── shots.mjs            # 断点与悬停态截图（Playwright + 本机 Edge）
│   ├── fetch-official-via-cdp.mjs   # 借本机 Edge（CDP + --no-proxy-server）抓官方原文元信息
│   ├── apply-official-meta.mjs      # 把核实结果合并进 src/data/notices.json
│   └── *.py                 # 敦煌素材流水线：抠图、切片、改色、清底（见第 5 节）
├── src/
│   ├── components/
│   │   ├── common/          # PortalLink（统一外链/路由规则）、SectionTitle（卷轴金框 + 祥云 + 玫瑰图标）
│   │   ├── home/            # HeroBanner, ServiceAccordionBar, NoticeGridSection, TeachingNewsSection,
│   │   │                    # SpecialColumnsCarousel, CharacteristicMatrixSection, TeachingStyleCarousel,
│   │   │                    # CampusImpressionsSection, QuickSystemsSection
│   │   ├── layout/          # PortalHeader（透明 → 毛玻璃两态）, PortalFooter, BackToTopButton
│   │   └── navigation/      # SearchDialog, MobileNavDrawer
│   ├── composables/         # useScrollState, useScrollReveal（AOS 同参数）, usePortalSearch, useAssistantSlot
│   ├── data/                # 基于 2026-11-25 兰大首页观察基线生成的结构化 JSON（通知含官方核实字段）
│   ├── layouts/             # PortalLayout
│   ├── router/              # Vue Router 路由配置（/, /category/:slug, /article/:id, /assistant, 404）
│   ├── styles/              # tokens.css（敦煌五色）, reset, typography, animations, global, responsive,
│   │                        # dh-frame.css（朱红回纹框）, dh-motifs.css（栏目留白图案）
│   ├── types/               # portal.ts, assistant.ts（教务智能体无侵入预留契约）
│   └── views/               # HomeView, CategoryView, ArticleView, AssistantPlaceholderView, NotFoundView
├── tests/portal.spec.ts     # Playwright E2E 与合规性自动化测试
└── start-dev.ps1            # Windows 一键启动（找不到项目级 Node 时回退系统 Node）
```

## 2. 本地启动方式

需要 Node.js ≥ 20。首次拉取后：

```bash
cd frontend
npm ci
npm run dev        # http://127.0.0.1:5173/（仅绑定回环地址）
```

其他常用命令：

```bash
npm run typecheck   # vue-tsc -b 类型校验
npm run build       # 类型校验 + Vite 生产打包（输出 dist/）
npm run preview     # 本地预览生产产物（127.0.0.1:4173）
npm run test        # Playwright E2E（首次需 npx playwright install chromium 或使用本机 Edge）
```

Windows 下也可以直接 `.\start-dev.ps1`（脚本会优先使用项目级 Node，没有则回退系统 Node，并注入 Playwright / npm 缓存路径）。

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

## 5. 敦煌主题与素材流水线

整站配色取自敦煌「栗子奶糕」五色，全部收敛在 `src/styles/tokens.css`：

| Token | 值 | 用途 |
| --- | --- | --- |
| `--brand-primary` | `#493c2d` | 主色（导航、栏目标签、按钮、分页） |
| `--brand-accent` | `#b97252` | 强调色（陶土） |
| 青玉 | `#5e8669` | 次级强调、图形底 |
| `--brand-gold` | `#d0a560` | 金（边框、英文副标、装饰线） |
| `--surface-paper` | `#f6e9d6` | 纸底 |

原生素材由 `scripts/*.py` 加工，产物在 `public/assets/decorative/dunhuang/`：

| 脚本 | 作用 | 产出 |
| --- | --- | --- |
| `cutout-dunhuang.py` | 黑底/白底素材抠图 | `apsara` `deer` `pipa` `lotus` `cloud-gold-*` |
| `make-ribbon.py` | 卷轴标题框去白底、定比例 | `frame-ribbon.webp` |
| `cut-rules.py` | 纹样合集按行切片 | `rules/sheet1-row*.webp`、`sheet2-row*.webp` |
| `recolor-dunhuang.py` / `recolor-rules.py` | 把残留蓝像素映射到五色 | 同名覆盖 |
| `clean-frame-tiles.py` / `frame-clean.py` | 去除素材里的浅色水印/白底 | 同名覆盖 |
| `cutout-flower.py` | 水彩玫瑰抠图（「查看更多」图标） | `notice-flower.png` |

四角回纹框由 `src/styles/dh-frame.css` 实现（伪元素画在内容外侧，不占布局）；栏目留白里的点缀图案由 `src/styles/dh-motifs.css` 控制，仅在视口 ≥ 1440px 时显示。
