<script setup lang="ts">
import { computed, watch } from 'vue';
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
  ShieldCheck
} from 'lucide-vue-next';
import noticesData from '@/data/notices.json';
import { newsItems } from '@/data/teaching-news';
import TeachingNewsArticle from '@/components/news/TeachingNewsArticle.vue';
import type { ArticleRecord } from '@/types/portal';

const route = useRoute();
const notices = noticesData as ArticleRecord[];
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
</script>

<template>
  <TeachingNewsArticle
    v-if="article?.kind === 'news'"
    :article="article"
    :previous="prevArticle"
    :next="nextArticle"
  />
  <div v-else class="article-page">
    <!-- Top inner banner -->
    <section class="article-banner" aria-label="详情页顶图">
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
                <span>
                  <CalendarClock :size="14" aria-hidden="true" />
                  发布日期：未核实（原首页未展示，本原型不编造）
                </span>
                <span>
                  <ShieldCheck :size="14" aria-hidden="true" />
                  观察基线：{{ article.capturedAt }}
                </span>
              </div>
            </header>

            <!-- Optional verified local photo when captured on LZU homepage -->
            <figure v-if="article.image" class="article-figure">
              <img :src="article.image" :alt="article.title" />
              <figcaption>
                原兰州大学教务处首页实景配图（来源：{{ article.imageSource || 'lzu-home-20261125.html' }}）
              </figcaption>
            </figure>

            <!-- SDU .nytxtcont honest official-source reading notice (zero fabricated body) -->
            <div class="nytxtcont">
              <div class="article-notice-box">
                <div class="article-notice-box__head">
                  <Info :size="18" aria-hidden="true" />
                  <strong>关于正文内容与官方原文链接的说明</strong>
                </div>
                <p>
                  本页面为兰州大学教务处前端重构演示原型（V1）的本地文章导览页。当前仅展示依据
                  <code>2026-11-25</code> 公开首页静态采集样本核实过的标题、栏目分类、配图与原始链接；
                  <strong v-if="article.titleTruncated">该条目在原首页列表中为节略标题，完整标题与正文请以官方原文为准。</strong>
                  <template v-else>出于数据真实性与防抓取边界约束，本原型不抓录也不编造公文正文与附件。</template>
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
  position: relative;
  width: 100%;
  height: calc(3.05 * var(--u));
  min-height: 210px;
  max-height: 320px;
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
    rgba(4, 22, 46, 0.84) 0%,
    rgba(4, 22, 46, 0.56) 55%,
    rgba(4, 22, 46, 0.84) 100%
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
}

.article-main {
  padding-bottom: calc(0.8 * var(--u));
}

.article-sheet {
  position: relative;
  z-index: 6;
  max-width: 1080px;
  margin: calc(-0.8 * var(--u)) auto 0;
  padding: calc(0.42 * var(--u)) calc(0.56 * var(--u)) calc(0.48 * var(--u));
  background: var(--surface-white);
  border-top: 4px solid var(--brand-primary);
  box-shadow: 0 14px 36px rgba(0, 26, 56, 0.09);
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

.arc-tit__heading {
  font-family: var(--font-serif);
  font-size: max(22px, calc(0.3 * var(--u)));
  font-weight: 700;
  line-height: 1.48;
  color: var(--text-primary);
}

.arc-tit__meta {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px 24px;
  font-size: 13px;
  color: var(--text-secondary);
}

.arc-tit__meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.article-figure {
  margin: 28px auto 0;
  max-width: 780px;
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
  padding: 26px 28px;
  background: #f8f6f2;
  border: 1px solid var(--border-subtle);
  border-left: 4px solid var(--brand-primary);
}

.article-notice-box__head {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  color: var(--brand-primary);
}

.article-notice-box p {
  margin-top: 12px;
  font-size: 14.5px;
  line-height: 1.8;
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
    height: 155px;
    min-height: 155px;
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
