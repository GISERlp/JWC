<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink, Home } from 'lucide-vue-next';
import { newsSourceLabel, verifiedNewsDate } from '@/data/teaching-news';
import type { ArticleRecord } from '@/types/portal';

defineProps<{
  article: ArticleRecord;
  previous: ArticleRecord | null;
  next: ArticleRecord | null;
}>();
</script>

<template>
  <div class="news-detail">
    <div class="news-detail__masthead" aria-hidden="true" />
    <nav class="news-detail__breadcrumb page_container" aria-label="当前位置">
      <RouterLink to="/"><Home :size="15" aria-hidden="true" /> 网站首页</RouterLink>
      <ChevronRight :size="14" aria-hidden="true" />
      <RouterLink :to="`/category/${article.categoryId}`">{{ article.categoryLabel }}</RouterLink>
      <ChevronRight :size="14" aria-hidden="true" />
      <span aria-current="page">新闻详情</span>
    </nav>

    <article class="news-detail__paper">
      <header class="news-detail__heading">
        <span class="news-detail__tag">{{ article.subCategoryTag }}</span>
        <h1>{{ article.title }}</h1>
        <div class="news-detail__meta">
          <span>{{ newsSourceLabel(article.sourceUrl) }}</span>
          <time v-if="verifiedNewsDate(article)" :datetime="article.publishedAt ?? undefined">
            {{ article.publishedAt }}
          </time>
        </div>
      </header>

      <p v-if="article.summary" class="news-detail__summary">{{ article.summary }}</p>

      <figure v-if="article.image" class="article-figure news-detail__figure">
        <img :src="article.image" :alt="article.title" />
        <figcaption>图片来源 · 兰州大学教务处</figcaption>
      </figure>

      <div class="news-detail__source">
        <p v-if="article.titleTruncated">首页采用节录标题，完整标题和正文见原文。</p>
        <a class="article-cta-primary news-detail__primary" :href="article.sourceUrl"
          target="_blank" rel="noopener noreferrer">
          阅读原文 <ExternalLink :size="16" aria-hidden="true" />
        </a>
        <a v-if="article.alternateSource" class="news-detail__alternate"
          :href="article.alternateSource.url" target="_blank" rel="noopener noreferrer">
          {{ article.alternateSource.label }} <ExternalLink :size="14" aria-hidden="true" />
        </a>
      </div>

      <nav v-if="previous || next" class="news-detail__neighbors" aria-label="相邻新闻">
        <RouterLink v-if="previous" :to="previous.localRoute" class="news-detail__neighbor">
          <span><ArrowLeft :size="15" aria-hidden="true" /> 上一篇</span>
          <strong>{{ previous.displayTitle }}</strong>
        </RouterLink>
        <RouterLink v-if="next" :to="next.localRoute" class="news-detail__neighbor news-detail__neighbor--next">
          <span>下一篇 <ArrowRight :size="15" aria-hidden="true" /></span>
          <strong>{{ next.displayTitle }}</strong>
        </RouterLink>
      </nav>
    </article>
  </div>
</template>

<style scoped>
.news-detail {
  background: #f5f7fa;
  padding-bottom: clamp(30px, 5vw, 80px);
}

.news-detail__masthead {
  min-height: var(--header-height);
  background: var(--brand-primary);
}

:global(.portal-shell:has(.news-detail) .portal-header__scrim) {
  display: none;
}

.news-detail__breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  padding-block: 14px;
  color: var(--text-secondary);
  font-size: 13px;
}

.news-detail__breadcrumb a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.news-detail__breadcrumb a:hover { color: var(--brand-primary); }

.news-detail__paper {
  width: min(var(--container-inner), 1050px);
  margin-inline: auto;
  padding: clamp(22px, 4.5vw, 72px);
  background: var(--surface-white);
  border-top: 3px solid var(--brand-primary);
  box-shadow: var(--shadow-card);
}

.news-detail__heading {
  padding-bottom: clamp(18px, 3vw, 34px);
  border-bottom: 1px solid var(--border-line);
}

.news-detail__tag {
  display: inline-block;
  border-left: 3px solid var(--brand-gold);
  padding-left: 9px;
  color: var(--brand-primary);
  font-size: 14px;
  font-weight: 650;
}

.news-detail__heading h1 {
  margin-top: 13px;
  font-family: var(--font-serif);
  font-size: clamp(25px, 3vw, 44px);
  line-height: 1.35;
  color: var(--brand-primary-deep);
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.news-detail__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 18px;
  margin-top: 15px;
  color: var(--text-secondary);
  font-size: 13px;
}

.news-detail__summary {
  margin-top: 24px;
  max-width: 65ch;
  line-height: 1.85;
}

.news-detail__figure {
  max-width: 800px;
  margin: clamp(20px, 3vw, 36px) auto 0;
}

.news-detail__figure img {
  width: 100%;
  max-height: 620px;
  object-fit: contain;
  background: #f5f7fa;
}

.news-detail__figure figcaption {
  margin-top: 8px;
  text-align: center;
  color: var(--text-secondary);
  font-size: 13px;
}

.news-detail__source {
  margin-top: clamp(21px, 3vw, 38px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
}

.news-detail__source > p {
  flex-basis: 100%;
  color: var(--text-secondary);
  font-size: 14px;
}

.news-detail__primary, .news-detail__alternate {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.news-detail__primary {
  padding: 9px 16px;
  background: var(--brand-primary);
  color: var(--text-inverse);
  font-weight: 650;
}

.news-detail__primary:hover { background: var(--brand-primary-deep); }
.news-detail__alternate { color: var(--brand-primary); }
.news-detail__alternate:hover { text-decoration: underline; }

.news-detail__neighbors {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: clamp(30px, 4vw, 52px);
  padding-top: 18px;
  border-top: 1px solid var(--border-line);
}

.news-detail__neighbor {
  display: grid;
  align-content: start;
  gap: 5px;
  padding: 12px 14px;
  background: #f5f7fa;
}

.news-detail__neighbor--next { grid-column: 2; }
.news-detail__neighbor:hover { background: #eaf0f6; }

.news-detail__neighbor span {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--brand-primary);
  font-size: 13px;
}

.news-detail__neighbor strong { overflow-wrap: anywhere; }

@media (max-width: 560px) {
  .news-detail__neighbors { grid-template-columns: minmax(0, 1fr); }
  .news-detail__neighbor--next { grid-column: auto; }
}
</style>
