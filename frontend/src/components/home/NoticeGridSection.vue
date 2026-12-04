<script setup lang="ts">
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import noticesData from '@/data/notices.json';
import type { ArticleRecord } from '@/types/portal';

const notices = (noticesData as ArticleRecord[]).slice(0, 6);

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

/** 将 YYYY-MM-DD 拆为「日 / 年.月 / 星期」三段 */
const dateParts = (iso: string | null) => {
  if (!iso) return null;
  const [y, m, d] = iso.split('-');
  const weekday = WEEKDAYS[new Date(`${iso}T00:00:00+08:00`).getDay()] ?? '';
  return { day: d, ym: `${y}.${m}`, weekday };
};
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

    <!-- 敦煌泥金回纹细线框：框住通知列表与核实说明 -->
    <div class="dh-frame notice-frame">
      <ul v-reveal="'fade-up'" class="notice-grid">
        <li v-for="item in notices" :key="item.id" class="notice-card">
          <PortalLink
            class="notice-card__link"
            :target-type="item.targetType"
            :local-route="item.localRoute"
            :source-url="item.sourceUrl"
            :title="item.title"
          >
            <!-- 左侧竖排栏目胶囊（兰大青金蓝渐变） -->
            <span class="notice-card__rail" aria-hidden="true">
              <span class="notice-card__rail-text">{{ item.subCategoryTag }}</span>
            </span>

            <!-- 日期块：日 / 年月 / 星期 -->
            <span class="notice-card__date">
              <template v-if="dateParts(item.publishedAt)">
                <span class="notice-card__day">{{ dateParts(item.publishedAt)?.day }}</span>
                <span class="notice-card__ym">{{ dateParts(item.publishedAt)?.ym }}</span>
                <span class="notice-card__week">{{ dateParts(item.publishedAt)?.weekday }}</span>
              </template>
              <template v-else>
                <span class="notice-card__day is-muted">--</span>
                <span class="notice-card__ym">日期未核实</span>
              </template>
            </span>

            <span class="notice-card__title">{{ item.displayTitle }}</span>
          </PortalLink>
        </li>
      </ul>

      <p class="notice-grid__note">
        标题、发布日期与附件清单已逐条对照官方原文页核实（核实日期 2026-11-26）
      </p>
    </div>

    <span class="dh-motif dh-motif--lotus-left" aria-hidden="true" />

    <!-- 极细泥金渐变分隔线：轻盈收束通知公告与下方教学新闻动态 -->
    <div class="notice-rule notice-rule--gold-line" aria-hidden="true">
      <span class="notice-rule__diamond" />
    </div>
  </section>
</template>

<style scoped>
.notice-section {
  padding: calc(0.56 * var(--u)) 0 0;
}

.notice-frame {
  padding: 6px 10px 4px;
  margin-top: calc(0.42 * var(--u));
}

/* 极细泥金分隔线 + 中心微菱点缀：与泥金回纹框同色呼应，保持通透呼吸感 */
.notice-rule--gold-line {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(48%, 620px);
  height: 16px;
  margin: calc(0.44 * var(--u)) auto 0;
}

.notice-rule--gold-line::before,
.notice-rule--gold-line::after {
  content: '';
  flex: 1 1 auto;
  height: 1px;
}

.notice-rule--gold-line::before {
  background: linear-gradient(90deg, transparent 0%, rgba(197, 154, 69, 0.25) 38%, rgba(197, 154, 69, 0.65) 100%);
}

.notice-rule--gold-line::after {
  background: linear-gradient(90deg, rgba(197, 154, 69, 0.65) 0%, rgba(197, 154, 69, 0.25) 62%, transparent 100%);
}

.notice-rule__diamond {
  flex: 0 0 auto;
  width: 6px;
  height: 6px;
  margin: 0 12px;
  border: 1px solid rgba(197, 154, 69, 0.8);
  background: rgba(238, 204, 162, 0.5);
  transform: rotate(45deg);
}

@media (max-width: 768px) {
  .notice-rule--gold-line {
    width: 78%;
    margin-top: 28px;
  }
}

/* 3 × 2 网格 */
.notice-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: calc(0.3 * var(--u)) 0;
}

.notice-card {
  position: relative;
  z-index: 1;
  display: flex;
  min-height: calc(1.5 * var(--u));
}

/* 悬停：白底从左到右铺开（0.8s） */
.notice-card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: 2px;
  background: var(--surface-white);
  box-shadow: 0 10px 26px rgba(0, 26, 56, 0.09);
  transform: scaleX(0);
  transform-origin: left center;
  opacity: 0;
  transition:
    transform 800ms cubic-bezier(0.4, 0, 0.2, 1),
    opacity 260ms ease;
}

.notice-card:hover::before,
.notice-card:focus-within::before {
  transform: scaleX(1);
  opacity: 1;
}

.notice-card__link {
  display: flex;
  align-items: center;
  gap: calc(0.24 * var(--u));
  width: 100%;
  padding: calc(0.1 * var(--u)) 26px calc(0.15 * var(--u)) 18px;
}

/* 竖排栏目胶囊：兰大蓝渐变 */
.notice-card__rail {
  flex: 0 0 auto;
  align-self: center;
  width: calc(0.45 * var(--u));
  height: calc(1.25 * var(--u));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(0.1 * var(--u));
  border-radius: 45px;
  background: linear-gradient(180deg, var(--brand-accent) 0%, var(--brand-primary) 55%, var(--brand-primary-deep) 100%);
  transition: box-shadow var(--dur-base) ease;
}

.notice-card:hover .notice-card__rail,
.notice-card:focus-within .notice-card__rail {
  box-shadow: 0 10px 22px rgba(0, 53, 107, 0.28);
}

.notice-card__rail-text {
  writing-mode: vertical-rl;
  text-orientation: upright;
  font-size: calc(0.18 * var(--u));
  font-weight: 400;
  letter-spacing: 4px;
  line-height: 0.25em;
  white-space: nowrap;
  color: var(--text-inverse);
}

/* 日期块：日 / 年月 / 星期胶囊 */
.notice-card__date {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: calc(0.63 * var(--u));
}

.notice-card__day {
  font-family: var(--font-numeric);
  font-size: calc(0.34 * var(--u));
  font-weight: 700;
  line-height: 1.1;
  color: var(--brand-primary);
  letter-spacing: 0;
  transition: color var(--dur-fast) ease;
}

.notice-card__day.is-muted {
  color: var(--text-muted);
}

.notice-card__ym {
  font-family: var(--font-numeric);
  font-size: calc(0.14 * var(--u));
  letter-spacing: 0;
  color: var(--text-secondary);
}

.notice-card__week {
  margin-top: calc(0.13 * var(--u));
  padding: 0 12px;
  height: 23px;
  line-height: 23px;
  border-radius: 45px;
  background: rgba(var(--brand-primary-rgb), 0.06);
  font-size: calc(0.13 * var(--u));
  color: var(--text-secondary);
  white-space: nowrap;
}

/* 标题：20px / 行高 32px / 两行 */
.notice-card__title {
  flex: 1 1 auto;
  min-width: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: calc(0.2 * var(--u));
  font-weight: 400;
  line-height: 1.6;
  color: var(--text-primary);
  transition: color var(--dur-fast) ease;
}

.notice-card:hover .notice-card__title,
.notice-card:focus-within .notice-card__title {
  color: var(--brand-primary);
}

.notice-grid__note {
  margin-top: 18px;
  padding: 0 12px 4px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--text-muted);
  text-align: right;
}

@media (prefers-reduced-motion: reduce) {
  .notice-card::before {
    transition-duration: 1ms;
  }
}

@media (max-width: 1200px) {
  .notice-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .notice-section {
    padding: 36px 0 0;
  }

  .notice-frame {
    margin-top: 24px;
    padding: 4px;
  }

  .notice-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .notice-card {
    min-height: 0;
  }

  .notice-card__link {
    gap: 14px;
    padding: 10px 12px 12px 4px;
  }

  .notice-card__rail {
    width: 40px;
    height: 96px;
    padding: 8px;
  }

  .notice-card__rail-text {
    font-size: 15px;
    letter-spacing: 4px;
  }

  .notice-card__date {
    min-width: 58px;
  }

  .notice-card__day {
    font-size: 26px;
  }

  .notice-card__week {
    margin-top: 6px;
    padding: 0 8px;
    height: 20px;
    line-height: 20px;
    font-size: 11px;
  }

  .notice-card__title {
    font-size: 15px;
    line-height: 1.6;
  }

  .notice-grid__note {
    margin-top: 14px;
    text-align: left;
  }
}
</style>
