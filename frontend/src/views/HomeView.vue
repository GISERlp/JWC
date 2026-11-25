<script setup lang="ts">
import HeroBanner from '@/components/home/HeroBanner.vue';
import ServiceAccordionBar from '@/components/home/ServiceAccordionBar.vue';
import NoticeGridSection from '@/components/home/NoticeGridSection.vue';
import TeachingNewsSection from '@/components/home/TeachingNewsSection.vue';
import SpecialColumnsCarousel from '@/components/home/SpecialColumnsCarousel.vue';
import CharacteristicMatrixSection from '@/components/home/CharacteristicMatrixSection.vue';
import TeachingStyleCarousel from '@/components/home/TeachingStyleCarousel.vue';
import CampusImpressionsSection from '@/components/home/CampusImpressionsSection.vue';
import QuickSystemsSection from '@/components/home/QuickSystemsSection.vue';
</script>

<template>
  <div class="home-page">
    <HeroBanner />

    <div class="home-news-band">
      <ServiceAccordionBar />
      <NoticeGridSection />
      <TeachingNewsSection />
    </div>

    <SpecialColumnsCarousel />
    <CharacteristicMatrixSection />
    <TeachingStyleCarousel />
    <CampusImpressionsSection />
    <QuickSystemsSection />
  </div>
</template>

<style scoped>
.home-page {
  overflow-x: clip;
}

.home-news-band {
  position: relative;
  background: url('/assets/decorative/qilian-mist-bg.svg') no-repeat top center / cover;
  padding-bottom: calc(0.85 * var(--u));
}
</style>
