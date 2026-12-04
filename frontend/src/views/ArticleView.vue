<script setup lang="ts">
import { computed, watch, ref, onMounted, onBeforeUnmount } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  Home,
  ChevronRight,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  CornerUpLeft,
  Info,
  CalendarClock,
  Tag,
  ShieldCheck,
  Paperclip,
  CheckCircle2,
  Download
} from 'lucide-vue-next';
import noticesData from '@/data/notices.json';
import newsData from '@/data/news.json';
import type { ArticleRecord } from '@/types/portal';

const route = useRoute();
const notices = noticesData as ArticleRecord[];
const newsItems = (newsData as { items: ArticleRecord[] }).items;
const allArticles = [...notices, ...newsItems];

const articleId = computed(() => String(route.params.id || ''));
const article = computed(() => allArticles.find((item) => item.id === articleId.value) ?? null);

const siblingList = computed(() => {
  if (!article.value) return [];
  return article.value.kind === 'notice' ? notices : newsItems;
});

const currentIndex = computed(() =>
  siblingList.value.findIndex((item) => item.id === articleId.value)
);

const prevArticle = computed(() =>
  currentIndex.value > 0 ? siblingList.value[currentIndex.value - 1] : null
);

const nextArticle = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < siblingList.value.length - 1
    ? siblingList.value[currentIndex.value + 1]
    : null
);

watch(
  article,
  (val) => {
    if (val && typeof document !== 'undefined') {
      document.title = `${val.title} · 兰州大学教务处原型`;
    }
  },
  { immediate: true }
);

/* 横幅折叠：0 → 1 对应 0 → 280px 的滚动距离，只改一个 CSS 变量，交给 calc 算高度 */
const bannerRef = ref<HTMLElement | null>(null);
const BANNER_COLLAPSE_DISTANCE = 280;
let bannerRaf = 0;

const applyBannerCollapse = () => {
  bannerRaf = 0;
  const el = bannerRef.value;
  if (!el) return;
  const p = Math.min(1, Math.max(0, window.scrollY / BANNER_COLLAPSE_DISTANCE));
  el.style.setProperty('--p', p.toFixed(3));
};

const onWindowScroll = () => {
  if (bannerRaf) return;
  bannerRaf = requestAnimationFrame(applyBannerCollapse);
};

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  applyBannerCollapse();
  window.addEventListener('scroll', onWindowScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onWindowScroll);
  if (bannerRaf) cancelAnimationFrame(bannerRaf);
});

/* 同一组件切文章时，滚动位置由路由重置，这里同步一下折叠进度 */
watch(articleId, () => {
  requestAnimationFrame(applyBannerCollapse);
});
</script>

<template>
  <div class="article-page">
    <!-- Top inner banner -->
    <section ref="bannerRef" class="article-banner" aria-label="详情页顶图">
      <img
        src="/assets/banners/banner-zhigongtang.jpg"
        alt=""
        class="article-banner__img"
        aria-hidden="true"
      />
      <div class="article-banner__scrim" aria-hidden="true" />
      <div class="page_container article-banner__inner">
        <span class="article-banner__eyebrow">LANZHOU UNIVERSITY · ACADEMIC AFFAIRS ARCHIVE PREVIEW</span>
      </div>
    </section>

    <section class="article-main">
      <div class="page_container">
        <template v-if="article">
          <!-- Centered reading sheet mirroring SDU .nynewsxq (nycss.css:729-898, INFERRED) -->
          <article class="article-sheet">
            <!-- 敦煌边框：原文左右两条纹样，贴在通知内容两侧的空白区 -->
            <div class="article-side article-side--left" aria-hidden="true" />
            <div class="article-side article-side--right" aria-hidden="true" />
            <div class="article-sheet__top">
              <nav class="article-breadcrumb" aria-label="当前位置">
                <RouterLink to="/" class="article-breadcrumb__home">
                  <Home :size="13" aria-hidden="true" />
                  <span>网站首页</span>
                </RouterLink>
                <ChevronRight :size="13" aria-hidden="true" />
                <RouterLink :to="`/category/${article.categoryId}`">
                  {{ article.categoryLabel }}
                </RouterLink>
                <ChevronRight :size="13" aria-hidden="true" />
                <span aria-current="page">详情导览</span>
              </nav>

              <span class="article-inferred-badge" title="依据内页样式规范推导的静态导览版式">
                详情页版式：依据内页样式规范推导（INFERRED）
              </span>
            </div>

            <!-- SDU .arc-tit header -->
            <header class="arc-tit">
              <h1 class="arc-tit__heading">{{ article.title }}</h1>

              <div class="arc-tit__meta">
                <span>
                  <Tag :size="14" aria-hidden="true" />
                  栏目：{{ article.categoryLabel }} · {{ article.subCategoryTag }}
                </span>
                <span v-if="article.dateStatus === 'VERIFIED' && article.publishedAt">
                  <CalendarClock :size="14" aria-hidden="true" />
                  发布日期：{{ article.publishedAt }}
                  <em class="arc-tit__verified">官方原文页核实</em>
                </span>
                <span v-else>
                  <CalendarClock :size="14" aria-hidden="true" />
                  发布日期：未核实（原首页未展示，本原型不编造）
                </span>
                <span v-if="article.attachments && article.attachments.length > 0">
                  <Paperclip :size="14" aria-hidden="true" />
                  官方附件 {{ article.attachments.length }} 个
                </span>
                <span>
                  <ShieldCheck :size="14" aria-hidden="true" />
                  观察基线：{{ article.capturedAt }}
                </span>
              </div>

              <p v-if="article.listTitle" class="arc-tit__restored">
                <CheckCircle2 :size="14" aria-hidden="true" />
                原首页列表标题为节略版「{{ article.listTitle }}」，此处已按官方原文页补全完整标题
              </p>
            </header>

            <!-- Optional verified local photo when captured on LZU homepage -->
            <figure v-if="article.image" class="article-figure">
              <img :src="article.image" :alt="article.title" />
              <figcaption>
                原兰州大学教务处首页实景配图（来源：{{ article.imageSource || 'lzu-home-20261125.html' }}）
              </figcaption>
            </figure>

            <!-- 官方原文附件清单（名称与直链均取自官方原文页，不转存文件本体） -->
            <section
              v-if="article.attachments && article.attachments.length > 0"
              class="arc-files"
              aria-labelledby="arc-files-title"
            >
              <header class="arc-files__head">
                <h2 id="arc-files-title" class="arc-files__title">
                  <Paperclip :size="16" aria-hidden="true" />
                  官方原文附件
                  <span class="arc-files__count">{{ article.attachments.length }}</span>
                </h2>
                <span class="arc-files__source">取自官方原文页 · 点击直达 jwc.lzu.edu.cn 原文件</span>
              </header>

              <ul class="arc-files__list">
                <li v-for="file in article.attachments" :key="file.href" class="arc-file">
                  <a
                    class="arc-file__link"
                    :href="file.href"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span class="arc-file__type" :data-type="file.type">
                      {{ file.type.toUpperCase() }}
                    </span>
                    <span class="arc-file__name" :title="file.name">{{ file.name }}</span>
                    <span class="arc-file__action">
                      <Download :size="14" aria-hidden="true" />
                      <span>官方下载</span>
                    </span>
                  </a>
                </li>
              </ul>
            </section>

            <!-- SDU .nytxtcont honest official-source reading notice (zero fabricated body) -->
            <div class="nytxtcont">
              <div class="article-notice-box">
                <div class="article-notice-box__head">
                  <Info :size="18" aria-hidden="true" />
                  <strong>关于正文内容与官方原文链接的说明</strong>
                </div>
                <p>
                  本页面为兰州大学教务处前端重构演示原型（V1）的本地文章导览页，标题、发布日期与附件清单已逐条对照官方原文页核实
                  （核实日期 <code>2026-11-26</code>）。
                  <strong>正文段落与附件文件本体不转存、不编造，请以下方官方原文为准。</strong>
                </p>

                <div class="article-url-box">
                  <span class="article-url-box__label">已核实官方原文地址：</span>
                  <code class="article-url-box__code">{{ article.sourceUrl }}</code>
                </div>

                <div class="article-notice-box__actions">
                  <a
                    class="article-cta-primary"
                    :href="article.sourceUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>前往兰州大学官方原文查看完整内容</span>
                    <ExternalLink :size="15" aria-hidden="true" />
                  </a>
                  <RouterLink :to="`/category/${article.categoryId}`" class="article-cta-secondary">
                    <CornerUpLeft :size="15" aria-hidden="true" />
                    <span>返回「{{ article.categoryLabel }}」列表</span>
                  </RouterLink>
                </div>
              </div>
            </div>

            <!-- SDU .arc-sib_cont prev/next + circular .backico button -->
            <footer class="arc-sib-cont" aria-label="相邻文章切换">
              <div class="arc-sib-links">
                <div class="arc-sib-item">
                  <span class="arc-sib-label">上一篇</span>
                  <RouterLink
                    v-if="prevArticle"
                    :to="prevArticle.localRoute"
                    class="arc-sib-link"
                  >
                    <ArrowLeft :size="14" aria-hidden="true" />
                    <span>{{ prevArticle.displayTitle }}</span>
                  </RouterLink>
                  <span v-else class="arc-sib-none">已是当前栏目第一篇</span>
                </div>

                <div class="arc-sib-item">
                  <span class="arc-sib-label">下一篇</span>
                  <RouterLink
                    v-if="nextArticle"
                    :to="nextArticle.localRoute"
                    class="arc-sib-link"
                  >
                    <ArrowRight :size="14" aria-hidden="true" />
                    <span>{{ nextArticle.displayTitle }}</span>
                  </RouterLink>
                  <span v-else class="arc-sib-none">已是当前栏目最后一篇</span>
                </div>
              </div>

              <RouterLink
                :to="`/category/${article.categoryId}`"
                class="backico"
                :title="`返回${article.categoryLabel}`"
                :aria-label="`返回${article.categoryLabel}列表`"
              >
                <CornerUpLeft :size="20" :stroke-width="2" />
              </RouterLink>
            </footer>
          </article>
        </template>

        <div v-else class="article-missing">
          <h1>未找到该文章导览记录</h1>
          <p>文章标识（{{ articleId }}）不在已核实的首页观察基线样本中。</p>
          <div class="article-missing__actions">
            <RouterLink to="/category/tongzhigonggao" class="article-cta-primary">查看通知公告</RouterLink>
            <RouterLink to="/category/jiaoxuexinwendongtai" class="article-cta-secondary">查看教学新闻</RouterLink>
            <RouterLink to="/" class="article-cta-secondary">返回首页</RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.article-page {
  overflow-x: clip;
  background: linear-gradient(180deg, var(--surface-paper) 0%, var(--surface-paper) 84%, var(--surface-white) 100%);
}

.article-banner {
  /* 折叠：--p 由滚动位置驱动（0→1），高度从 rest 收到 min */
  --banner-rest: clamp(250px, calc(3.7 * var(--u)), 400px);
  --banner-min: 92px;
  --p: 0;
  position: relative;
  width: 100%;
  height: calc(var(--banner-rest) - var(--p) * (var(--banner-rest) - var(--banner-min)));
  overflow: hidden;
  background: var(--brand-primary-deep);
  display: flex;
  align-items: flex-end;
}

.article-banner__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 40%;
}

.article-banner__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(58, 44, 30, 0.84) 0%,
    rgba(58, 44, 30, 0.56) 55%,
    rgba(58, 44, 30, 0.84) 100%
  );
}

.article-banner__inner {
  position: relative;
  z-index: 2;
  padding-bottom: calc(0.95 * var(--u));
  text-align: right;
}

.article-banner__eyebrow {
  font-family: var(--font-numeric);
  font-size: 11.5px;
  letter-spacing: 0.2em;
  color: var(--brand-gold-soft);
  /* 折叠到一半时先淡出，避免字被压扁 */
  opacity: max(0, calc(1 - var(--p) * 1.8));
  transition: opacity 120ms linear;
}

.article-main {
  padding-bottom: calc(0.8 * var(--u));
}

.article-main > .page_container {
  position: relative;
}

.article-side {
  position: absolute;
  /* 向上 4px：4px 顶边框正好压在卡片自身边框的位置，两段连成一条线 */
  top: -4px;
  bottom: 0;
  /* 与卡片顶边框同宽同色，连成一条贯通的深褐线 */
  border-top: 4px solid var(--brand-primary);
  /* 精确铺满"卡片到视口边"的整条空白（750 = 卡片实际宽度 1500 的一半） */
  width: calc(50vw - 750px);
  pointer-events: none;
  /* 纵向平铺：正文很长时继续往下接，超出卡片高度的部分被元素自身高度裁掉 */
  background-repeat: repeat-y;
  /* 只按宽度等比缩放，高度由素材比例算出，不变形 */
  background-size: 100% auto;
  /* 背景从边框内侧开始画，避免盖住那条深褐线 */
  background-origin: padding-box;
  /* 只在底部渐隐，顶部直接顶到卡片上沿 */
  -webkit-mask-image: linear-gradient(
    to bottom,
    #000 calc(100% - 110px),
    transparent 100%
  );
  mask-image: linear-gradient(
    to bottom,
    #000 calc(100% - 110px),
    transparent 100%
  );
}

.article-side--left {
  right: 100%;
  background-image: url('/assets/decorative/dunhuang/article-side-left.webp');
  background-position: right top;
}

.article-side--right {
  left: 100%;
  background-image: url('/assets/decorative/dunhuang/article-side-right.webp');
  background-position: left top;
}

@media (max-width: 1679px) {
  .article-side {
    display: none;
  }
}

.article-sheet {
  position: relative;
  z-index: 6;
  max-width: 1560px;
  margin: 0 auto;
  padding: calc(0.46 * var(--u)) calc(0.72 * var(--u)) calc(0.52 * var(--u));
  background: var(--surface-white);
  border-top: 4px solid var(--brand-primary);
  box-shadow: 0 14px 36px rgba(73, 60, 45, 0.09);
}

.article-sheet__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-subtle);
}

.article-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
  color: var(--text-muted);
}

.article-breadcrumb__home {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.article-breadcrumb a:hover {
  color: var(--brand-primary);
}

.article-inferred-badge {
  padding: 3px 10px;
  font-size: 11.5px;
  border-radius: 2px;
  background: var(--brand-gold-tint);
  color: #7d5411;
  border: 1px solid rgba(197, 154, 69, 0.35);
}

.arc-tit {
  padding: calc(0.32 * var(--u)) 0 calc(0.26 * var(--u));
  text-align: center;
  border-bottom: 1px solid var(--border-subtle);
}

.arc-tit__meta {
  margin-top: 22px;
  padding: 16px 0;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px 22px;
  font-size: 14px;
  color: var(--text-secondary);
}

.arc-tit__meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.arc-tit__eyebrow {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 2px;
  background: rgba(var(--brand-primary-rgb), 0.06);
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--brand-primary-mid);
}

.arc-tit__heading {
  max-width: 1080px;
  margin: 20px auto 0;
  font-family: var(--font-serif);
  font-size: max(26px, calc(0.33 * var(--u)));
  font-weight: 700;
  line-height: 1.52;
  letter-spacing: 0.01em;
  color: var(--text-primary);
}

.arc-tit__verified {
  font-style: normal;
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 999px;
  background: #eef5ec;
  color: #3f6b3a;
  font-size: 11px;
  letter-spacing: 0;
}

.arc-tit__restored {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  max-width: 980px;
  margin: 18px auto 0;
  padding: 10px 14px;
  border: 1px dashed rgba(197, 154, 69, 0.55);
  border-radius: 3px;
  background: var(--brand-gold-tint);
  font-size: 12.5px;
  line-height: 1.65;
  color: #7d5411;
  text-align: left;
}

/* 官方原文附件清单 */
.arc-files {
  max-width: 1120px;
  margin: calc(0.34 * var(--u)) auto 0;
  border: 1px solid var(--border-subtle);
  background: #fbfaf8;
}

.arc-files__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 22px;
  background: var(--surface-white);
  border-bottom: 1px solid var(--border-subtle);
}

.arc-files__title {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--font-serif);
  font-size: 15.5px;
  font-weight: 700;
  color: var(--brand-primary);
}

.arc-files__count {
  display: inline-block;
  min-width: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--brand-primary);
  color: var(--text-inverse);
  font-family: var(--font-numeric);
  font-size: 11.5px;
  line-height: 18px;
  text-align: center;
}

.arc-files__source {
  font-size: 11.5px;
  color: var(--text-muted);
}

.arc-files__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
}

.arc-file__link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 18px;
  background: var(--surface-white);
  border: 1px solid transparent;
  border-radius: 3px;
  transition:
    border-color var(--dur-fast) ease,
    background-color var(--dur-fast) ease,
    box-shadow var(--dur-base) ease,
    transform var(--dur-base) var(--ease-out);
}

.arc-file__link:hover,
.arc-file__link:focus-visible {
  border-color: rgba(var(--brand-primary-rgb), 0.28);
  background: #f6faff;
  box-shadow: 0 8px 18px rgba(73, 60, 45, 0.06);
  transform: translateX(2px);
}

.arc-file__type {
  flex: 0 0 auto;
  padding: 3px 7px;
  border-radius: 2px;
  background: var(--brand-primary-mid);
  color: var(--text-inverse);
  font-family: var(--font-numeric);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.arc-file__type[data-type='pdf'] {
  background: #b3392f;
}

.arc-file__type[data-type='doc'],
.arc-file__type[data-type='docx'] {
  background: #2b579a;
}

.arc-file__type[data-type='xls'],
.arc-file__type[data-type='xlsx'] {
  background: #217346;
}

.arc-file__type[data-type='zip'],
.arc-file__type[data-type='rar'] {
  background: #7a5c1f;
}

.arc-file__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14px;
  color: var(--text-primary);
  transition: color var(--dur-fast) ease;
}

.arc-file__link:hover .arc-file__name {
  color: var(--brand-primary);
}

.arc-file__action {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  color: var(--brand-primary);
  opacity: 0.7;
  transition: opacity var(--dur-fast) ease;
}

.arc-file__link:hover .arc-file__action {
  opacity: 1;
}

.article-figure {
  margin: 28px auto 0;
  max-width: 1120px;
  background: var(--surface-paper);
  border: 1px solid var(--border-subtle);
  padding: 10px;
}

.article-figure img {
  width: 100%;
  max-height: 460px;
  object-fit: cover;
}

.article-figure figcaption {
  margin-top: 10px;
  text-align: center;
  font-size: 12.5px;
  color: var(--text-muted);
}

.nytxtcont {
  padding: 30px 0 34px;
}

.article-notice-box {
  max-width: 1120px;
  margin: 0 auto;
  padding: 28px 32px;
  background: #f9f7f3;
  border: 1px solid var(--border-subtle);
  border-left: 4px solid var(--brand-primary);
}

.article-notice-box__head {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 16px;
  line-height: 1.55;
  color: var(--brand-primary);
}

.article-notice-box__head svg {
  flex: 0 0 auto;
  margin-top: 2px;
}

.article-notice-box p {
  margin-top: 14px;
  font-size: 15.5px;
  line-height: 1.95;
  color: var(--text-primary);
}

.article-notice-box code {
  font-family: Consolas, 'Courier New', monospace;
  font-size: 13px;
  padding: 1px 6px;
  background: rgba(var(--brand-primary-rgb), 0.08);
  border-radius: 2px;
}

.article-url-box {
  margin-top: 16px;
  padding: 12px 14px;
  background: var(--surface-white);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.article-url-box__label {
  font-size: 13px;
  color: var(--text-secondary);
}

.article-url-box__code {
  word-break: break-all;
  color: var(--brand-accent);
  background: transparent !important;
  padding: 0 !important;
}

.article-notice-box__actions {
  margin-top: 22px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.article-cta-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 22px;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text-inverse);
  background: var(--brand-primary);
  border-radius: 3px;
  transition: background-color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.article-cta-primary:hover {
  background: var(--brand-accent);
  transform: translateY(-1px);
}

.article-cta-secondary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 11px 18px;
  font-size: 14px;
  color: var(--text-primary);
  background: var(--surface-white);
  border: 1px solid var(--border-subtle);
  border-radius: 3px;
  transition: border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.article-cta-secondary:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
}

/* SDU .arc-sib_cont + circular .backico */
.arc-sib-cont {
  padding-top: 24px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.arc-sib-links {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.arc-sib-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.arc-sib-label {
  flex: 0 0 54px;
  padding: 2px 8px;
  text-align: center;
  font-size: 12px;
  background: var(--surface-paper);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.arc-sib-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 14.5px;
  color: var(--text-primary);
  transition: color var(--dur-fast) ease;
}

.arc-sib-link span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arc-sib-link:hover {
  color: var(--brand-primary);
}

.arc-sib-none {
  font-size: 13.5px;
  color: var(--text-muted);
}

.backico {
  flex: 0 0 52px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid rgba(var(--brand-primary-rgb), 0.25);
  background: var(--surface-paper);
  color: var(--brand-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.backico:hover {
  background: var(--brand-primary);
  color: var(--text-inverse);
  transform: scale(1.06);
}

.article-missing {
  max-width: 720px;
  margin: 40px auto;
  padding: 48px 24px;
  background: var(--surface-white);
  border: 1px solid var(--border-subtle);
  text-align: center;
}

.article-missing h1 {
  font-family: var(--font-serif);
  font-size: 24px;
  color: var(--brand-primary);
}

.article-missing p {
  margin-top: 10px;
  color: var(--text-secondary);
}

.article-missing__actions {
  margin-top: 24px;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}

@media (max-width: 1024px) {
  .article-banner {
    --banner-rest: 155px;
    --banner-min: 78px;
  }

  .article-banner__inner {
    padding-bottom: 16px;
  }

  .article-sheet {
    margin-top: 16px;
    padding: 24px 20px 28px;
  }
}

@media (max-width: 640px) {
  .article-notice-box {
    padding: 18px 16px;
  }

  .arc-tit__heading {
    font-size: 21px;
  }

  .arc-tit__meta {
    gap: 8px 16px;
    font-size: 12px;
  }

  .arc-files {
    margin-top: 18px;
  }

  .arc-files__head {
    padding: 11px 13px;
  }

  .arc-files__list {
    padding: 8px;
  }

  .arc-file__link {
    align-items: flex-start;
    gap: 9px;
    padding: 10px;
  }

  .arc-file__name {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    font-size: 13.5px;
    line-height: 1.5;
  }

  .arc-file__action span {
    display: none;
  }

  .arc-sib-cont {
    flex-direction: column;
    align-items: flex-start;
  }

  .arc-sib-item {
    width: 100%;
  }

  .backico {
    align-self: flex-end;
  }
}
</style>
