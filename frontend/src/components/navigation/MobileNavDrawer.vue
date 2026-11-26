<script setup lang="ts">
import { ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { Menu, X, Search, ChevronRight } from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import siteData from '@/data/site.json';
import navigationData from '@/data/navigation.json';
import type { NavItem, SiteConfig } from '@/types/portal';

defineProps<{
  isScrolled: boolean;
}>();

const emit = defineEmits<{
  (e: 'open-search'): void;
}>();

const route = useRoute();
const site = siteData as SiteConfig;
const navItems = navigationData as NavItem[];
const drawerOpen = ref(false);
const expandedId = ref<string | null>(null);

watch(
  () => route.fullPath,
  () => {
    drawerOpen.value = false;
  }
);

const toggleExpand = (id: string) => {
  expandedId.value = expandedId.value === id ? null : id;
};
</script>

<template>
  <div
    class="mobile-header"
    :class="{ 'is-scrolled': isScrolled || route.name === 'not-found' || route.name === 'assistant' }"
  >
    <div class="mobile-header__bar">
      <RouterLink to="/" class="mobile-header__logo" :title="site.fullTitle">
        <img :src="site.logoPath" :alt="site.fullTitle" />
      </RouterLink>

      <div class="mobile-header__actions">
        <button
          type="button"
          class="mobile-header__icon-btn"
          aria-label="打开站内检索"
          @click="emit('open-search')"
        >
          <Search :size="20" :stroke-width="2" />
        </button>
        <button
          type="button"
          class="mobile-header__icon-btn"
          :aria-expanded="drawerOpen"
          aria-label="展开移动菜单"
          @click="drawerOpen = true"
        >
          <Menu :size="22" :stroke-width="2.1" />
        </button>
      </div>
    </div>

    <div
      class="mobile-drawer"
      :class="{ 'is-open': drawerOpen }"
      role="dialog"
      aria-modal="true"
      aria-label="移动端主导航"
      :aria-hidden="!drawerOpen"
    >
      <div class="mobile-drawer__head">
        <span class="portal-prototype-pill">兰大教务门户原型 V1</span>
        <button
          type="button"
          class="mobile-drawer__close"
          aria-label="关闭移动菜单"
          @click="drawerOpen = false"
        >
          <X :size="26" :stroke-width="2" />
        </button>
      </div>

      <div class="mobile-drawer__utility">
        <PortalLink
          v-for="uLink in site.utilityLinks"
          :key="uLink.id"
          class="mobile-drawer__utility-link"
          :target-type="uLink.targetType"
          :local-route="uLink.localRoute"
          :source-url="uLink.href"
          @click="drawerOpen = false"
        >
          {{ uLink.label }}
        </PortalLink>
      </div>

      <ul class="mobile-drawer__nav">
        <li
          v-for="item in navItems"
          :key="item.id"
          class="mobile-drawer__item"
        >
          <div class="mobile-drawer__row">
            <PortalLink
              class="mobile-drawer__link"
              :target-type="item.targetType"
              :local-route="item.localRoute"
              :source-url="item.sourceUrl"
              @click="drawerOpen = false"
            >
              {{ item.name }}
            </PortalLink>
            <button
              v-if="item.children.length > 0"
              type="button"
              class="mobile-drawer__expand"
              :class="{ 'is-rotated': expandedId === item.id }"
              :aria-expanded="expandedId === item.id"
              :aria-label="`展开${item.name}子栏目`"
              @click="toggleExpand(item.id)"
            >
              <ChevronRight :size="18" />
            </button>
          </div>

          <div
            v-if="item.children.length > 0 && expandedId === item.id"
            class="mobile-drawer__sublist"
          >
            <PortalLink
              v-for="child in item.children"
              :key="child.id"
              class="mobile-drawer__sublink"
              :target-type="child.targetType"
              :local-route="child.localRoute"
              :source-url="child.sourceUrl"
              @click="drawerOpen = false"
            >
              {{ child.name }}
            </PortalLink>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.mobile-header {
  display: none;
}

@media (max-width: 1024px) {
  .mobile-header {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: var(--z-header);
  }

  .mobile-header__bar {
    height: var(--header-height);
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: linear-gradient(to bottom, rgba(73, 60, 45, 0.6), rgba(73, 60, 45, 0.3));
    backdrop-filter: none;
    transition:
      background var(--dur-base) var(--ease-out),
      backdrop-filter var(--dur-base) var(--ease-out);
  }

  /* 下滑：透明毛玻璃 */
  .mobile-header.is-scrolled .mobile-header__bar {
    background: linear-gradient(to bottom, rgba(73, 60, 45, 0.72), rgba(73, 60, 45, 0.58));
    backdrop-filter: blur(14px) saturate(1.12);
    -webkit-backdrop-filter: blur(14px) saturate(1.12);
    box-shadow: none;
  }

  .mobile-header__logo {
    display: flex;
    align-items: center;
    max-width: 68%;
  }

  .mobile-header__logo img {
    height: 40px;
    width: auto;
    object-fit: contain;
  }

  .mobile-header__actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .mobile-header__icon-btn {
    width: 38px;
    height: 38px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-inverse);
    background: rgba(255, 255, 255, 0.14);
  }

  .mobile-drawer {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    background: rgba(7, 36, 71, 0.97);
    color: var(--text-inverse);
    padding: 20px 20px 36px;
    overflow-y: auto;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-16px);
    transition: opacity 0.3s ease, visibility 0.3s ease, transform 0.3s var(--ease-out);
  }

  .mobile-drawer.is-open {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .mobile-drawer__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .mobile-drawer__close {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.12);
    color: var(--text-inverse);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .mobile-drawer__utility {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding-bottom: 18px;
    margin-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.18);
  }

  .mobile-drawer__utility-link {
    font-size: 13px;
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.92);
  }

  .mobile-drawer__item {
    border-bottom: 1px solid rgba(255, 255, 255, 0.16);
  }

  .mobile-drawer__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .mobile-drawer__link {
    flex: 1 1 auto;
    padding: 15px 4px;
    font-size: 16px;
    font-weight: 500;
    color: var(--text-inverse);
  }

  .mobile-drawer__expand {
    width: 42px;
    height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--brand-gold-soft);
    transition: transform 0.3s ease;
  }

  .mobile-drawer__expand.is-rotated {
    transform: rotate(90deg);
  }

  .mobile-drawer__sublist {
    padding: 0 0 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .mobile-drawer__sublink {
    padding: 8px 10px;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.84);
    border-left: 2px solid rgba(238, 204, 162, 0.45);
  }
}
</style>
