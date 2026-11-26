<script setup lang="ts">
import { ref } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper/types';
import 'swiper/css';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-vue-next';
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import teachingStyleData from '@/data/teaching-style.json';
import type { ShowcaseCard } from '@/types/portal';

const cards = teachingStyleData as ShowcaseCard[];
const modules = [Autoplay, A11y];

const swiperRef = ref<SwiperInstance | null>(null);
const isBeginning = ref(true);
const isEnd = ref(false);

const syncState = (swiper: SwiperInstance) => {
  isBeginning.value = swiper.isBeginning;
  isEnd.value = swiper.isEnd;
};

const onSwiper = (swiper: SwiperInstance) => {
  swiperRef.value = swiper;
  syncState(swiper);
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1025;
  /* Mirror SDU index.js:157-205 — 5-col desktop static, tablet/mobile 4500ms */
  if (reduced || isDesktop) {
    swiper.autoplay?.stop();
  }
};

const slidePrev = () => swiperRef.value?.slidePrev();
const slideNext = () => swiperRef.value?.slideNext();

const romanMarks = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌'];
</script>

<template>
  <section class="style-section" aria-label="教学风采">
    <div class="pagecontainer">
      <div v-reveal="'fade-up'" class="style-section__head">
        <SectionTitle
          accent-text="教学"
          rest-text="风采"
          english-title="Teaching Style"
          more-route="/category/jiaoxuefengcai"
        />
      </div>

      <span class="dh-motif dh-motif--cloud-left" aria-hidden="true" />

      <div v-reveal="'fade-up'" class="style-carousel-wrap">
        <Swiper
          :modules="modules"
          :slides-per-view="1"
          :space-between="16"
          :speed="520"
          :autoplay="{ delay: 4500, disableOnInteraction: false }"
          :breakpoints="{
            640: { slidesPerView: 2, spaceBetween: 18 },
            1025: { slidesPerView: 5, spaceBetween: 20, autoplay: false }
          }"
          class="style-carousel"
          @swiper="onSwiper"
          @slide-change="syncState"
        >
          <SwiperSlide v-for="(card, idx) in cards" :key="card.id" class="style-carousel__slide">
            <PortalLink
              class="style-card"
              :target-type="card.targetType"
              :local-route="card.localRoute"
              :source-url="card.sourceUrl"
              :title="card.title"
              :style="{ '--poster-accent': card.accentColor }"
            >
              <!-- Bespoke academic editorial poster (INFERRED visual — real LZU sub-column metadata) -->
              <div class="style-card__poster">
                <div class="style-card__poster-pattern" aria-hidden="true" />
                <div class="style-card__poster-top">
                  <span class="style-card__index">{{ card.tag }}</span>
                  <span class="style-card__seal" aria-hidden="true">{{ romanMarks[idx] || idx + 1 }}</span>
                </div>

                <div class="style-card__poster-center">
                  <span class="style-card__poster-en">LZU TEACHING EXCELLENCE</span>
                  <strong class="style-card__poster-title">{{ card.title }}</strong>
                </div>

                <div class="style-card__poster-foot">
                  <span class="style-card__poster-badge">栏目导览 · 示意版式</span>
                  <ArrowUpRight :size="15" aria-hidden="true" />
                </div>
              </div>

              <!-- Signature SDU .Student .txt left rule + accent bar + diamond dot (in.css:1265-1315) -->
              <div class="style-card__txt">
                <span class="style-card__accent-bar" aria-hidden="true" />
                <h3 class="style-card__title">{{ card.title }}</h3>
                <p class="style-card__desc">{{ card.description }}</p>
              </div>
            </PortalLink>
          </SwiperSlide>
        </Swiper>

        <div class="style-carousel__footer">
          <span class="style-carousel__note">
            注：以上 8 项为兰州大学教务处真实“教学风采”子栏目入口，人物照片未在静态首页抓取，封面采用学术版式示意。
          </span>
          <div class="style-carousel__controls" aria-label="教学风采翻页控制">
            <button
              type="button"
              class="style-carousel__btn"
              :disabled="isBeginning"
              aria-label="上一组教学风采"
              @click="slidePrev"
            >
              <ArrowLeft :size="16" :stroke-width="1.9" />
            </button>
            <button
              type="button"
              class="style-carousel__btn"
              :disabled="isEnd"
              aria-label="下一组教学风采"
              @click="slideNext"
            >
              <ArrowRight :size="16" :stroke-width="1.9" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.style-section {
  background: linear-gradient(180deg, #faf7f2 0%, #ffffff 100%);
  padding: calc(0.76 * var(--u)) 0 calc(0.64 * var(--u));
}

.style-carousel-wrap {
  margin-top: calc(0.44 * var(--u));
}

.style-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.style-card__poster {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  padding: 20px 18px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: var(--text-inverse);
  background:
    radial-gradient(circle at 86% 16%, rgba(238, 204, 162, 0.24), transparent 44%),
    linear-gradient(155deg, var(--poster-accent) 0%, #071e3a 100%);
  overflow: hidden;
  box-shadow: var(--shadow-card);
  transition:
    transform var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out);
}

.style-card__poster-pattern {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent 82%);
  pointer-events: none;
  transition: transform var(--dur-base) var(--ease-out);
}

.style-card:hover .style-card__poster {
  transform: translateY(-5px);
  box-shadow: 0 16px 32px rgba(73, 60, 45, 0.18);
}

.style-card:hover .style-card__poster-pattern {
  transform: scale(1.08);
}

.style-card__poster-top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.style-card__index {
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--brand-gold-soft);
}

.style-card__seal {
  width: 34px;
  height: 34px;
  border: 1px solid rgba(238, 204, 162, 0.52);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-serif);
  font-size: 15px;
  color: var(--brand-gold-soft);
}

.style-card__poster-center {
  position: relative;
  z-index: 2;
  padding: 12px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
  border-bottom: 1px solid rgba(255, 255, 255, 0.18);
}

.style-card__poster-en {
  display: block;
  font-family: var(--font-numeric);
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: rgba(255, 255, 255, 0.66);
  margin-bottom: 8px;
}

.style-card__poster-title {
  display: block;
  font-family: var(--font-serif);
  font-size: max(18px, calc(0.22 * var(--u)));
  font-weight: 700;
  line-height: 1.42;
  letter-spacing: 0.04em;
}

.style-card__poster-foot {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.72);
}

.style-card__poster-badge {
  padding: 2px 7px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

/* Signature SDU vertical left rule + 3px primary bar + diamond end-dot */
.style-card__txt {
  position: relative;
  margin-top: calc(0.22 * var(--u));
  padding: 2px 0 14px 16px;
  border-left: 1px solid #d9d2c7;
}

.style-card__txt::after {
  content: '';
  position: absolute;
  left: -3px;
  bottom: 0;
  width: 5px;
  height: 5px;
  background: #c5bdb1;
  transform: rotate(45deg);
  transition: background-color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.style-card__accent-bar {
  position: absolute;
  left: -2px;
  top: 2px;
  width: 3px;
  height: 24px;
  background: var(--poster-accent, var(--brand-primary));
  transition: height var(--dur-base) var(--ease-out);
}

.style-card:hover .style-card__accent-bar {
  height: 56%;
}

.style-card:hover .style-card__txt::after {
  background: var(--brand-primary);
  transform: rotate(45deg) scale(1.25);
}

.style-card__title {
  font-family: var(--font-serif);
  font-size: max(16px, calc(0.195 * var(--u)));
  font-weight: 700;
  line-height: 1.4;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color var(--dur-fast) ease;
}

.style-card:hover .style-card__title {
  color: var(--brand-primary);
}

.style-card__desc {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.style-carousel__footer {
  margin-top: calc(0.24 * var(--u));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.style-carousel__note {
  font-size: 12.5px;
  color: var(--text-muted);
  line-height: 1.5;
}

.style-carousel__controls {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.style-carousel__btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  background: var(--surface-white);
  color: var(--brand-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color var(--dur-fast) ease,
    color var(--dur-fast) ease,
    border-color var(--dur-fast) ease;
}

.style-carousel__btn:hover:not(:disabled) {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: var(--text-inverse);
}

.style-carousel__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

@media (max-width: 1024px) {
  .style-section {
    padding: 48px 0;
  }

  .style-card__poster {
    aspect-ratio: 16 / 11;
  }

  .style-carousel__footer {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
