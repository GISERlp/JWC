# R1 山东大学本科生院原站技术指纹与前端结构分析

**分析时间**：2026-11-25  
**分析依据（只读静态审查，未执行原站未知脚本、未重连外网）**：
- `capture/sdu_design_reference/sdu-home-20261125.html`（1,537 行，136,453 字节）
- `capture/sdu_design_reference/sdu-notices-20261125.html`（824 行）
- 样式表：`css.css`（1,370 行）、`in.css`（2,464 行）、`nycss.css`（2,034 行）、`animate.css`、`swiper.min.css`、`index.vsb.css`、`sanji_list.vsb.css`、`sys.css`
- 脚本：`script.js.下载`、`home.js.下载`（420 行）、`index.js.下载`（299 行）及其他 13 个辅助/库脚本
- 历史截图证据：`p0s_reference/` 在线视口/整页/悬停图，`p1r0/p1r0-offline-ui-evidence-20261125-v2/` 与 `offline-20261125/` 离线图

---

## 1. 技术指纹实证清单

| 技术 / 指纹 | 判定 | 直接源码证据 | 证据等级 |
|---|---|---|---|
| **Visual SiteBuilder 9 (VSB)** | 确认存在页面生成标记 | `sdu-home-20261125.html:27` 注释 `<!--Announced by Visual SiteBuilder 9-->`，配套 `index.vsb.css`、`sanji_list.vsb.css`、`_sitegray_d.css`、`dynclicks.js`、`_jsq_()`、`VsbFormFunc`。**本重建完全不复用任何 VSB 运行时或 CMS 脚本。** | `VERIFIED` (`SOURCE_CODE`) |
| **jQuery** | 确认引入 | `sdu-home-20261125.html:20` 引入 `jquery.min.js.下载`；`home.js`、`index.js`、`script.js` 均依赖 `$()`。 | `VERIFIED` (`SOURCE_CODE`) |
| **Swiper** | 确认引入并用于 4 个实际首页区块 | `sdu-home-20261125.html:17,1530` 引入 `swiper.min.css` / `swiper.min.js.下载`；`index.js` 初始化 `.banner`、`.news_l`、`.fcbox`、`.Studentbox`（另含 `.hotnews_box`、`.ACADEMICbox` 两段未在当前首页 HTML 找到对应 DOM 的历史配置）。 | `VERIFIED` (`SOURCE_CODE`) |
| **AOS (Animate On Scroll)** | 确认引入并解释截图空白根因 | `sdu-home-20261125.html:36` 写有 `data-aos-easing="ease" data-aos-duration="1500" data-aos-delay="0"`；第 418–1265 行核心模块均带有 `class="aos-init"` 与 `data-aos="fade-up/right/left/down"`；`home.js:2–9` 调用 `AOS.init({ duration: 1500, offset: 0, disable: 'mobile' })`。**关键根因**：P0-S 与 P1-R0 整页截图在未滚动遍历整页前截取，导致带 `aos-init` 但缺 `aos-animate` 的区块停留在 `opacity: 0`，形成下方大面积“视觉空白”。 | `VERIFIED` (`SOURCE_CODE`, `ONLINE`, `OFFLINE`) |
| **Animate.css** | 确认引入 | `sdu-home-20261125.html:16` 引入 `animate.css`。 | `VERIFIED` (`SOURCE_CODE`) |
| **Anime.js / countUp** | 引入文件但首页未证实调用 | `sdu-home-20261125.html:1528,1532` 引入 `anime.min.js`、`jquery.countUp.js`，但 `home.js`/`index.js` 中未找到对应首页初始化代码。 | `VERIFIED` (`SOURCE_CODE`) |
| **Bootstrap / Slick / SuperSlide / WOW.js** | 未发现证据 | 山大 HTML/CSS/JS 中无对应文件或类名前缀（注：兰大原站使用 Bootstrap 3，山大参考站未使用 Bootstrap）。 | `VERIFIED` (`SOURCE_CODE`) |

---

## 2. 响应式根字号缩放机制（核心几何密码）

`script.js.下载` 第 7 行定义了全站 `rem` 等比缩放引擎：

```js
function fontSize() {
  var size;
  var a = window.innerWidth;
  if (a > 992) {
    size = Math.round(a / 19.2);
  } else if (a <= 992) {
    size = Math.round(a / 7.5);
    if (size > 65) { size = 65; }
  } else {
    size = 100;
  }
  $('html').css({ 'font-size': size + 'px' });
}
```

换算基准对照：
- `1920px`：`1rem = 100px` → `.pagecontainer` `16rem = 1600px`，`.top_bg` `1.25rem = 125px`，`.fw` `2.15rem = 215px`
- `1440px`：`1rem = 75px` → `.pagecontainer` `16rem = 1200px`（受 `width: 94%` 协同约束为 `1353px` 内上限 `1200px`）
- `1366px`：`1rem = 71px`
- `768px`：`768 / 7.5 = 102 → 上限截断 65px`
- `390px`：`390 / 7.5 = 52px`

**自主重建优化决策**：不劫持全局 `html { font-size }`（以免影响浏览器无障碍缩放与第三方组件标准 rem 计算），改用定制流体比例变量 `--u: clamp(68px, calc(100vw / 19.2), 100px)`（桌面端）及独立移动端响应式变量，既精确复现山大 1920px 设计稿比例，又确保 `1366px` 与移动端正文清晰易读。

---

## 3. 原站 CSS 层叠、断点缺陷与重建修正

1. **1024px 断点临界重叠**：`css.css:1226` 使用 `@media (min-width: 1024px)`，同时 `css.css:1243` 与 `in.css:1731` 使用 `@media (max-width: 1024px)`，而 `home.js:142,150` 判断 `$(window).width() < 1024`。在恰好 `1024px` 时桌面悬停规则与移动隐藏规则同时生效。重建时统一清晰划分为 `>= 1025px`（桌面端）与 `<= 1024px`（平板/移动端）。
2. **移动端服务栏内容隐藏缺陷**：山大 `in.css:1810` 在 `<= 1024px` 下将 `.fw>ul>li.on .fw_nr` 设为 `display: none`，导致移动端无法直接看到服务子链接。重建时在移动端升级为可点击切换的 4 标签 + 下方展开链接面板（标注 `INFERRED` 可用性增强），保障兰大 32 项服务在手机端同样完全可用。
3. **内页文章详情样式证据**：尽管代表文章在线访问返回无权限（`BLOCKED`），但 `sdu-notices-20261125_files/nycss.css:729–898` 完整保留了 `.nynewsxqbg`、`.nynewsxq`（白底卡片 `padding: 0 1rem 0.75rem`）、`.arc-tit`（居中 `0.36rem` 标题 + 底边线 + `.arc-info` 元信息栏）、`.nytxtcont`（`0.2rem/0.36rem`、首行缩进 2em）与 `.arc-sib_cont`（上下篇 + 圆形 `.backico` 返回按钮）样式规范，可为 R5 通用详情模板提供可追溯依据（仍诚实标 `INFERRED`）。
