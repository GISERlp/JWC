# R2 兰州大学智慧教务门户设计系统规范（山大参考视觉基线 × 兰大品牌身份）

**版本**：V1.0｜**基线日期**：2026-11-25  
**核心原则**：空间比例、模块韵律、交互行为严格承袭山东大学本科生院实证证据；品牌主色、校徽、文字与业务结构 100% 归属兰州大学教务处；全部设计令牌由 `frontend/src/styles/tokens.css` 集中托管，禁止硬编码山大校红。

---

## 1. 尺度与栅格系统

- **桌面等比单元 `--u`**：`clamp(68px, calc(100vw / 19.2), 100px)`（`1920px → 100px`，`1440px → 75px`，`1366px → 71.1px`，保底 `68px` 确保 1366px 正文可读性）。
- **首页容器 `.pagecontainer`**：`width: min(94%, calc(16 * var(--u)))`（1920px 下严格对应山大 `1600px`）；`<= 980px` 时为 `width: 92%`。
- **内页容器 `.page_container`**：`width: min(94%, calc(15 * var(--u)))`（1920px 下严格对应山大 `1500px`）。
- **统一断点规范（修复原站 1024px 临界重叠）**：
  - Desktop XL：`>= 1600px`（`1920×1080` 目标）
  - Desktop MD：`1280px – 1599px`（`1440×900`、`1366×768` 目标）
  - Desktop Compact：`1025px – 1279px`
  - Tablet / Mobile Header Switch：`<= 1024px`（`768×1024`、`390×844` 目标）
  - Narrow Phone：`<= 640px`（`390×844` 目标）

## 2. 色彩系统（可切换主题变量，默认 `lzu-blue`）

| 语义变量 | 默认值（兰大深蓝） | 来源与用途 |
|---|---|---|
| `--brand-primary` | `#00356b` | 实证自兰大 `style.css:126,284`（主导航强调、通知竖标、页脚背景、内页激活条） |
| `--brand-primary-deep` | `#09284c` | 深色悬停、底部版权层、移动全屏抽屉底色 |
| `--brand-primary-mid` | `#0e3a69` | 实证自兰大 `style.css:157`（标题高亮词、副标题强调） |
| `--brand-accent` | `#1e50a2` | 实证自兰大 `style.css:271`（次级交互高亮、链接悬停） |
| `--brand-gold` | `#c59a45` | 典雅学术鎏金（服务条第二项、特色矩阵 SVG 描边与高光细节） |
| `--brand-gold-soft` | `#eecca2` | 呼应山大 `in.css:1138` 浅金线稿色（特色培养深色瓷砖图标） |
| `--service-student` | `rgba(0, 53, 107, 0.90)` | 服务栏 1：学生服务（默认展开） |
| `--service-teacher` | `rgba(197, 154, 69, 0.90)` | 服务栏 2：教师服务 |
| `--service-academic` | `rgba(36, 91, 158, 0.90)` | 服务栏 3：教务服务 |
| `--service-social` | `rgba(184, 93, 66, 0.90)` | 服务栏 4：社会服务 |
| `--surface-paper` | `#f7f4f0` | 承袭山大 `nycss.css:175,448` 暖宣纸底面 |
| `--surface-service-panel` | `rgba(245, 241, 235, 0.94)` | 承袭山大 `in.css:358` 服务展开面板底色 |
| `--text-primary` / `--text-secondary` / `--text-muted` | `#2b2e34` / `#59606b` / `#8b929c` | 高对比度清晰正文层级（WCAG AA+） |

## 3. 字体排版规范

- **栏目标题衬线栈 (`--font-serif`)**：优先匹配本机已装 `Source Han Serif CN / SC`，随站离线提供基于 [Adobe 思源宋体 CN 1.000R](https://github.com/adobe-fonts/source-han-serif/tree/1.000R/SubsetOTF/CN) 裁剪的 WOFF2 衍生子集 `LZU Portal Serif`（`LzuSerifCN-Regular.woff2` 400、`LzuSerifCN-Bold.woff2` 700，涵盖 GB2312 一级常用字 3,755 字 + 站内全量字符 + 标点/ASCII，共 4,037 字符；遵循 SIL OFL 1.1 衍生命名规范）。许可证见 [OFL-Source-Han-Serif.txt](../frontend/public/assets/fonts/OFL-Source-Han-Serif.txt)。
- **数字与日期栈 (`--font-numeric`)**：`"Bahnschrift", "DIN Alternate", "Segoe UI", system-ui, sans-serif`（Windows 11 系统原生预装 `Bahnschrift`，直接匹配山大 `css.css:279` 字体气质）。
- **正文无衬线栈 (`--font-sans`)**：`"Microsoft YaHei", "PingFang SC", "Hiragino Sans GB", "Segoe UI", sans-serif`。
- **核心字阶（@1920px）**：栏目标题 `40px`（`font-weight: 700`）、英文副标 `16px`（浅灰 + 破折号装饰）、导航 `19px–20px`、服务组名 `24px`、通知/新闻标题 `20px–22px`、卡片正文 `14px–16px`、页脚 `14px` / 版权 `12px`。

## 4. 视觉材质与禁令

- **坚持学术庄重感**：平直精致的边线、宣纸浅底、细微投影（`0 10px 24px rgba(0, 28, 58, 0.08)`）、低饱和淡墨山水底纹。
- **明令禁止**：禁止大圆角 Bento 卡片、高饱和霓虹渐变、廉价玻璃拟态、无关统计仪表盘、默认 Element/AntD 组件视觉以及默认弹出的聊天浮窗。
