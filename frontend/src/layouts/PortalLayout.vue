<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import PortalHeader from '@/components/layout/PortalHeader.vue';
import MobileNavDrawer from '@/components/navigation/MobileNavDrawer.vue';
import SearchDialog from '@/components/navigation/SearchDialog.vue';
import PortalFooter from '@/components/layout/PortalFooter.vue';
import BackToTopButton from '@/components/layout/BackToTopButton.vue';
import { useScrollState } from '@/composables/useScrollState';

const searchOpen = ref(false);
const route = useRoute();
const { scrollY, isScrolled, showBackToTop, scrollToTop } = useScrollState();
const headerScrolled = computed(() => route.name === 'home' ? scrollY.value > 0 : isScrolled.value);
</script>

<template>
  <div class="portal-shell">
    <a href="#portal-main" class="skip-link">跳至正文内容</a>

    <PortalHeader :is-scrolled="headerScrolled" @open-search="searchOpen = true" />
    <MobileNavDrawer :is-scrolled="headerScrolled" @open-search="searchOpen = true" />
    <SearchDialog :open="searchOpen" @close="searchOpen = false" />

    <main id="portal-main" class="portal-main">
      <slot />
    </main>

    <PortalFooter />
    <BackToTopButton :visible="showBackToTop" @back-to-top="scrollToTop(500)" />
  </div>
</template>

<style scoped>
.portal-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.portal-main {
  flex: 1 0 auto;
}
</style>
