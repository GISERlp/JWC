<script setup lang="ts">
import { ref } from 'vue';
import PortalHeader from '@/components/layout/PortalHeader.vue';
import MobileNavDrawer from '@/components/navigation/MobileNavDrawer.vue';
import SearchDialog from '@/components/navigation/SearchDialog.vue';
import PortalFooter from '@/components/layout/PortalFooter.vue';
import BackToTopButton from '@/components/layout/BackToTopButton.vue';
import { useScrollState } from '@/composables/useScrollState';

const searchOpen = ref(false);
const { isScrolled, showBackToTop, scrollToTop } = useScrollState();
</script>

<template>
  <div class="portal-shell">
    <a href="#portal-main" class="skip-link">跳至正文内容</a>

    <PortalHeader :is-scrolled="isScrolled" @open-search="searchOpen = true" />
    <MobileNavDrawer :is-scrolled="isScrolled" @open-search="searchOpen = true" />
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
