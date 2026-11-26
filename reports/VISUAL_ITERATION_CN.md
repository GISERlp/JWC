# 视觉迭代与真实浏览器验收记录（R4A / R7）

- **项目**：`lzu_jwc_redesign`（兰州大学教务处智慧教务门户原型 V1）
- **验证时间**：`2026-11-25`
- **浏览器环境**：Playwright Chromium Headless（复用 `.runtime/ms-playwright`），全程强制拦截非 `127.0.0.1` 外部请求以核验完全离线运行能力。
- **验收原则**：所有视觉判定均基于真实渲染 PNG 人工逐帧审查与 DOM 几何测量；不编造跨站点整页“相似度百分比”。

---

## 1. 第一轮视觉迭代（Round 1 → Round 1 Fixed）

### 1.1 范围与目标
完成首屏与上中部核心架构（`PortalHeader`、`HeroBanner`、`ServiceAccordionBar`、`NoticeGridSection`、`TeachingNewsSection`、`SearchDialog`、`MobileNavDrawer`、`PortalFooter`）后，执行 `node scripts/visual-audit.mjs round-1` 并逐张审查 `qa/screenshots/round-1/`。

### 1.2 第一轮人工看图发现的问题与修复

| 编号 | 视觉 / 布局缺陷 | 根因定位 | 修复方案 | 复验结果（`round-1-fixed`） |
| --- | --- | --- | --- | --- |
| R1-1 | 四色服务手风琴条（`.service-bar`）非激活色块之间出现约 35% 的透明缝隙 | 非激活态 `.service-bar__panel` 虽设 `opacity: 0`，仍保留 `flex: 1 1 auto` 占用折叠标签宽度 | 非激活态强制 `flex: 0 0 0; width: 0`，激活态恢复 `flex: 1 1 auto; width: auto` | **PASS**：四色块严丝合缝贴合，激活区精确 `1000×215px`（62.5%） |
| R1-2 | 1920×1080 首屏底部露出被切半的“通知公告”标题 | `.hero-banner` 初始高度 `950px` 未充满视口 `1080px` | 改为 `height: 100vh; min-height: 680px; max-height: 1080px` 并同步微调标题与箭头偏移 | **PASS**：首屏精确 `1920×1080`，服务条 `top: 865 + height: 215 = 1080px` 严密齐底 |
| R1-3 | 局部媒体文件扩展名与真实格式不符（`news-20260416-forum.jpg` 实为 PNG） | 原图宽 `1266px <= 1600px` 直接复制字节未改后缀 | 重命名为 `.png` 并同步修正 `news.json` 与 `special-columns.json` | **PASS**：全部 27 张图 `naturalWidth > 0` |
| R1-4 | `390×844` 移动端存在横向溢出（`scrollWidth: 415px > 390px`） | `PortalFooter.vue` 中 `.portal-footer__dropdown` 绝对定位 `min-width: 240px` 在移动端双列换行右侧撑出视口 | 纳入第二轮前专项重构：移动端 `<=1024px` 改为静态流式折叠面板（`position: static; width: 100%; display: none/block`）并配合 `overflow-x: clip` | **PASS**（第二轮复验 `390 / 390` 零溢出） |
| R1-5 | 服务条长项 `自助打印（在读证明、成绩单）` 在 1440px 下轻微省略 | 三列均分 `repeat(3, 1fr)` 中间列偏窄 | 调整列比例为 `minmax(0, 0.85fr) minmax(0, 1.3fr) minmax(0, 0.85fr)` 并微调字号 | **PASS**：1920 / 1440 / 1366 三档桌面均完整展示 |

---

## 2. 第二轮视觉迭代（Round 2 → Round 2 Final）

### 2.1 范围与目标
完成首页剩余 5 个模块（`SpecialColumnsCarousel`、`CharacteristicMatrixSection`、`TeachingStyleCarousel`、`CampusImpressionsSection`、`QuickSystemsSection`）以及全部内页（`CategoryView` 三模式与分页、`ArticleView` 导览详情、404 与扩展位）后，在全部 **5 个视口（1920×1080、1440×900、1366×768、768×1024、390×844）** + 交互态 + 内页执行 `visual-audit.mjs round-2`，并逐张人工看图复核。

### 2.2 第二轮人工看图与自动化测试发现的问题与修复

| 编号 | 视觉 / 交互 / 合规问题 | 根因定位 | 修复方案 | 复验结果（`round-2-final`） |
| --- | --- | --- | --- | --- |
| R2-1 | `768×1024` 平板端 Hero 左箭头 `<` 覆盖在副标题首字“兰”上方，且移动端 Hero 过高 | `.hero-banner` 桌面 `min-height: 680px` 未在 `<=1024px` 重置，且平板标题区缺少左右避让内边距 | `<=1024px` 设 `height: 480px; min-height: 0` 与 `padding-inline: 58px`；`<=640px` 设 `height: 380px; min-height: 0` | **PASS**：平板左右箭头与文字零重叠，移动端首屏可直见四色服务卡与快捷入口 |
| R2-2 | `兰大印象` 左下宽幅条（`1/6 × 5/7`）放置“庆祝第42个教师节”纵构图海报导致上下裁切偏紧 | 宽幅建筑图与偏方形海报位置互换更契合原图比例 | 网格层将现代化教学楼（宽幅）置于左下宽条、教师节海报置于右下高框并设 `object-position: center 24%` | **PASS**：6 张实景图片均构图舒展、文字无遮挡 |
| R2-3 | `home-full-1920x1080.png` 截屏时页头未回顶且左上角出现 `.skip-link`、右侧残留返回顶部按钮 | `html { scroll-behavior: smooth }` 导致脚本 `window.scrollTo(0, 0)` 尚未回顶即截屏；`.skip-link:focus` 易被非键盘焦点触发 | `.skip-link` 改为 `:focus-visible`；`useScrollReveal.ts` 增加被动滚动兜底保证瞬跳不漏显；截屏脚本使用 `behavior: 'instant'` | **PASS**：`stuckHiddenSections: 0`，全页截屏顶栏贴顶透明无遮挡 |
| R2-4 | `ArticleView` 页面底部 `#f7f4f0` 与页脚天际线白色背景交界出现硬切线 | `.article-page` 纯色底未过渡到 `#ffffff` | 改为 `linear-gradient(180deg, var(--surface-paper) 0%, var(--surface-paper) 84%, var(--surface-white) 100%)` | **PASS**：正文卡片到页脚剪影平滑衔接 |
| R2-5 | Playwright 合规性测试捕获页脚与详情页徽标含“山东大学/山大”字样 | 研发注释性质的参考来源误写入用户可见 UI 文案 | 清理 `footer.json` 与 `ArticleView.vue` 中全部参考院校字样，参考关系仅保留于工程文档 | **PASS**：自动化断言整站零外部院校品牌残留 |

---

## 3. 最终五视口度量与几何基线（`round-2-final`）

数据源：[audit-summary.json](file:///e:/frontend_rebuild_workflow/projects/lzu_jwc_redesign/qa/screenshots/round-2-final/audit-summary.json)

### 3.1 五视口运行与布局指标

| 视口 | `scrollWidth / innerWidth` | 横向溢出 | 页面高度 | 图片加载（正常/总数） | 未显隐元素 | 控制台/页面错误 |
| --- | --- | --- | --- | --- | --- | --- |
| `1920×1080` | `1920 / 1920` | 无 (`false`) | `6977 px` | `27 / 27` | `0` | `0 / 0` |
| `1440×900` | `1440 / 1440` | 无 (`false`) | `5621 px` | `27 / 27` | `0` | `0 / 0` |
| `1366×768` | `1366 / 1366` | 无 (`false`) | `5315 px` | `27 / 27` | `0` | `0 / 0` |
| `768×1024` | `768 / 768` | 无 (`false`) | `7204 px` | `27 / 27` | `0` | `0 / 0` |
| `390×844` | `390 / 390` | 无 (`false`) | `9131 px` | `27 / 27` | `0` | `0 / 0` |

### 3.2 1920×1080 关键组件几何对齐（对照山大 P0-S / `in.css` 设计规范）

| 区域 | 山大参考基线 | 兰大 V1 实测值 | 判定 |
| --- | --- | --- | --- |
| 顶部导航栏 `#fixedNav` | `1920 × 125 px` (`top: 0`) | `1920 × 125 px` (`top: 0`) | 精确一致 |
| 主内容容器 `.pagecontainer` | `1600 px` 居中 (`left: 160`) | `1600 px` 居中 (`left: 160`) | 精确一致 |
| 首屏轮播 `.hero-banner` | `1920 × 1080 px` 满屏 | `1920 × 1080 px` (`top: 0`) | 精确一致 |
| 四色服务条 `.service-bar__desktop` | `1600 × 215 px` 齐底压入 Hero | `1600 × 215 px` (`top: 865`, 底边 `1080`) | 精确一致 |
| 服务条激活列 `.service-bar__item.is-active` | `62.5%` (`1000 px`) | `1000 × 215 px` | 精确一致 |

---

## 4. 双源对照图、Pixelmatch 固定区域复核与交互录屏证据

1. **双源并排对照图（`qa/comparisons/`）**：
   - 首屏对照：`qa/comparisons/compare-home-1920x1080-sdu-vs-lzu.png`（左：山大 P0-S `viewport-1920x1080.png`；右：兰大 V1 `round-2-final/home-viewport-1920x1080.png`）。
   - 悬停下拉对照：`qa/comparisons/compare-dropdown-1920-sdu-vs-lzu.png`（左：山大 P0-S `interaction-after.png`；右：兰大 V1 `state-nav-dropdown-1920.png`）。
2. **Pixelmatch 自回归与状态变更复核（`qa/comparisons/pixelmatch-report.json`）**：
   - **同态重载确定性检验**（`deterministicReloadSelfCheck`）：两次独立加载 1920×1080 首屏，差异像素 **`0 / 2,073,600`（`0%`）**，证明布局稳定、无闪动漂移。
   - **四色服务条切换状态检验**（`serviceBarTab1VsTab2`）：学生服务切换至教师服务，差异像素 **`98,373 / 2,073,600`（`4.7441%`）**，查看 `diff-service-tab1-vs-tab2.png` 确认像素变化 100% 严格收敛于服务手风琴条及至公堂建筑屋脊轮廓内。
   - *说明*：严格遵守交接规范，不对跨院校不同内容/配图页面计算整页 Pixelmatch“相似度百分比”。
3. **交互录屏与关键帧（`qa/videos/`）**：
   - 录屏文件：`qa/videos/lzu-portal-v1-walkthrough.webm` 与 FFmpeg 转码 `qa/videos/lzu-portal-v1-walkthrough.mp4`（1280×720），覆盖顶栏下拉、四色服务条切换、站内检索过滤、全页平滑滚动揭示及返回顶部交互。
   - 抽帧关键图：`qa/videos/keyframes/kf-01.png` 至 `kf-07.png`（已抽检确认动效与吸顶状态连贯）。
