# 兰州大学智慧教务门户 V1 独立重建终期报告

- **项目名称**：`lzu_jwc_redesign`（兰州大学教务处门户重构原型 V1）
- **交付日期**：`2026-11-25`
- **工作路径**：`E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign`
- **唯一前端工程**：`E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign\frontend`
- **架构策略**：双源融合独立 Vue 3 前端（Source A = 兰州大学教务处真实业务内容、品牌标识、真实链接与实景媒体；Source B = 山东大学本科生院页面架构、设计系统、组件层次与交互动效参考）。

---

## 1. 状态维度总览（严格分维报告）

| 评估维度 | 状态值 | 事实依据 |
| --- | --- | --- |
| `evidence_status` | `PARTIAL` | 兰大首页与山大首页/通知列表具备本地已保存证据；山大 26 项 CSS 相对资源与文章详情页、兰大文章正文/发布日期为已知缺失或站点阻断，未重新抓取 |
| `evidence_type` | `MIXED (LOCAL_STATIC + P0_S_LIVE_REF)` | 结合了 Codex 冻结的 P0-S 实测截图、P1 Chrome 本地保存源码与本地重建实测证据 |
| `implementation_status` | `COMPLETED_V1` | R0–R8 全部工程产物、10 板块首页、14 个栏目内页、20 条文章导览详情、双源设计系统与智能体扩展预留位均已实现 |
| `qa_status` | `PASS` | `vue-tsc -b` 0 错误、`vite build` 成功、6/6 组 Playwright E2E（含完全断网拦截与五视口溢出检查）全部通过、两轮真实浏览器视觉验收通过 |
| `rights_status` | `UNKNOWN` | 10 张优化副本来源于 2026-11-25 公开首页静态保存文件，未获取正式公开再发布授权，当前仅限本地非公开原型使用（详见 `content/lzu/asset-rights-manifest.json`） |

---

## 2. 分类核查清单（严守诚实边界）

### 2.1 已验证项（VERIFIED）
- **工程独立构建与断网运行**：在 `frontend/` 下完成 `npm run typecheck`（`vue-tsc -b`）与 `npm run build`（`vite v8.3.8`，产出 CSS `93.16 kB` / JS `327.42 kB`）；Playwright 测试强制拦截所有非 `127.0.0.1` 外部请求，0 控制台错误、0 未捕获异常、0 本地请求失败、27/27 图片正常加载、0 个 `iframe`、0 个密码输入框。
- **零外部品牌残留与安全边界**：自动检测整页文本不含“山东大学 / 本科生院 / 山大 / bkjx.sdu.edu.cn”，明确标示“改造演示原型 · 非正式官网”，所有需认证业务系统仅展示外链与“需官方登录”徽标，不收集任何个人凭据。
- **1920×1080 几何与五视口响应式**：实测 `1920×1080` 顶栏 `125px`、容器 `1600px`、全屏 Hero `1080px`、四色服务条 `1600×215px` 严密贴底（`865 + 215 = 1080px`）、激活列 `1000px`（62.5%）；全部 5 视口（`1920/1440/1366/768/390`）横向溢出均为 `false`，`stuckHiddenSections` 均为 `0`。
- **真实业务链接完整性**：8 项快捷业务系统链接、主导航 8+29 栏目、32 项四组服务入口、10 条通知公告与 10 条教务新闻均确定性派生自冻结的 `content/lzu/` 观察基线，无 `#` 或 `javascript:;` 死链，不编造发布日期（统一诚实显示“发布日期未核实”）。
- **两轮真实浏览器视觉迭代与录屏**：已完成 Round 1 → Round 1 Fixed 与 Round 2 → Round 2 Final 两轮真实看图修正、双源并排对照图、Pixelmatch 同态重载 0 像素漂移校验，以及 Playwright WebM + FFmpeg MP4 交互录屏与 7 帧关键帧留档。

### 2.2 无在线对照下已实现项（IMPLEMENTED WITHOUT LIVE ONLINE REFERENCE）
- **首页中下部 5 个板块与动效**：因山大 P0-S / P1-R0 原始整页截屏下半区被遗留 `AOS opacity:0` 隐藏，本工程严格依据已保存的 `sdu-home-20261125.html`、`in.css`、`index.js`、`script.js` 源码结构实现了专题栏目（4 列错落 Swiper）、特色工作（5 列棋盘格 + SVG 描边动效 `drawLine`）、教学风采（5 列卡片 + 左侧标线与菱形节点）、兰大印象（6 格不对称拼贴）与业务系统矩阵，并经本地浏览器逐段实测验证。
- **26 项山大缺失 CSS 相对资源的本地替代**：已在 `design/resource-fallback-registry.json` 全量登记，通过原创本地 SVG（`qilian-mist-bg.svg`、`campus-lattice-bg.svg`、`footer-skyline.svg`）、至公堂屋脊轮廓、`lucide-vue-next` 矢量图标与系统衬线/无衬线字体栈完整替代，无任何 404 断图。

### 2.3 合理推断项（INFERRED）
- **文章详情导览页（`ArticleView.vue`）**：原山大详情页因权限受限未采集；现依据山大已保存 `nycss.css:729–898`（`.nynewsxq` / `.arc-tit` / `.nytxtcont` / `.arc-sib_cont` / `.backico`）推导出居中白纸导览版式，并在页面内显式标注 `INFERRED`，诚实提示不归档/不编造正文并引导跳转官方原文。
- **教学风采 8 项卡片封面视觉**：原兰大静态首页仅含 8 个真实子栏目名称与 URL、未抓取人物肖像照；现采用原创学术排版封面配以“栏目导览 · 示意版式”与底部说明，诚实区分结构数据与视觉示意。
- **移动端服务大厅交互增强（`<=1024px`）**：相较原山大桌面手风琴，移动端与平板端升级为 4 列色块标签 + 下方清晰链接网格，避免窄屏窄列不可读。

### 2.4 未完成项与已知限制
- **原站正文、真实发布日期与附件**：因受限于 `https://jwc.lzu.edu.cn/` HTTP 412 与防自动化抓取约束，本次严格遵守不重新抓取原则，未拉取文章正文、精确发布日期及下载附件。
- **原站 7 条节略标题**：保留原首页观察到的截断形态（如 `...`），在列表与详情导览中显式标注“原首页节略标题”，点击外链可直达兰大官方原文。
- **外部 URL 在线可达性**：依据 `home-observed-20261125.json` 仍保持 `link_status: NOT_RUN`，未发起批量在线探测请求。
- **教务智能体后端能力**：当前仅交付架构层预留接口（`src/types/assistant.ts`、`src/composables/useAssistantSlot.ts`、`/assistant` 占位页），默认静默关闭，待后续阶段对接实际模型与知识库。

### 2.5 需用户提供或授权项（用于未来正式上线 V2）
1. **图片与品牌素材正式使用授权**：确认 10 张校园与新闻图片及校徽 Logo 的公开再发布权限，或提供官方无版权争议的高清图库替换 `frontend/public/assets/`。
2. **正式数据接口或 CMS 导出数据**：提供完整通知/新闻标题、真实发布日期、正文 HTML/Markdown 及附件元数据。
3. **教学风采真实人物/团队肖像素材**：替换当前 `TeachingStyleCarousel` 中的学术排版示意封面。
4. **后续智能体对接规范**：如需启用 `/assistant` 或首页智能体入口，需提供接口协议、鉴权方案与合规提示文本。

---

## 3. 核心产物索引

- **前端工程**：`projects/lzu_jwc_redesign/frontend/`（含 `README.md`、`start-dev.ps1`、`tests/portal.spec.ts`）
- **设计系统与双源分析**：`projects/lzu_jwc_redesign/design/`（9 份 JSON/MD 规范文档，含 `design-system.md`、`design-tokens.json`、`component-specs.json`、`animation-specs.json`、`resource-fallback-registry.json`、`component-content-mapping.json`）
- **媒体版权台账**：`projects/lzu_jwc_redesign/content/lzu/asset-rights-manifest.json`
- **视觉与测试证据**：`projects/lzu_jwc_redesign/qa/`（`screenshots/round-1`, `round-1-fixed`, `round-2`, `round-2-final`, `comparisons/`, `videos/`, `test-results/playwright-results.json`）
- **阶段报告**：`projects/lzu_jwc_redesign/reports/`（`HANDOVER_*`, `REBUILD_STATUS.json`, `REBUILD_PROGRESS_CN.md`, `VISUAL_ITERATION_CN.md`, `REBUILD_V1_FINAL_REPORT_CN.md`, `CODEX_REVIEW_HANDOFF_CN.md`）
