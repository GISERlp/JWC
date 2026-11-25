# R0 项目接管与资产盘点报告

**接管时间**：2026-11-25（北京时间）  
**执行角色**：Antigravity（唯一代码写入方）  
**当前工作区**：`E:\frontend_rebuild_workflow`（原地接管，与 Codex 源工作区为同一目录）  
**唯一前端工程根目录**：`E:\frontend_rebuild_workflow\projects\lzu_jwc_redesign\frontend`  
**机器可读清单**：[HANDOVER_MANIFEST.json](file:///e:/frontend_rebuild_workflow/projects/lzu_jwc_redesign/reports/HANDOVER_MANIFEST.json)

---

## 1. 工作区与 Git 基线核查

1. **当前工作区确认**：`E:\frontend_rebuild_workflow` 为本地 Windows 11 环境，完整包含 Codex 此前建立的 `.runtime`、`scripts`、`templates/frontend-vue`、`reports` 及 `projects/lzu_jwc_redesign`。按交接规范第 2.2 条，**不复制** `.runtime`、`node_modules`、浏览器缓存或 `capture` 原始文件，直接原位只读引用。
2. **根目录 Git 与 `.gitignore` 差异发现**：
   - 根仓库 `E:\frontend_rebuild_workflow\.git` 位于 `master` 分支，**尚无任何提交**，原有文件均处于未跟踪状态。
   - 根 [.gitignore](file:///e:/frontend_rebuild_workflow/.gitignore#L25-L26) 显式忽略 `projects/*`（仅保留 `!projects/.gitkeep`）。
   - **基线保护措施（经用户批准）**：不修改根 `.git` 与根 `.gitignore`；在 `projects/lzu_jwc_redesign/` 初始化独立本地 Git 仓库（`main` 分支），并在创建任何新代码前冻结预重建基线提交 `28f33c6d4c5e0993141a638a9d7da9952e3af476`（包含全部既有 `capture/`、`content/lzu/`、`logs/`、`reports/`），不关联或推送远程仓库。
3. **关键文件哈希核验**：已在 `HANDOVER_MANIFEST.json` 记录 29 个关键输入文件的字节数与 SHA-256，全部存在且完整可读（`29/29 exists=true`）。

---

## 2. 既有运行环境复核（直接复用，未重装）

| 工具 / 资产 | 实测路径与版本 | 状态 |
|---|---|---|
| 项目 Node.js / npm | `E:\frontend_rebuild_workflow\.runtime\tools\node-v24.22.3-win-x64\node.exe`（`v24.22.3` / `npm 11.19.1`） | PASS（复用） |
| Playwright 与浏览器缓存 | 根锁定 `1.65.1`；缓存 `.runtime/ms-playwright/` 含 `chromium-1255`、`chromium_headless_shell-1255`、`ffmpeg-1013`、`winldd-1007` | PASS（复用） |
| 视觉对比与解析依赖 | 根 `node_modules` 已安装 `pixelmatch@8.0.0`、`pngjs@7.0.0`、`cheerio@1.2.0`、`postcss@8.5.33` | PASS（复用） |
| FFmpeg / ffprobe | `C:\Users\lp\AppData\Local\WinGet\Links\ffmpeg.exe`（本机 PATH 可用） | PASS（复用） |
| Vue 3 模板 | `templates/frontend-vue/`（`vue@3.5.46`、`vue-router@5.5.1`、`vite@8.3.8`、`typescript@6.0.3`、`vue-tsc@3.3.14`） | PASS（作为初始化源） |

---

## 3. 报告描述与磁盘现状对照及差异记录

| 维度 | 交接文档描述 | 实地磁盘核查结果与增量发现 |
|---|---|---|
| 兰大首页与图片 | 约 27,177 字节 HTML、22 个资源目录文件（12 图 + 2 CSS + 8 JS）、新闻通知各 10 条 | **吻合**。补充实测：2 张横幅自然尺寸为 `5443×1475` 与 `1920×520`（宽高比 `3.69:1`）；6 张新闻配图（单张 `1.1–6.4 MB`）在 HTML `#newspic` 中均有真实文章链接；`style.css` 明确主色 `#00356b` / `#0e3a69`；页脚包含真实地址、电话、邮箱、传真、教材监督举报方式及 3 条友情链接。 |
| 山大首页与列表页 | 136,453 字节首页 HTML、63 个资源目录文件、通知公告列表页、26 项缺失资源 | **吻合**。补充关键发现：<br>1. `script.js.下载` 含精确动态根字号公式（`>992px` 按 `innerWidth/19.2`，1920px 下 `1rem=100px`）；<br>2. P0-S/P1-R0 整页截图下半段大面积空白系 DOM 保存时携带 `aos-init` 而未滚动触发 `aos-animate`（`opacity:0`）所致；<br>3. `nycss.css:729–898` 完整包含内页文章详情（`.nynewsxq` / `.arc-tit` / `.arc-sib_cont`）的样式规则，可直接支撑通用详情模板建设。 |
| `projects/lzu_jwc_redesign/frontend/` | 交接文档提示“需核查是否存在有效代码” | **实地确认尚不存在**。无未提交前端源码，已从 `templates/frontend-vue` 初始化唯一前端工程。 |
| `projects/lzu_jwc_redesign/manual_capture/` | 交接文档提示“若用户后续已提供则读取” | **实地确认尚不存在**；不阻塞 V1 开发。 |

---

## 4. 冻结区与允许修改范围

- **严格只读冻结区**：根目录所有既有规范/脚本/模板/报告、`projects/lzu_jwc_redesign/capture/**`、`content/lzu/{home-observed-20261125,site-map,news,notices}.json`、`reports/P1_*.md`、`logs/*.mjs`。
- **本轮允许写入区**：仅限 `projects/lzu_jwc_redesign/` 下新建的 `frontend/`、`design/`、`qa/`、`content/lzu/asset-rights-manifest.json` 及新生成的 R0–R8 报告文件。
- **采集禁令**：不重爬已受限（HTTP 412）或连接不稳定的两所高校官网页面。
