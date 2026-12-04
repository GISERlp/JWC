<script setup lang="ts">
import { ref } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper/types';
import 'swiper/css';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-vue-next';
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import specialColumnsData from '@/data/special-columns.json';
import type { ShowcaseCard } from '@/types/portal';

const cards = specialColumnsData as ShowcaseCard[];
const modules = [Autoplay, A11y];

const swiperRef = ref<SwiperInstance | null>(null);
const activeIndex = ref(0);
const isBeginning = ref(true);
const isEnd = ref(false);

const syncNavState = (swiper: SwiperInstance) => {
  activeIndex.value = swiper.activeIndex;
  isBeginning.value = swiper.isBeginning;
  isEnd.value = swiper.isEnd;
};

const onSwiper = (swiper: SwiperInstance) => {
  swiperRef.value = swiper;
  syncNavState(swiper);
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1025;
  /* Mirror SDU index.js:116 — autoplay disabled on desktop, enabled only on compact viewports */
  if (reduced || isDesktop) {
    swiper.autoplay?.stop();
  }
};

const slidePrev = () => swiperRef.value?.slidePrev();
const slideNext = () => swiperRef.value?.slideNext();
</script>

<template>
  <section class="special-section" aria-label="专题栏目">
    <div class="pagecontainer">
      <div v-reveal="'fade-up'" class="special-section__head">
        <SectionTitle
          accent-text="专题"
          rest-text="栏目"
          english-title="Special Columns"
          more-route="/category/zhuantilanmu"
        />
      </div>

      <div v-reveal="'fade-up'" class="special-carousel-wrap">
        <Swiper
          :modules="modules"
          :slides-per-view="1"
          :space-between="16"
          :speed="520"
          :autoplay="{ delay: 4500, disableOnInteraction: false }"
          :breakpoints="{
            640: { slidesPerView: 2, spaceBetween: 18 },
            1025: { slidesPerView: 4, spaceBetween: 24, autoplay: false }
          }"
          class="special-carousel"
          @swiper="onSwiper"
          @slide-change="syncNavState"
        >
          <SwiperSlide
            v-for="(card, idx) in cards"
            :key="card.id"
            class="special-carousel__slide"
            :class="{ 'is-staggered': idx % 2 === 1 }"
          >
            <PortalLink
              class="special-card"
              :target-type="card.targetType"
              :local-route="card.localRoute"
              :source-url="card.sourceUrl"
              :title="card.title"
              :style="{ '--card-accent': card.accentColor }"
            >
              <div class="special-card__media">
                <img
                  v-if="card.image"
                  :src="card.image"
                  :alt="card.title"
                  loading="lazy"
                />
                <div class="special-card__scrim" aria-hidden="true" />
                <span class="special-card__tag">{{ card.tag }}</span>
              </div>

              <div class="special-card__body">
                <div class="special-card__title-row">
                  <h3 class="special-card__title">{{ card.title }}</h3>
                  <ArrowUpRight class="special-card__ext" :size="16" aria-hidden="true" />
                </div>
                <p class="special-card__subtitle">{{ card.subtitle }}</p>
                <span class="special-card__bar" aria-hidden="true" />
              </div>
            </PortalLink>
          </SwiperSlide>
        </Swiper>

        <div class="special-section__footer">
          <div class="special-rule" aria-hidden="true" />

          <div class="special-carousel__controls" aria-label="专题栏目翻页控制">
            <button
              type="button"
              class="special-carousel__btn"
              :disabled="isBeginning"
              aria-label="上一组专题栏目"
              @click="slidePrev"
            >
              <ArrowLeft :size="17" :stroke-width="1.9" />
            </button>
            <span class="special-carousel__counter">
              {{ String(activeIndex + 1).padStart(2, '0') }} / {{ String(cards.length).padStart(2, '0') }}
            </span>
            <button
              type="button"
              class="special-carousel__btn"
              :disabled="isEnd"
              aria-label="下一组专题栏目"
              @click="slideNext"
            >
              <ArrowRight :size="17" :stroke-width="1.9" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.special-section {
  background: var(--surface-white);
  padding: calc(0.76 * var(--u)) 0 calc(0.36 * var(--u));
}

.special-carousel-wrap {
  margin-top: calc(0.46 * var(--u));
}

.special-carousel {
  padding-bottom: 12px;
}

/* Signature SDU .fc even-card stagger (in.css:843-845) */
.special-carousel__slide.is-staggered {
  margin-top: calc(0.45 * var(--u));
}

.special-card {
  display: flex;
  flex-direction: column;
  background: var(--surface-white);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  transition:
    transform var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    border-color var(--dur-fast) ease;
}

.special-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 16px 34px rgba(0, 26, 56, 0.12);
  border-color: rgba(var(--brand-primary-rgb), 0.3);
}

.special-card__media {
  position: relative;
  width: 100%;
  height: calc(2.74 * var(--u));
  min-height: 196px;
  overflow: hidden;
  background: var(--brand-primary-deep);
}

.special-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--dur-base) var(--ease-out);
}

.special-card:hover .special-card__media img {
  transform: scale(1.1);
}

.special-card__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(6, 22, 45, 0.28) 0%,
    rgba(6, 22, 45, 0.04) 45%,
    rgba(6, 22, 45, 0.44) 100%
  );
  pointer-events: none;
}

.special-card__tag {
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 4px 11px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--text-inverse);
  background: rgba(7, 36, 71, 0.78);
  border-left: 3px solid var(--brand-gold);
  backdrop-filter: blur(4px);
}

.special-card__body {
  position: relative;
  padding: calc(0.22 * var(--u)) calc(0.22 * var(--u)) calc(0.24 * var(--u));
  background: var(--surface-white);
}

.special-card__title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.special-card__title {
  font-family: var(--font-serif);
  font-size: max(16px, calc(0.2 * var(--u)));
  font-weight: 700;
  line-height: 1.45;
  color: var(--text-primary);
  min-height: 2.9em;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color var(--dur-fast) ease;
}

.special-card__ext {
  flex: 0 0 auto;
  margin-top: 4px;
  color: var(--brand-primary);
  opacity: 0.45;
  transition:
    opacity var(--dur-fast) ease,
    transform var(--dur-fast) ease;
}

.special-card:hover .special-card__title {
  color: var(--brand-primary);
}

.special-card:hover .special-card__ext {
  opacity: 1;
  transform: translate(2px, -2px);
}

.special-card__subtitle {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-muted);
}

.special-card__bar {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 0;
  height: 3px;
  background: var(--card-accent, var(--brand-primary));
  transition: width var(--dur-base) var(--ease-out);
}

.special-card:hover .special-card__bar {
  width: 100%;
}

.special-section__footer {
  position: relative;
  margin-top: calc(0.24 * var(--u));
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
}

/* 敦煌卷草宝相花章节过渡纹：正中收束错落卡片下方留白，衔接特色工作板块 */
.special-rule {
  width: min(46%, 600px);
  aspect-ratio: 1105 / 167;
  background: url('/assets/decorative/dunhuang/rules/sheet2-row2.webp') no-repeat center / contain;
  opacity: 0.86;
  filter: saturate(0.86);
  pointer-events: none;
}

.special-carousel__controls {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.special-carousel__btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  background: var(--surface-paper);
  color: var(--brand-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color var(--dur-fast) ease,
    color var(--dur-fast) ease,
    border-color var(--dur-fast) ease;
}

.special-carousel__btn:hover:not(:disabled) {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: var(--text-inverse);
}

.special-carousel__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.special-carousel__counter {
  font-family: var(--font-numeric);
  font-size: 13px;
  letter-spacing: 0.08em;
  color: var(--text-secondary);
}

@media (max-width: 1024px) {
  .special-section {
    padding: 48px 0 32px;
  }

  .special-section__footer {
    flex-direction: column;
    gap: 18px;
    margin-top: 18px;
  }

  .special-carousel__controls {
    position: static;
    transform: none;
    align-self: flex-end;
    order: -1;
  }

  .special-rule {
    width: min(86%, 460px);
  }

  .special-carousel__slide.is-staggered {
    margin-top: 0;
  }

  .special-card__media {
    height: 210px;
  }

  .special-card__body {
    padding: 16px;
  }

  .special-card__title {
    min-height: auto;
  }
}
</style>
