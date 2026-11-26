<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next';
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import programsData from '@/data/characteristic-programs.json';
import type { CharacteristicTile } from '@/types/portal';

const tiles = programsData as CharacteristicTile[];
</script>

<template>
  <section class="characteristic-section" aria-label="特色培养与重点工作">
    <div class="pagecontainer">
      <div class="characteristic-grid">
        <!-- Top-left editorial header occupying cols 1-2 of row 1 on desktop (SDU .te .bt) -->
        <div v-reveal="'fade-right'" class="characteristic-grid__intro">
          <SectionTitle
            accent-text="特色"
            rest-text="工作"
            english-title="Featured Programs"
            align="left"
            more-route="/category/tesepeiyang"
          />
          <p class="characteristic-grid__lead">
            聚焦基础学科拔尖人才培养、国家基地建设、本研贯通与跨学科复合育人，系统呈现兰州大学本科教育教学改革标志性举措。
          </p>
          <div class="characteristic-grid__stats" aria-hidden="true">
            <span class="characteristic-grid__chip">7 项核心培养体系</span>
            <span class="characteristic-grid__chip">官方栏目直链</span>
          </div>
        </div>

        <!-- 7 staggered colored tiles mirroring SDU .te checkerboard with stroke-draw SVGs -->
        <PortalLink
          v-for="(tile, idx) in tiles"
          :key="tile.id"
          v-reveal="'fade-up'"
          class="characteristic-tile"
          :class="[`characteristic-tile--${idx + 1}`, { 'is-light': tile.isLightTile }]"
          :style="{ '--tile-bg': tile.bgColor }"
          :target-type="tile.targetType"
          :local-route="tile.localRoute"
          :source-url="tile.sourceUrl"
          :title="tile.title"
        >
          <div class="characteristic-tile__top">
            <span class="characteristic-tile__tag">{{ tile.shortTag }}</span>
            <ArrowUpRight class="characteristic-tile__ext" :size="15" aria-hidden="true" />
          </div>

          <div class="characteristic-tile__icon" aria-hidden="true">
            <!-- Bespoke stroke-animated line icons mirroring SDU drawLine animation -->
            <svg
              v-if="tile.iconKey === 'top-talent'"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path class="draw-path" d="M32 8L54 19L32 30L10 19L32 8Z" />
              <path class="draw-path" d="M18 24V40C18 45.5 24.3 50 32 50C39.7 50 46 45.5 46 40V24" />
              <path class="draw-path" d="M54 19V38" />
              <circle class="draw-path" cx="54" cy="41" r="3" />
            </svg>

            <svg
              v-else-if="tile.iconKey === 'base'"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path class="draw-path" d="M10 24L32 10L54 24H10Z" />
              <path class="draw-path" d="M16 24V48M26.5 24V48M37.5 24V48M48 24V48" />
              <path class="draw-path" d="M8 48H56M12 54H52" />
            </svg>

            <svg
              v-else-if="tile.iconKey === 'pathway'"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle class="draw-path" cx="14" cy="48" r="5" />
              <circle class="draw-path" cx="32" cy="32" r="5" />
              <circle class="draw-path" cx="50" cy="16" r="5" />
              <path class="draw-path" d="M18 44L28 36M36 28L46 20" />
              <path class="draw-path" d="M39 16H45M50 21V27" />
              <path class="draw-path" d="M12 20C20 12 34 12 42 18" />
            </svg>

            <svg
              v-else-if="tile.iconKey === 'micro'"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect class="draw-path" x="10" y="10" width="18" height="18" rx="2" />
              <rect class="draw-path" x="36" y="10" width="18" height="18" rx="2" />
              <rect class="draw-path" x="10" y="36" width="18" height="18" rx="2" />
              <path class="draw-path" d="M36 45H54M45 36V54" />
            </svg>

            <svg
              v-else-if="tile.iconKey === 'minor'"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle class="draw-path" cx="25" cy="32" r="15" />
              <circle class="draw-path" cx="39" cy="32" r="15" />
              <path class="draw-path" d="M32 20V44" />
            </svg>

            <svg
              v-else-if="tile.iconKey === 'mentor'"
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path class="draw-path" d="M12 16H28C30.2 16 32 17.8 32 20V50C32 47.8 30.2 46 28 46H12V16Z" />
              <path class="draw-path" d="M52 16H36C33.8 16 32 17.8 32 20V50C32 47.8 33.8 46 36 46H52V16Z" />
              <path class="draw-path" d="M17 24H26M17 32H26M38 24H47M38 32H47" />
            </svg>

            <svg
              v-else
              viewBox="0 0 64 64"
              fill="none"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle class="draw-path" cx="32" cy="24" r="13" />
              <path class="draw-path" d="M32 16L34.4 20.8L39.6 21.6L35.8 25.3L36.7 30.5L32 28L27.3 30.5L28.2 25.3L24.4 21.6L29.6 20.8L32 16Z" />
              <path class="draw-path" d="M24 35L20 54L32 47L44 54L40 35" />
            </svg>
          </div>

          <h3 class="characteristic-tile__title">{{ tile.title }}</h3>
        </PortalLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.characteristic-section {
  position: relative;
  background: url('/assets/decorative/campus-lattice-bg.svg') no-repeat center top / cover;
  padding: calc(0.8 * var(--u)) 0 calc(0.88 * var(--u));
  border-top: 1px solid rgba(var(--brand-primary-rgb), 0.08);
  border-bottom: 1px solid rgba(var(--brand-primary-rgb), 0.08);
}

.characteristic-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  grid-auto-rows: calc(2.34 * var(--u));
  gap: 0;
  perspective: 1200px;
}

.characteristic-grid__intro {
  grid-column: 1 / 3;
  grid-row: 1;
  padding: calc(0.1 * var(--u)) calc(0.45 * var(--u)) calc(0.1 * var(--u)) 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.characteristic-grid__lead {
  margin-top: calc(0.18 * var(--u));
  font-size: max(13.5px, calc(0.155 * var(--u)));
  line-height: 1.72;
  color: var(--text-secondary);
  max-width: 480px;
}

.characteristic-grid__stats {
  margin-top: calc(0.16 * var(--u));
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.characteristic-grid__chip {
  padding: 3px 11px;
  font-size: 12px;
  color: var(--brand-primary);
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(var(--brand-primary-rgb), 0.16);
}

/* 敦煌飞天：标题块下方的小幅插画 */


/* SDU .te diagonal checkerboard desktop placement (3 rows x 5 cols) */
.characteristic-tile--1 {
  grid-column: 3;
  grid-row: 1;
}

.characteristic-tile--2 {
  grid-column: 5;
  grid-row: 1;
}

.characteristic-tile--3 {
  grid-column: 2;
  grid-row: 2;
}

.characteristic-tile--4 {
  grid-column: 4;
  grid-row: 2;
}

.characteristic-tile--5 {
  grid-column: 1;
  grid-row: 3;
}

.characteristic-tile--6 {
  grid-column: 3;
  grid-row: 3;
}

.characteristic-tile--7 {
  grid-column: 5;
  grid-row: 3;
}

.characteristic-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: calc(0.22 * var(--u)) calc(0.22 * var(--u)) calc(0.28 * var(--u));
  background: var(--tile-bg);
  color: var(--text-inverse);
  text-align: center;
  box-shadow: 0 12px 28px rgba(0, 22, 48, 0.1);
  transition:
    transform var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    filter var(--dur-fast) ease;
}

.characteristic-tile.is-light {
  color: var(--brand-primary);
  border: 1px solid rgba(var(--brand-primary-rgb), 0.14);
}

.characteristic-tile::before {
  content: '';
  position: absolute;
  inset: 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  pointer-events: none;
  transition: border-color var(--dur-fast) ease, inset var(--dur-fast) ease;
}

.characteristic-tile.is-light::before {
  border-color: rgba(var(--brand-primary-rgb), 0.12);
}

.characteristic-tile:hover {
  z-index: 4;
  transform: translateY(-6px) scale(1.02);
  box-shadow: 0 20px 38px rgba(73, 60, 45, 0.22);
}

.characteristic-tile:hover::before {
  inset: 7px;
  border-color: rgba(255, 255, 255, 0.42);
}

.characteristic-tile.is-light:hover::before {
  border-color: rgba(var(--brand-primary-rgb), 0.36);
}

.characteristic-tile__top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  opacity: 0.78;
}

.characteristic-tile__tag {
  letter-spacing: 0.08em;
}

.characteristic-tile__ext {
  opacity: 0.55;
  transition: transform var(--dur-fast) ease, opacity var(--dur-fast) ease;
}

.characteristic-tile:hover .characteristic-tile__ext {
  opacity: 1;
  transform: translate(2px, -2px);
}

.characteristic-tile__icon {
  width: calc(0.66 * var(--u));
  height: calc(0.66 * var(--u));
  min-width: 48px;
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.characteristic-tile__icon svg {
  width: 100%;
  height: 100%;
}

.draw-path {
  stroke-dasharray: 220;
  stroke-dashoffset: 0;
}

.characteristic-tile:hover .draw-path {
  stroke-dashoffset: 220;
  animation: drawLine 1.5s var(--ease-out) forwards;
}

.characteristic-tile__title {
  font-family: var(--font-serif);
  font-size: max(15px, calc(0.195 * var(--u)));
  font-weight: 700;
  line-height: 1.42;
  letter-spacing: 0.03em;
}

@media (max-width: 1024px) {
  .characteristic-section {
    padding: 52px 0;
  }

  .characteristic-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-auto-rows: auto;
    gap: 14px;
  }

  .characteristic-grid__intro {
    grid-column: 1 / -1;
    grid-row: auto;
    padding: 0 0 12px;
  }

  .characteristic-tile--1,
  .characteristic-tile--2,
  .characteristic-tile--3,
  .characteristic-tile--4,
  .characteristic-tile--5,
  .characteristic-tile--6,
  .characteristic-tile--7 {
    grid-column: auto;
    grid-row: auto;
    min-height: 178px;
    padding: 18px 14px 20px;
  }
}

@media (max-width: 640px) {
  .characteristic-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .characteristic-tile--7 {
    grid-column: 1 / -1;
    min-height: 136px;
  }

  .characteristic-tile__title {
    font-size: 15px;
  }
}
</style>
