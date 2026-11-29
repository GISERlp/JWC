<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper/types';
import 'swiper/css';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import bannersData from '@/data/banners.json';
import type { BannerSlide } from '@/types/portal';

const banners = bannersData as BannerSlide[];
const modules = [Autoplay, A11y];

const swiperInstance = shallowRef<SwiperInstance | null>(null);
const activeIndex = ref(0);
const isPaused = ref(false);
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
function respectMotion() {
  if (motion.matches) {
    swiperInstance.value?.autoplay.stop();
    isPaused.value = true;
  }
}

function movePage(event: KeyboardEvent, index: number, step: number) {
  const next = (index + step + banners.length) % banners.length;
  goToSlide(next);
  const list = (event.currentTarget as HTMLElement).parentElement;
  list?.querySelectorAll('button')[next]?.focus();
}

const onSwiper = (swiper: SwiperInstance) => {
  swiperInstance.value = swiper;
  respectMotion();
};

const onSlideChange = (swiper: SwiperInstance) => {
  activeIndex.value = swiper.realIndex;
};

const goToSlide = (index: number) => {
  swiperInstance.value?.slideToLoop(index);
};

const prevSlide = () => {
  swiperInstance.value?.slidePrev();
};

const nextSlide = () => {
  swiperInstance.value?.slideNext();
};

const toggleAutoplay = () => {
  if (!swiperInstance.value?.autoplay) return;
  if (isPaused.value) {
    swiperInstance.value.autoplay.start();
    isPaused.value = false;
  } else {
    swiperInstance.value.autoplay.stop();
    isPaused.value = true;
  }
};

onMounted(() => motion.addEventListener('change', respectMotion));
onUnmounted(() => motion.removeEventListener('change', respectMotion));
</script>

<template>
  <section
    class="hero-banner"
    :class="{ 'is-paused': isPaused }"
    role="region"
    aria-roledescription="carousel"
    aria-label="兰州大学教务处主题横幅轮播"
  >
    <Swiper
      :modules="modules"
      :loop="true"
      :speed="motion.matches ? 0 : 500"
      :autoplay="{ delay: 6000, disableOnInteraction: false }"
      class="hero-banner__swiper"
      @swiper="onSwiper"
      @slide-change="onSlideChange"
    >
      <SwiperSlide v-for="(slide, idx) in banners" :key="slide.id" class="hero-banner__slide" :inert="idx !== activeIndex">
        <div class="hero-banner__media">
          <img
            :src="slide.image"
            :alt="slide.title"
            :style="{ objectPosition: slide.objectPosition }"
            class="hero-banner__img"
          />
          <div class="hero-banner__gradient" aria-hidden="true" />
        </div>

        <div class="hero-banner__caption-wrap pagecontainer">
          <div class="hero-banner__caption">
            <span class="hero-banner__badge">兰州大学 · 本科教育教学</span>
            <h1 class="hero-banner__title">{{ slide.title }}</h1>
            <p class="hero-banner__subtitle">{{ slide.subtitle }}</p>
            <PortalLink
              class="hero-banner__cta"
              :target-type="slide.targetType"
              :local-route="slide.localRoute"
              :source-url="slide.sourceUrl"
            >
              <span>了解详情</span>
              <ChevronRight :size="16" />
            </PortalLink>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>

    <!-- SDU-inspired edge arrows sliding in on hover -->
    <button
      type="button"
      class="hero-banner__arrow hero-banner__arrow--prev"
      aria-label="上一张横幅"
      @click="prevSlide"
    >
      <ChevronLeft :size="26" :stroke-width="1.6" />
    </button>
    <button
      type="button"
      class="hero-banner__arrow hero-banner__arrow--next"
      aria-label="下一张横幅"
      @click="nextSlide"
    >
      <ChevronRight :size="26" :stroke-width="1.6" />
    </button>

    <!-- Custom emblem pagination bullets positioned cleanly above the overlapping Service Bar -->
    <div class="hero-banner__controls">
      <div class="hero-banner__dots" role="tablist" aria-label="轮播页码">
        <button
          v-for="(slide, idx) in banners"
          :key="slide.id"
          type="button"
          class="hero-banner__dot"
          :class="{ 'is-active': activeIndex === idx }"
          role="tab"
          :aria-selected="activeIndex === idx"
          :aria-label="`切换到第 ${idx + 1} 张：${slide.title}`"
          :tabindex="activeIndex === idx ? 0 : -1"
          @keydown.left.prevent="movePage($event, idx, -1)"
          @keydown.right.prevent="movePage($event, idx, 1)"
          @click="goToSlide(idx)"
        >
          <svg
            v-if="activeIndex === idx"
            viewBox="0 0 28 28"
            width="24"
            height="24"
            aria-hidden="true"
          >
            <path
              d="M14 3 C17.5 8 21 11.5 21 16 A7 7 0 0 1 7 16 C7 11.5 10.5 8 14 3 Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
            />
            <path d="M14 7 V22 M14 14 L18.5 11.5 M14 16 L9.5 13.5" stroke="currentColor" stroke-width="1.2" />
          </svg>
          <span v-else class="hero-banner__dot-ring" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        class="hero-banner__pause"
        :aria-label="isPaused ? '恢复自动轮播' : '暂停自动轮播'"
        :title="isPaused ? '恢复轮播' : '暂停轮播'"
        @click="toggleAutoplay"
      >
        <Play v-if="isPaused" :size="13" />
        <Pause v-else :size="13" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.hero-banner {
  position: relative;
  width: 100%;
  height: 100vh;
  height: 100svh;
  overflow: hidden;
  background: var(--brand-primary-deep);
}

.hero-banner__swiper,
.hero-banner__slide,
.hero-banner__media {
  width: 100%;
  height: 100%;
}

.hero-banner__slide {
  position: relative;
  overflow: hidden;
}

.hero-banner__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1);
  transition: transform 1s linear 1.2s;
}

/* SDU verified Ken Burns 6s linear zoom on active slide (in.css:57-61) */
.hero-banner :deep(.swiper-slide-active) .hero-banner__img,
.hero-banner :deep(.swiper-slide-duplicate-active) .hero-banner__img {
  animation: banner-zoom 6s linear both;
}
@keyframes banner-zoom {
  to { transform: scale(1.05); }
}
.hero-banner.is-paused .hero-banner__img {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .hero-banner :deep(.swiper-slide-active) .hero-banner__img {
    animation: none;
  }
}

.hero-banner__gradient {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to bottom, rgba(4, 22, 46, 0.56) 0%, rgba(4, 22, 46, 0.08) 32%, rgba(4, 22, 46, 0.14) 60%, rgba(4, 22, 46, 0.72) 100%),
    linear-gradient(90deg, rgba(3, 20, 40, 0.78), rgba(3, 20, 40, 0.33) 50%, transparent 78%);
  pointer-events: none;
}

.hero-banner__caption-wrap {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  padding-bottom: calc(2.45 * var(--u));
  pointer-events: none;
}

.hero-banner__caption {
  max-width: min(680px, 75%);
  color: var(--text-inverse);
  pointer-events: auto;
}

.hero-banner__badge {
  display: inline-block;
  padding: 4px 14px;
  margin-bottom: 14px;
  font-size: 13px;
  letter-spacing: 0.12em;
  color: var(--brand-gold-soft);
  background: rgba(0, 34, 72, 0.62);
  border-left: 3px solid var(--brand-gold);
}

.hero-banner__title {
  font-family: var(--font-serif);
  font-size: clamp(28px, calc(0.46 * var(--u)), 48px);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: 0.04em;
  text-shadow: 0 3px 16px rgba(0, 12, 30, 0.52);
}

.hero-banner__subtitle {
  margin-top: 12px;
  font-size: clamp(14px, calc(0.18 * var(--u)), 18px);
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 2px 8px rgba(0, 12, 30, 0.45);
}

.hero-banner__cta {
  margin-top: 22px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 22px;
  font-size: 14px;
  color: var(--text-inverse);
  border: 1px solid rgba(255, 255, 255, 0.62);
  background: rgba(0, 53, 107, 0.48);
  transition: background-color var(--dur-fast) ease, border-color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.hero-banner__cta:hover {
  background: var(--brand-primary);
  border-color: var(--brand-gold-soft);
  transform: translateX(4px);
}

.hero-banner__arrow {
  position: absolute;
  top: 48%;
  transform: translateY(-50%);
  z-index: 8;
  width: calc(0.56 * var(--u));
  height: calc(0.56 * var(--u));
  min-width: 44px;
  min-height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.55);
  background: rgba(0, 26, 56, 0.28);
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition:
    left var(--dur-base) var(--ease-out),
    right var(--dur-base) var(--ease-out),
    opacity var(--dur-base) ease,
    background-color var(--dur-fast) ease;
}

.hero-banner__arrow--prev {
  left: -5%;
}

.hero-banner__arrow--next {
  right: -5%;
}

.hero-banner:hover .hero-banner__arrow--prev,
.hero-banner:focus-within .hero-banner__arrow--prev {
  left: max(14px, 2vw);
  opacity: 1;
}

.hero-banner:hover .hero-banner__arrow--next,
.hero-banner:focus-within .hero-banner__arrow--next {
  right: max(14px, 2vw);
  opacity: 1;
}

.hero-banner__arrow:hover {
  background: rgba(0, 53, 107, 0.86);
  border-color: var(--brand-gold-soft);
}

.hero-banner__controls {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(2.38 * var(--u));
  z-index: 9;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.hero-banner__dots {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.hero-banner__dot {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--brand-gold-soft);
  transition: transform var(--dur-fast) ease;
}

.hero-banner__dot-ring {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.25);
  transition: background-color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.hero-banner__dot:hover .hero-banner__dot-ring {
  background: var(--text-inverse);
  transform: scale(1.15);
}

.hero-banner__pause {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: rgba(0, 22, 48, 0.45);
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--dur-fast) ease;
}

.hero-banner__pause:hover {
  background: var(--brand-primary);
}

@media (max-width: 1024px) {
  .hero-banner {
    height: 480px;
    min-height: 0;
    margin-top: var(--header-height);
  }

  .hero-banner__caption-wrap {
    padding-bottom: 48px;
    padding-inline: 58px;
  }

  .hero-banner__controls {
    bottom: 18px;
  }

  .hero-banner__arrow {
    opacity: 0.85;
  }

  .hero-banner__arrow--prev {
    left: 14px;
  }

  .hero-banner__arrow--next {
    right: 14px;
  }
}

@media (max-width: 640px) {
  .hero-banner {
    height: clamp(240px, 64vw, 320px);
    min-height: 0;
  }

  .hero-banner__caption {
    max-width: 100%;
  }

  .hero-banner__dot, .hero-banner__pause {
    width: 44px;
    height: 44px;
  }

  .hero-banner__controls {
    bottom: 4px;
  }

  .hero-banner__caption-wrap {
    padding: 8px 0 54px;
  }

  .hero-banner__badge {
    padding: 2px 8px;
    margin-bottom: 6px;
    font-size: 12px;
  }

  .hero-banner__title {
    font-size: clamp(19px, 5.4vw, 22px);
    line-height: 1.22;
  }

  .hero-banner__subtitle {
    margin-top: 5px;
    line-height: 1.4;
    font-size: 13px;
  }

  .hero-banner__cta {
    margin-top: 8px;
    min-height: 44px;
    padding: 6px 14px;
    font-size: 13px;
  }

  .hero-banner__arrow {
    display: none;
  }
}
</style>
