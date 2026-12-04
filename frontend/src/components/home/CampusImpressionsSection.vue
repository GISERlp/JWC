<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next';
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import impressionsData from '@/data/impressions.json';
import type { ImpressionTile } from '@/types/portal';

const tiles = impressionsData as ImpressionTile[];
</script>

<template>
  <section class="impressions-section" aria-label="兰大印象与校园实景">
    <div class="pagecontainer">
      <div v-reveal="'fade-up'" class="impressions-header">
        <img
          class="impressions-figure is-left"
          src="/assets/decorative/dunhuang/apsara.webp"
          alt=""
          aria-hidden="true"
        />
        <SectionTitle
          accent-text="兰大"
          rest-text="印象"
          english-title="Campus Impressions"
          more-route="/category/jiaoxuexinwendongtai"
        />
        <img
          class="impressions-figure is-right"
          src="/assets/decorative/dunhuang/deer.webp"
          alt=""
          aria-hidden="true"
        />
      </div>

      <!-- 6-tile asymmetric curated collage mirroring SDU .reflection (in.css:1326-1486) -->
      <div v-reveal="'fade-up'" class="impressions-collage">
        <PortalLink
          v-for="(tile, idx) in tiles"
          :key="tile.id"
          class="impression-tile"
          :class="`impression-tile--${idx + 1}`"
          :target-type="tile.targetType"
          :local-route="tile.localRoute"
          :source-url="tile.sourceUrl"
          :title="tile.title"
        >
          <img :src="tile.image" :alt="tile.title" loading="lazy" />
          <div class="impression-tile__overlay">
            <span class="impression-tile__caption">{{ tile.caption }}</span>
            <div class="impression-tile__title-row">
              <h3 class="impression-tile__title">{{ tile.title }}</h3>
              <ArrowUpRight class="impression-tile__ext" :size="16" aria-hidden="true" />
            </div>
          </div>
        </PortalLink>
      </div>

      <div class="impressions-rule" aria-hidden="true" />
    </div>
  </section>
</template>

<style scoped>
.impressions-section {
  background: var(--surface-white);
  padding: calc(0.64 * var(--u)) 0 calc(0.36 * var(--u));
}

/* 敦煌卷草宝相花章节过渡纹：与专题栏目底部遥相呼应，正中衔接下方左对齐的业务系统矩阵 */
.impressions-rule {
  width: min(46%, 600px);
  aspect-ratio: 1105 / 167;
  margin: calc(0.42 * var(--u)) auto 0;
  background: url('/assets/decorative/dunhuang/rules/sheet2-row2.webp') no-repeat center / contain;
  opacity: 0.86;
  filter: saturate(0.86);
  pointer-events: none;
}

/* 敦煌插画：兰大印象标题两侧的飞天与九色鹿 */
.impressions-header {
  position: relative;
}

.impressions-figure {
  position: absolute;
  bottom: calc(-0.12 * var(--u));
  width: max(96px, calc(1.15 * var(--u)));
  height: auto;
  opacity: 0.92;
  pointer-events: none;
}

.impressions-figure.is-left {
  left: calc(1.9 * var(--u));
}

.impressions-figure.is-right {
  right: calc(1.9 * var(--u));
}

@media (max-width: 1180px) {
  .impressions-figure {
    display: none;
  }
}

/* Curated 12-col asymmetric editorial gallery preserving natural landscape aspect ratios */
.impressions-collage {
  margin-top: calc(0.44 * var(--u));
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-template-rows: repeat(6, calc(1.06 * var(--u)));
  gap: 14px;
}

.impression-tile--1 {
  grid-column: 1 / 6;
  grid-row: 1 / 5;
}

.impression-tile--2 {
  grid-column: 6 / 9;
  grid-row: 1 / 4;
}

.impression-tile--3 {
  grid-column: 9 / 13;
  grid-row: 1 / 4;
}

.impression-tile--4 {
  grid-column: 9 / 13;
  grid-row: 4 / 7;
}

.impression-tile--4 img {
  object-position: center 24%;
}

.impression-tile--5 {
  grid-column: 6 / 9;
  grid-row: 4 / 7;
}

.impression-tile--6 {
  grid-column: 1 / 6;
  grid-row: 5 / 7;
}

.impression-tile {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--brand-primary-deep);
  box-shadow: var(--shadow-card);
}

.impression-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.65s var(--ease-out);
}

.impression-tile:hover img {
  transform: scale(1.09);
}

.impression-tile__overlay {
  position: absolute;
  inset: 0;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  background: linear-gradient(
    to top,
    rgba(5, 22, 46, 0.86) 0%,
    rgba(5, 22, 46, 0.32) 42%,
    rgba(5, 22, 46, 0.04) 100%
  );
  color: var(--text-inverse);
  transition: background var(--dur-base) ease;
}

.impression-tile:hover .impression-tile__overlay {
  background: linear-gradient(
    to top,
    rgba(0, 42, 86, 0.9) 0%,
    rgba(0, 42, 86, 0.42) 52%,
    rgba(0, 42, 86, 0.08) 100%
  );
}

.impression-tile__caption {
  align-self: flex-start;
  padding: 2px 9px;
  margin-bottom: 8px;
  font-size: 11.5px;
  letter-spacing: 0.08em;
  background: rgba(197, 154, 69, 0.88);
  color: #0b1c30;
  font-weight: 700;
}

.impression-tile__title-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
}

.impression-tile__title {
  font-family: var(--font-serif);
  font-size: max(15px, calc(0.185 * var(--u)));
  font-weight: 700;
  line-height: 1.4;
}

.impression-tile--1 .impression-tile__title {
  font-size: max(18px, calc(0.23 * var(--u)));
}

.impression-tile__ext {
  flex: 0 0 auto;
  opacity: 0.65;
  transform: translate(0, 0);
  transition: opacity var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.impression-tile:hover .impression-tile__ext {
  opacity: 1;
  transform: translate(2px, -2px);
}

@media (max-width: 1024px) {
  .impressions-section {
    padding: 48px 0 32px;
  }

  .impressions-rule {
    width: min(86%, 460px);
    margin-top: 28px;
  }

  .impressions-collage {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto;
    gap: 12px;
  }

  .impression-tile--1,
  .impression-tile--2,
  .impression-tile--3,
  .impression-tile--4,
  .impression-tile--5,
  .impression-tile--6 {
    grid-column: auto;
    grid-row: auto;
    aspect-ratio: 16 / 10;
  }
}

@media (max-width: 640px) {
  .impressions-collage {
    grid-template-columns: 1fr;
  }

  .impression-tile__overlay {
    padding: 14px 16px;
  }
}
</style>
