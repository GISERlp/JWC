# P1 已打开页面补充检查

2026-11-25，用户在 Chrome 打开两个首页，并授权对已打开的公开页面进行 Computer Use 检查。浏览器扩展成功连接两个已有标签页，读取了公开页面结构；没有重新加载、读取 Cookie、账号或登录后信息。此前兰大自动化请求返回 412 的记录仍有效，本次检查的是用户已打开的页面，不能据此证明新自动化请求可访问。

## 兰州大学

首页标题“兰州大学教务处”。“教学新闻动态”和“通知公告”各有 10 个列表项；一部分标题在页面本身已截断，首页列表没有显示可核实的发布日期。已存在的 7 条新闻、4 条通知及 48 个入口见 `content/lzu/`，其日期与链接有效性仍未验证。

只读检查识别到 12 个已载入图片元素，下列 URL、像素尺寸直接来自页面 `currentSrc` 与自然尺寸；不是下载结果，也不是复用许可：

| URL | 自然尺寸 |
|---|---:|
| https://jwc.lzu.edu.cn/jwc/Theme/default/logo.png | 360×82 |
| https://jwc.lzu.edu.cn/jwc/upload/images/20231206162915.jpg | 5443×1475 |
| https://jwc.lzu.edu.cn/jwc/upload/images/20231206162934.jpg | 1920×520 |
| https://jwc.lzu.edu.cn/jwc/Theme/default/banner.png | 1100×79 |
| https://jwc.lzu.edu.cn/jwc/upload/files/20261105181856.jpg | 5712×4284 |
| https://jwc.lzu.edu.cn/jwc/upload/files/20261008091126.png | 1931×1137 |
| https://jwc.lzu.edu.cn/jwc/upload/files/20260910095230.jpg | 2432×1728 |
| https://jwc.lzu.edu.cn/jwc/upload/files/20260615113138.jpg | 5669×3138 |
| https://jwc.lzu.edu.cn/jwc/upload/files/20260529114624.jpg | 4096×2304 |
| https://jwc.lzu.edu.cn/jwc/upload/files/20260416204105.png | 1266×949 |
| https://jwc.lzu.edu.cn/jwc/Theme/default/foot.png | 160×23 |
| https://jwc.lzu.edu.cn/jwc/Theme/default/sy-logo.png | 41×50 |

样式表地址为 `https://jwc.lzu.edu.cn/jwc/Theme/default/style.css` 和 `https://jwc.lzu.edu.cn/jwc/Theme/default/bootstrap.css`。本次未保存图片原文件，未计算素材哈希，复用许可 **NOT_RUN**。

## 山东大学

已有页面标题“山东大学本科生院”，公开页面可读取。当前视口实测 1920×911，文档 1910×6775 CSS 像素，不能当作 1920×1080 截图。服务区域标题实测 24px 白色，四个区域宽度分别为 161、200、200、200px，高 102px；“通知公告”和“教学要闻”标题实测 40px、颜色 `rgb(51, 51, 51)`、宽 1600px。以上是当前时刻的位置/样式测量，页面可能因动画、视口或滚动发生变化。

读取到 6 个样式表：`/css/animate.css`、`/css/swiper.min.css`、`/css/css.css`、`/css/in.css`、`/_sitegray/_sitegray_d.css`、`/index.vsb.css`，均来自 `https://www.bkjx.sdu.edu.cn`。无障碍树可见轮播上一张、下一张及四个指示按钮；本次未验证它们的动作。页面中部分区块在检查时为 opacity 0，不能将其当作已经可见或完整加载。

## 工具限制与 Gate

只读浏览器接口能够获取元素属性、图片地址、尺寸和部分计算样式；尝试克隆 DOM 进行脱敏时，接口报告 `document.documentElement.cloneNode is not a function`，故没有保存完整 DOM。后续连接不稳定，采集与保存准备调用超时，重连失败；没有将未保存的截图或 DOM 标记为完成。此前 P0-S 的脱敏山东大学首页 DOM 和截图仍可用，见 `capture/sdu_design_reference/p0s_reference/`。

P1 **PARTIAL，Gate 未通过**：仍缺兰大全部首页条目的可核实日期/标题、素材文件及许可，山东大学五种视口、组件截图和代表性内页的完整证据。P2–P5 **NOT_RUN**。本次无重建工程或最终效果，未覆盖之前证据。
