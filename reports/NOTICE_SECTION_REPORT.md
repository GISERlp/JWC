# 负责板块：通知栏目

> 分支：`dev`（不是 `main`）｜提交：见本文件所在 commit｜构建：**`npm run build` 已通过**

---

## 一、发现的问题

### 1）样式上跟山大差在哪

对着山大本科招生网/本科生院的《通知公告》逐项比对，原来我们有这几处不对味：

| 位置 | 山大 | 我们改之前 |
| --- | --- | --- |
| 卡片骨架 | 竖排胶囊标签 + 大号日号 + 年月 + 星期，标题在右 | 编号 01–06 与标签平铺，没有"日期栏"这一列，视觉重心在左上角 |
| 日期 | `25` / `2026.11` / `星期三` 三行一组，字号对比强烈（日号约 34px） | 只有一行 `2026-11-17`，和标题同色同重，读起来没有节奏 |
| 悬停 | 整块白底从左侧铺开（约 0.8s），标签和日号同时反白 | 只有一行下划线 + 箭头，几乎没有反馈 |
| 标题 | 20px / 行高 32，两行截断 | 16–17px，一行就截断，长标题信息损失多 |
| 栏目标题 | 装饰纹样居中，标题 40px，"查看更多"在右 | 纯文字标题，缺少装饰与节奏 |
| 滚动动效 | 整栏淡入上移（约 1.5s） | 无 |

另外两处小的：卡片之间没有列间距（山大是 3 列等分、0 间距靠内边距分隔）；补了一句"标题、发布日期与附件清单已逐条对照官方原文页核实"的说明放在栏底，山大没有，但对我们这种"不抓正文"的导览型原型有必要。

### 2）链接跟兰大官网对不上的

- **6 条标题被官方原文截断**（列表页只显示"…"），已按原文页补全：
  - 关于甘肃省教育厅2026年人才培养质量提升项目拟推荐情况的公示
  - 关于2025届、2026届结业生返校补考安排的通知
  - 关于2026年11月全国大学英语四、六级口语考试有关事项的通知
  - 关于2026年甘肃省教育厅人才培养质量提升项目校内遴选答辩的通知
  - 关于全面征集兰州大学2027版本科专业人才培养方案修订建议的通知
  - 关于同意贾辰宸等6名同学学籍变动的通知
- **日期全部核对**为 `2026-11-17 / 11-17 / 11-13 / 11-12 / 11-11 / 11-10`（原列表缺日期或显示"日期未核实"）。
- **附件**：13 个附件的名称、类型（XLSX / DOCX）、官方下载地址逐条对上，其中 1 条通知带 2 个附件。
- **链接可达性**：10 条通知 × （列表跳转 + 原文链接 + 附件）共 23 项检查，**0 失败**（脚本 `frontend/scripts/qa-notice-links.mjs`）。
- 官方站直连会被 WAF 拦（412/连接重置），所以元信息是用带登录态的浏览器（CDP）抓的，脚本 `frontend/scripts/fetch-official-via-cdp.mjs`。

---

## 二、跳转页评估（点进去之后要不要再细修）

1. **列表页 `/category/tongzhigonggao`**：结构已经够用（左侧导航 + 分类筛选 + 10 条列表 + 分页），后面只需要补两件事——筛选切换时的空状态、以及"导览"入口的 hover 提示，属于小修。
2. **详情页 `/article/notice-*`**：**需要再细修一轮**。目前是"导览页"形态：标题、日期、栏目、附件、官方原文入口都在，但正文段落按要求没有抓录；版式已经对标山大（宽版阅读区 1500、标题居中 26–33px、meta 居中带细线），仍有两点待定：
   - 附件区在只有 1 个附件时显得空，考虑和"官方原文入口"并排放；
   - 顶部大图目前会随滚动折叠（370 → 92），如果组里希望"常驻细条"，要改成 sticky + 占位。
3. **新闻类详情**（`/article/news-*`）：和通知共用一套模板，正文段同样未抓，评估同上。

---

## 三、改了哪些文件

主要（通知栏目相关）：

```
frontend/src/components/home/NoticeGridSection.vue     首页通知公告整栏重写
frontend/src/components/layout/SectionTitle.vue        栏目标题（装饰框 + 查看更多）
frontend/src/components/layout/PortalHeader.vue        顶栏（透明 → 毛玻璃）
frontend/src/views/CategoryView.vue                    列表页（筛选/分页/行版式）
frontend/src/views/ArticleView.vue                     详情页（宽版式 + 附件区 + 侧边纹样 + 横幅折叠）
frontend/src/data/notices.json                         10 条通知的标题/日期/附件/核实状态
frontend/src/styles/tokens.css                         敦煌配色与字号刻度
frontend/src/styles/typography.css                     栏目标题、卡片、列表排版
frontend/src/styles/animations.css                     滚动淡入
frontend/src/composables/useScrollReveal.ts            自研 v-reveal（对标 AOS 参数）
frontend/public/assets/decorative/dunhuang/**          卷轴框、回纹角、云纹、飞天、九色鹿、侧边纹样
```

辅助脚本（不参与构建，可复跑）：

```
frontend/scripts/fetch-official-via-cdp.mjs   用带登录态的浏览器抓官方元信息
frontend/scripts/apply-official-meta.mjs      把核实结果写回 notices.json
frontend/scripts/qa-notice-links.mjs          23 项跳转/附件核查
```

---

## 四、怎么改的

1. **骨架对齐山大**：把原来"编号 + 标签 + 标题"的卡片改成"竖排胶囊（45×125 圆角胶囊）+ 日号（34px）+ 年月 + 星期（灰底 chip）+ 标题（20/32 两行）"，3 列等分、列间距 0 靠内边距分开，单卡 533×150。
2. **悬停**：白底从卡片左缘向右铺开（`transform: scaleX` + `transform-origin: left`，0.8s），胶囊与日号同时变色，箭头从右侧淡入。
3. **栏目标题**：居中卷轴金框 + 两侧云纹，"查看更多"前置玫瑰图标，标题 40px。
4. **滚动动效**：`v-reveal` 指令 + IntersectionObserver，1500ms / ease / 100px / 滚出重播，`≤768px` 与 `prefers-reduced-motion` 不播。
5. **数据核实**：CDP 抓官方原文 → 补全 6 条截断标题 + 全部日期 + 13 个附件 → 写回 `notices.json`，字段带 `dateStatus: VERIFIED`。
6. **详情页**：阅读区放宽到 1500（原来 1080），标题居中、meta 居中并加细线，附件区与"官方原文查看完整内容"按钮并列；两侧贴敦煌纹样（≥1680px 才显示，避免小屏挤占正文）。
7. **配色**：整站换成敦煌五色（米纸 / 深褐 / 赭红 / 石绿 / 金），由 `tokens.css` 一处控制。

---

## 五、截图

**首页 · 通知公告（改后）**

![首页通知公告](images/01-home-notice-after.png)

**列表页（改后）**

![列表页](images/02-list-after.png)

**详情页（改前）**

![详情页改前](images/04-article-before.png)

**详情页（改后）**

![详情页改后](images/03-article-after.png)

> 说明：详情页"改前"是原型 v0 的窄版阅读区（1080 宽、标题左对齐、无附件区），"改后"为对标山大的宽版式。

---

## 六、构建

```
cd frontend
npm install
npm run build     # ✓ built，vue-tsc 类型检查通过
```

**`npm run build` 已通过。**
