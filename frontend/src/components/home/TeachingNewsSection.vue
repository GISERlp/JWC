<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { EffectFade } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper/types';
import 'swiper/css';
import 'swiper/css/effect-fade';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-vue-next';
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import { newsItems, newsPhotoSlides, verifiedNewsDate } from '@/data/teaching-news';

const modules = [EffectFade];
const timelineItems = newsItems.slice(0, 5);
const carousel = ref<HTMLElement | null>(null);
const swiper = shallowRef<SwiperInstance | null>(null);
const activeSlideIndex = ref(0);
const isPaused = ref(false);
const isHovered = ref(false);
const hasFocus = ref(false);
const isVisible = ref(false);
const reduceMotion = ref(false);
let observer: IntersectionObserver | undefined;
let motionPreference: MediaQueryList | undefined;

const isRotating = computed(() =>
  Boolean(swiper.value) && isVisible.value && !isPaused.value &&
  !isHovered.value && !hasFocus.value && !reduceMotion.value
);

watch([isRotating, activeSlideIndex], ([rotating], _previous, onCleanup) => {
  if (!rotating) return;
  const timer = window.setTimeout(() => swiper.value?.slideNext(), 4500);
  onCleanup(() => window.clearTimeout(timer));
});

function syncMotionPreference() {
  reduceMotion.value = motionPreference?.matches ?? false;
}

function handleFocusOut(event: FocusEvent) {
  hasFocus.value = event.relatedTarget instanceof Node &&
    Boolean(carousel.value?.contains(event.relatedTarget));
}

onMounted(() => {
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  syncMotionPreference();
  motionPreference.addEventListener('change', syncMotionPreference);

  if (carousel.value && typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(([entry]) => {
      isVisible.value = Boolean(entry?.isIntersecting);
    }, { threshold: 0.25 });
    observer.observe(carousel.value);
  } else {
    isVisible.value = true;
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
  motionPreference?.removeEventListener('change', syncMotionPreference);
});
</script>

<template>
  <section class="news-section pagecontainer" aria-label="教学新闻动态">
    <div v-reveal="'fade-up'">
      <SectionTitle
        accent-text="教学"
        rest-text="新闻动态"
        english-title="Teaching News"
        more-route="/category/jiaoxuexinwendongtai"
      />
    </div>

    <span class="dh-motif dh-motif--pipa-right" aria-hidden="true" />

    <div class="news-split">
      <div
        ref="carousel"
        v-reveal="'fade-right'"
        class="news-split__left"
        role="region"
        aria-roledescription="轮播"
        aria-label="教学新闻图片"
        @pointerenter="isHovered = $event.pointerType !== 'touch'"
        @pointerleave="isHovered = false"
        @focusin="hasFocus = true"
        @focusout="handleFocusOut"
      >
        <Swiper
          :modules="modules"
          :rewind="true"
          :speed="reduceMotion ? 0 : 500"
          effect="fade"
          :fade-effect="{ crossFade: true }"
          class="news-carousel"
          @swiper="swiper = $event"
          @slide-change="activeSlideIndex = $event.realIndex"
        >
          <SwiperSlide
            v-for="(slide, index) in newsPhotoSlides"
            :key="slide.id"
            class="news-carousel__slide"
            :aria-hidden="activeSlideIndex !== index"
          >
            <PortalLink
              class="news-carousel__link"
              :target-type="slide.targetType"
              :local-route="slide.localRoute"
              :source-url="slide.sourceUrl"
              :tabindex="activeSlideIndex === index ? undefined : -1"
            >
              <div class="news-carousel__pic">
                <img :src="slide.image" alt="" loading="lazy" />
              </div>
              <div class="news-carousel__caption">
                <h3>{{ slide.title }}</h3>
                <ArrowUpRight :size="20" aria-hidden="true" />
              </div>
            </PortalLink>
          </SwiperSlide>
        </Swiper>

        <div class="news-carousel__controls" role="group" aria-label="新闻图片切换">
          <button type="button" class="news-carousel__control" aria-label="上一张新闻图" @click="swiper?.slidePrev()">
            <ChevronLeft :size="19" aria-hidden="true" />
          </button>
          <div class="news-carousel__dots">
            <button
              v-for="(slide, index) in newsPhotoSlides"
              :key="slide.id"
              type="button"
              class="news-carousel__dot"
              :aria-current="activeSlideIndex === index ? 'true' : undefined"
              :aria-label="`第 ${index + 1} 张新闻图：${slide.title}`"
              @click="swiper?.slideTo(index)"
            />
          </div>
          <button type="button" class="news-carousel__control" aria-label="下一张新闻图" @click="swiper?.slideNext()">
            <ChevronRight :size="19" aria-hidden="true" />
          </button>
          <button
            v-if="!reduceMotion"
            type="button"
            class="news-carousel__control news-carousel__pause"
            :aria-label="isPaused ? '恢复新闻图片自动轮播' : '暂停新闻图片自动轮播'"
            @click="isPaused = !isPaused"
          >
            <Play v-if="isPaused" :size="15" aria-hidden="true" />
            <Pause v-else :size="15" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div v-reveal="'fade-left'" class="news-split__right">
        <ul class="news-timeline">
          <li v-for="item in timelineItems" :key="item.id" class="news-timeline__item">
            <PortalLink
              class="news-timeline__link"
              :target-type="item.targetType"
              :local-route="item.localRoute"
              :source-url="item.sourceUrl"
            >
              <div class="news-timeline__content">
                <div class="news-timeline__meta">
                  <span class="news-timeline__tag">{{ item.subCategoryTag }}</span>
                  <time v-if="verifiedNewsDate(item)" :datetime="item.publishedAt ?? undefined">
                    {{ item.publishedAt }}
                  </time>
                </div>
                <h3 class="news-timeline__title">{{ item.displayTitle }}</h3>
              </div>
              <ChevronRight class="news-timeline__arrow" :size="18" aria-hidden="true" />
            </PortalLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.news-section { margin-top: clamp(48px, 5vw, 88px); }

.news-section :deep(.portal-section-title__heading) {
  color: var(--brand-primary-deep);
}

.news-split {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: clamp(30px, 4vw, 66px);
  margin-top: clamp(24px, 2.5vw, 42px);
  align-items: stretch;
}

.news-split__left {
  min-width: 0;
  background: var(--brand-primary-deep);
}

.news-carousel__link { display: block; }

.news-carousel__pic {
  aspect-ratio: 1.9;
  overflow: hidden;
  background: var(--surface-paper);
}

.news-carousel__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 650ms var(--ease-out);
}

.news-carousel__link:is(:hover, :focus-visible) img { transform: scale(1.055); }

.news-carousel__link:focus-visible,
.news-carousel__controls button:focus-visible {
  outline: 2px solid var(--brand-gold-soft);
  outline-offset: -3px;
}

.news-carousel__caption {
  min-height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px clamp(16px, 2vw, 30px) 6px;
  color: var(--text-inverse);
}

.news-carousel__caption h3 {
  font-size: clamp(16px, 1.45vw, 24px);
  font-weight: 650;
  line-height: 1.48;
  overflow-wrap: anywhere;
}

.news-carousel__caption svg { flex-shrink: 0; color: var(--brand-gold-soft); }

.news-carousel__controls {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 0 clamp(8px, 1.4vw, 22px) 10px;
  color: var(--text-inverse);
}

.news-carousel__control,
.news-carousel__dot {
  display: grid;
  place-items: center;
  width: 32px;
  height: 34px;
}

.news-carousel__control { border-radius: 3px; }
.news-carousel__dot { width: clamp(25px, 7.5vw, 32px); }
.news-carousel__control:is(:hover, :focus-visible) { background: rgb(255 255 255 / 12%); }
.news-carousel__pause { margin-left: 5px; }
.news-carousel__dots { display: flex; }

.news-carousel__dot::after {
  content: '';
  width: 7px;
  height: 7px;
  border-radius: 4px;
  background: rgb(255 255 255 / 55%);
  transition: width var(--dur-fast) var(--ease-out), background-color var(--dur-fast) ease;
}

.news-carousel__dot:hover::after { background: var(--text-inverse); }
.news-carousel__dot[aria-current]::after { width: 18px; background: var(--brand-gold-soft); }

.news-timeline {
  height: 100%;
  display: grid;
  grid-template-rows: repeat(5, 1fr);
  border-top: 1px solid var(--border-line);
}

.news-timeline__item {
  position: relative;
  padding-left: 22px;
}

.news-timeline__item::before {
  position: absolute;
  inset: 23px auto -23px 4px;
  width: 1px;
  background: var(--border-accent-soft);
  content: '';
  pointer-events: none;
}

.news-timeline__item:last-child::before { display: none; }

.news-timeline__item::after {
  position: absolute;
  top: 19px;
  left: 0;
  width: 9px;
  height: 9px;
  border: 1.5px solid var(--brand-primary);
  border-radius: 50%;
  background: var(--surface-white);
  content: '';
  pointer-events: none;
  transition: transform var(--dur-fast) var(--ease-out), border-radius var(--dur-fast) ease,
    background-color var(--dur-fast) ease;
}

.news-timeline__item:is(:hover, :focus-within)::after {
  transform: rotate(45deg) scale(1.2);
  border-radius: 1.5px;
  background: var(--brand-primary);
}

.news-timeline__link {
  display: flex;
  min-height: 100%;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 13px 8px 12px 0;
  border-bottom: 1px solid var(--border-line);
}

.news-timeline__content { min-width: 0; }
.news-timeline__meta {
  min-height: 19px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px 12px;
  color: var(--text-secondary);
  font-size: 12px;
}

.news-timeline__tag { color: var(--brand-primary); font-weight: 650; }

.news-timeline__title {
  margin-top: 4px;
  font-size: clamp(15px, 1.2vw, 21px);
  font-weight: 600;
  line-height: 1.52;
  overflow-wrap: anywhere;
}

.news-timeline__arrow {
  flex-shrink: 0;
  color: var(--brand-primary);
  transition: transform var(--dur-fast) var(--ease-out);
}

.news-timeline__link:is(:hover, :focus-visible) .news-timeline__title { color: var(--brand-primary); }
.news-timeline__link:is(:hover, :focus-visible) .news-timeline__arrow { transform: translateX(4px); }
.news-timeline__link:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: 2px; }

@media (max-width: 840px) {
  .news-split { grid-template-columns: minmax(0, 1fr); gap: 26px; }
  .news-timeline { grid-template-rows: none; }
}

@media (prefers-reduced-motion: reduce) {
  .news-carousel__pic img, .news-carousel__dot::after, .news-timeline__item::after,
  .news-timeline__arrow { transition: none; }
  .news-carousel__link:is(:hover, :focus-visible) img,
  .news-timeline__link:is(:hover, :focus-visible) .news-timeline__arrow { transform: none; }
}
</style>
