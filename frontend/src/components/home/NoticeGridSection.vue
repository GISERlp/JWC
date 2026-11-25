<script setup lang="ts">
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import noticesData from '@/data/notices.json';
import type { ArticleRecord } from '@/types/portal';

const notices = (noticesData as ArticleRecord[]).slice(0, 6);

const formatIndex = (idx: number) => String(idx + 1).padStart(2, '0');
</script>

<template>
  <section class="notice-section pagecontainer" aria-label="通知公告">
    <div v-reveal="'fade-up'">
      <SectionTitle
        accent-text="通知"
        rest-text="公告"
        english-title="Notice and Announcement"
        more-route="/category/tongzhigonggao"
      />
    </div>

    <div v-reveal="'fade-up'" class="notice-grid">
      <ul class="notice-grid__list">
        <li v-for="(item, idx) in notices" :key="item.id" class="notice-card">
          <PortalLink
            class="notice-card__link"
            :target-type="item.targetType"
            :local-route="item.localRoute"
            :source-url="item.sourceUrl"
            :title="item.title"
          >
            <div class="notice-card__tag" aria-label="通知类别">
              <span>{{ item.subCategoryTag }}</span>
            </div>

            <div class="notice-card__body">
              <div class="notice-card__meta" title="原首页列表未披露核实日期，按交接规范不虚构日期">
                <span class="notice-card__num">{{ formatIndex(idx) }}</span>
                <span class="notice-card__sub">兰大教务</span>
                <span class="notice-card__pill">日期未核实</span>
              </div>

              <div class="notice-card__title-wrap">
                <h3 class="notice-card__title">{{ item.displayTitle }}</h3>
                <span v-if="item.titleTruncated" class="notice-card__truncated-hint">原站标题截断 · 查看原文</span>
              </div>
            </div>
          </PortalLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.notice-section {
  padding-top: calc(0.92 * var(--u));
}

.notice-grid {
  margin-top: calc(0.42 * var(--u));
}

.notice-grid__list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: calc(0.24 * var(--u)) calc(0.2 * var(--u));
}

.notice-card {
  position: relative;
  z-index: 1;
  padding: calc(0.16 * var(--u)) calc(0.22 * var(--u)) calc(0.16 * var(--u)) calc(0.16 * var(--u));
  border-bottom: 1px solid rgba(215, 207, 194, 0.55);
}

/* SDU verified left-to-right white hover sweep (in.css:604-616, 1636-1651) */
.notice-card::after {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 0;
  background: var(--surface-white);
  z-index: -1;
  transition: width var(--dur-base) var(--ease-out), box-shadow var(--dur-base) ease;
}

.notice-card:hover::after,
.notice-card:focus-within::after {
  width: 100%;
  box-shadow: var(--shadow-card);
}

.notice-card__link {
  display: flex;
  align-items: center;
  gap: calc(0.18 * var(--u));
  height: 100%;
}

.notice-card__tag {
  flex: 0 0 calc(0.42 * var(--u));
  min-width: 36px;
  height: calc(1.18 * var(--u));
  min-height: 96px;
  border-radius: 45px;
  background: var(--brand-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 4px;
  transition: background-color var(--dur-fast) ease;
}

.notice-card:hover .notice-card__tag {
  background: var(--brand-accent);
}

.notice-card__tag span {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  font-size: max(13px, calc(0.16 * var(--u)));
  color: var(--text-inverse);
  letter-spacing: 3px;
  line-height: 1;
  white-space: nowrap;
}

.notice-card__body {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: calc(0.18 * var(--u));
}

.notice-card__meta {
  flex: 0 0 76px;
  text-align: center;
}

.notice-card__num {
  display: block;
  font-family: var(--font-numeric);
  font-size: max(26px, calc(0.32 * var(--u)));
  font-weight: 700;
  line-height: 1.05;
  color: var(--brand-primary);
}

.notice-card__sub {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--brand-primary-mid);
  opacity: 0.86;
}

.notice-card__pill {
  display: inline-block;
  margin-top: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #eceae5;
  font-size: 11px;
  color: #6b727d;
  white-space: nowrap;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.notice-card:hover .notice-card__pill {
  background: rgba(0, 53, 107, 0.1);
  color: var(--brand-primary);
}

.notice-card__title-wrap {
  flex: 1 1 auto;
  min-width: 0;
}

.notice-card__title {
  font-size: max(15px, calc(0.185 * var(--u)));
  font-weight: 500;
  line-height: 1.55;
  color: var(--text-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color var(--dur-fast) ease;
}

.notice-card:hover .notice-card__title {
  color: var(--brand-primary);
}

.notice-card__truncated-hint {
  display: inline-block;
  margin-top: 6px;
  font-size: 11.5px;
  color: var(--text-muted);
}

@media (max-width: 1200px) {
  .notice-grid__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .notice-section {
    padding-top: 48px;
  }

  .notice-grid__list {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .notice-card {
    background: var(--surface-white);
    padding: 14px;
    border-radius: 4px;
    border-bottom: 0;
    box-shadow: 0 2px 10px rgba(0, 26, 56, 0.05);
  }
}
</style>
