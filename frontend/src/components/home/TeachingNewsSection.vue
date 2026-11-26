<script setup lang="ts">
import { ref } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Autoplay, Pagination, A11y } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper/types';
import 'swiper/css';
import { ArrowUpRight } from 'lucide-vue-next';
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import newsData from '@/data/news.json';
import type { ArticleRecord, NewsPhotoSlide } from '@/types/portal';

const typedNews = newsData as { items: ArticleRecord[]; photoSlides: NewsPhotoSlide[] };
const photoSlides = typedNews.photoSlides;
const timelineItems = typedNews.items.slice(0, 5);
const modules = [Autoplay, Pagination, A11y];

const newsSwiper = ref<SwiperInstance | null>(null);
const activeSlideIndex = ref(0);

const onSwiper = (swiper: SwiperInstance) => {
  newsSwiper.value = swiper;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    swiper.autoplay?.stop();
  }
};

const onSlideChange = (swiper: SwiperInstance) => {
  activeSlideIndex.value = swiper.realIndex;
};

const goTo = (idx: number) => {
  newsSwiper.value?.slideToLoop(idx);
};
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
      <!-- Left photo carousel mirroring SDU .news_l (index.js:67-82, 4500ms) -->
      <div v-reveal="'fade-right'" class="news-split__left">
        <Swiper
          :modules="modules"
          :loop="true"
          :speed="500"
          :autoplay="{ delay: 4500, disableOnInteraction: false }"
          class="news-carousel"
          @swiper="onSwiper"
          @slide-change="onSlideChange"
        >
          <SwiperSlide v-for="slide in photoSlides" :key="slide.id" class="news-carousel__slide">
            <PortalLink
              class="news-carousel__link"
              :target-type="slide.targetType"
              :local-route="slide.localRoute"
              :source-url="slide.sourceUrl"
              :title="slide.title"
            >
              <div class="news-carousel__pic">
                <img :src="slide.image" :alt="slide.title" loading="lazy" />
              </div>
              <div class="news-carousel__overlay">
                <div class="news-carousel__caption">
                  <h3>{{ slide.title }}</h3>
                  <span class="news-carousel__meta">实景图文 · 2026</span>
                </div>
              </div>
            </PortalLink>
          </SwiperSlide>
        </Swiper>

        <div class="news-carousel__dots" role="tablist" aria-label="新闻图片切换">
          <button
            v-for="(slide, idx) in photoSlides"
            :key="slide.id"
            type="button"
            class="news-carousel__dot"
            :class="{ 'is-active': activeSlideIndex === idx }"
            :aria-label="`第 ${idx + 1} 张新闻图：${slide.title}`"
            @click="goTo(idx)"
          />
        </div>
      </div>

      <!-- Right 5-item vertical timeline mirroring SDU .news_r (in.css:738-806) -->
      <div v-reveal="'fade-left'" class="news-split__right">
        <ul class="news-timeline">
          <li v-for="item in timelineItems" :key="item.id" class="news-timeline__item">
            <PortalLink
              class="news-timeline__link"
              :target-type="item.targetType"
              :local-route="item.localRoute"
              :source-url="item.sourceUrl"
              :title="item.title"
            >
              <div class="news-timeline__meta">
                <span class="news-timeline__tag">{{ item.subCategoryTag }}</span>
                <span class="news-timeline__date">发布日期未核实</span>
              </div>
              <div class="news-timeline__title-row">
                <h3 class="news-timeline__title">{{ item.displayTitle }}</h3>
                <ArrowUpRight class="news-timeline__arrow" :size="15" aria-hidden="true" />
              </div>
            </PortalLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.news-section {
  margin-top: calc(0.68 * var(--u));
}

.news-split {
  margin-top: calc(0.42 * var(--u));
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: calc(0.62 * var(--u));
}

.news-split__left {
  position: relative;
  flex: 0 0 49%;
  min-width: 0;
}

.news-carousel {
  width: 100%;
  height: calc(4.65 * var(--u));
  min-height: 320px;
  overflow: hidden;
  box-shadow: var(--shadow-card);
}

.news-carousel__slide,
.news-carousel__link,
.news-carousel__pic {
  display: block;
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.news-carousel__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--dur-base) var(--ease-out);
}

.news-carousel__link:hover .news-carousel__pic img {
  transform: scale(1.08);
}

.news-carousel__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(rgba(4, 15, 32, 0) 52%, rgba(4, 15, 32, 0.84) 100%);
  display: flex;
  align-items: flex-end;
  padding: calc(0.24 * var(--u)) calc(0.32 * var(--u));
}

.news-carousel__caption {
  width: 78%;
  color: var(--text-inverse);
}

.news-carousel__caption h3 {
  font-size: max(16px, calc(0.205 * var(--u)));
  font-weight: 600;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.news-carousel__meta {
  display: inline-block;
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--brand-gold-soft);
}

.news-carousel__dots {
  position: absolute;
  right: 20px;
  bottom: 24px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.news-carousel__dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.45);
  transition: background-color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.news-carousel__dot.is-active {
  background: var(--text-inverse);
  transform: scale(1.22);
}

.news-split__right {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.news-timeline {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
}

.news-timeline__item {
  position: relative;
  padding-left: calc(0.34 * var(--u));
  padding-bottom: calc(0.18 * var(--u));
  min-height: calc(0.92 * var(--u));
}

/* Vertical track & circular node mirroring SDU in.css:754-775 */
.news-timeline__item::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 15px;
  bottom: 0;
  width: 1px;
  background: var(--border-subtle);
}

.news-timeline__item:last-child::before {
  height: 36%;
  bottom: auto;
}

.news-timeline__item::after {
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 2px solid var(--brand-primary);
  background: var(--surface-white);
  transition: transform var(--dur-fast) ease, background-color var(--dur-fast) ease, border-radius var(--dur-fast) ease;
}

.news-timeline__item:hover::after {
  background: var(--brand-primary);
  border-radius: 2px;
  transform: rotate(45deg) scale(1.15);
}

.news-timeline__link {
  display: block;
}

.news-timeline__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  line-height: 1.4;
}

.news-timeline__tag {
  color: var(--brand-primary);
  font-weight: 600;
}

.news-timeline__date {
  color: var(--text-muted);
  font-size: 12px;
}

.news-timeline__title-row {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.news-timeline__title {
  font-size: max(16px, calc(0.205 * var(--u)));
  font-weight: 500;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.news-timeline__arrow {
  flex: 0 0 auto;
  color: var(--brand-primary);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.news-timeline__link:hover .news-timeline__title {
  color: var(--brand-primary);
  transform: translateX(3px);
}

.news-timeline__link:hover .news-timeline__arrow {
  opacity: 1;
  transform: translateX(0);
}

@media (max-width: 1024px) {
  .news-section {
    margin-top: 48px;
  }

  .news-split {
    flex-direction: column;
    gap: 28px;
  }

  .news-split__left {
    flex: none;
    width: 100%;
  }

  .news-carousel {
    height: 300px;
    min-height: 240px;
  }

  .news-timeline__item {
    min-height: 76px;
    padding-left: 26px;
  }
}

@media (max-width: 640px) {
  .news-carousel {
    height: 230px;
    min-height: 210px;
  }

  .news-carousel__caption {
    width: 100%;
    padding-bottom: 14px;
  }

  .news-carousel__dots {
    bottom: 10px;
    right: 14px;
  }
}
</style>
