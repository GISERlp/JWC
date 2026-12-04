<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper/types';
import 'swiper/css';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import KushuiRose from '@/components/common/KushuiRose.vue';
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
          <h1 class="hero-banner__title">
            <PortalLink
              class="hero-banner__cta kushui-rose-link"
              :target-type="slide.targetType"
              :local-route="slide.localRoute"
              :source-url="slide.sourceUrl"
              :aria-label="slide.title + '，了解详情'"
            >
              <KushuiRose class="hero-banner__rose" />
              <span class="hero-banner__lettering">
                <span v-for="(part, n) in slide.title.split(' · ')" :key="n" :class="{ 'hero-banner__motto': n > 0 }"><span v-if="n" class="hero-banner__separator"> · </span>{{ part }}</span>
              </span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m6 3 5 5-5 5" stroke="#173e68" stroke-width="4" />
                <path d="m6 3 5 5-5 5" stroke="currentColor" stroke-width="1.8" />
              </svg>
            </PortalLink>
          </h1>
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
  background: linear-gradient(0deg, rgba(7, 28, 38, .32), transparent 34%);
  pointer-events: none;
}

.hero-banner__caption-wrap {
  position: absolute;
  /* Clear the entire moving tower, including during a service switch. */
  inset: auto 0 calc(var(--service-height) + 1.06 * var(--u) + 12px);
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  pointer-events: none;
}

.hero-banner__title {
  max-width: 100%;
  font: 500 clamp(17px, 1.35vw, 25px)/1.35 var(--font-serif);
  letter-spacing: .06em;
}

.hero-banner__cta {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: .75em;
  min-height: 44px;
  padding: 9px 15px 9px 60px;
  color: #f8fcff;
  pointer-events: auto;
}

.hero-banner__cta .hero-banner__rose { background: none; }
.hero-banner__lettering {
  -webkit-text-stroke: 1.8px #173e68;
  paint-order: stroke fill;
}
.hero-banner__cta:focus-visible {
  outline: 2px solid #173e78;
  outline-offset: 2px;
  box-shadow: 0 0 0 2px white;
}
.hero-banner__cta > svg { flex: none; }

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
  right: max(3%, calc((100% - var(--container-home)) / 2));
  bottom: calc(var(--service-height) + 16px);
  z-index: 9;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 2px 10px;
  color: white;
  border: 1px solid rgba(255,255,255,.44);
  background: rgba(7,35,49,.75);
  border-radius: 28px;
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
    height: clamp(220px, 54vw, 480px);
  }

  .hero-banner__caption-wrap {
    bottom: 66px;
    padding: 0;
  }

  .hero-banner__title {
    max-width: min(100%, 32rem);
    font-size: clamp(16px, 2.8vw, 20px);
  }

  .hero-banner__controls {
    right: 4%;
    bottom: 10px;
    gap: 0;
    padding: 0;
  }

  .hero-banner__dots { gap: 0; }
  .hero-banner__dot, .hero-banner__pause { width: 44px; height: 44px; }
  .hero-banner__arrow { opacity: .85; }
  .hero-banner__arrow--prev { left: 14px; }
  .hero-banner__arrow--next { right: 14px; }
}

@media (max-width: 640px) {
  .hero-banner {
    --caption-track: 58px;
    height: calc(clamp(220px, 54vw, 480px) + var(--caption-track));
    background: transparent;
  }
  .hero-banner__media {
    position: relative;
    height: calc(100% - var(--caption-track));
  }
  .hero-banner__caption-wrap {
    bottom: 0;
    height: var(--caption-track);
    align-items: center;
  }
  .hero-banner__controls { bottom: calc(var(--caption-track) + 8px); }
  .hero-banner__title { font-size: 15px; letter-spacing: .01em; }
  .hero-banner__cta { padding: 6px 9px 6px 44px; gap: 4px; }
  .hero-banner__lettering { color: #173e68; -webkit-text-stroke: .45px #477ba0; }
  .hero-banner__motto { display: block; font-size: 13px; }
  .hero-banner__arrow, .hero-banner__separator { display: none; }
}
</style>
