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
const drawer = ref<HTMLDialogElement | null>(null);
watch(drawerOpen, (open) => {
  if (open) drawer.value?.showModal();
  else drawer.value?.close();
}, { flush: 'post' });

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
    :class="{ 'mobile-header--home': route.name === 'home', 'is-scrolled': isScrolled || route.name === 'not-found' || route.name === 'assistant' }"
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

    <dialog
      ref="drawer"
      class="mobile-drawer"
      :class="{ 'is-open': drawerOpen }"
      @cancel.prevent="drawerOpen = false"
      aria-label="移动端主导航"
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
            v-if="item.children.length > 0"
            class="mobile-drawer__submenu"
            :class="{ expanded: expandedId === item.id }"
            :inert="expandedId !== item.id"
          >
            <div class="mobile-drawer__clip"><div class="mobile-drawer__sublist">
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
            </div></div>
          </div>
        </li>
      </ul>
    </dialog>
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
    background: linear-gradient(to bottom, rgba(16, 52, 96, 0.72), rgba(16, 52, 96, 0.28));
    border-bottom: 1px solid transparent;
    transition: background-color var(--dur-base) ease, border-color var(--dur-base) ease, box-shadow var(--dur-base) ease;
  }

  .mobile-header.is-scrolled .mobile-header__bar {
    background: rgba(250, 248, 244, 0.88);
    backdrop-filter: blur(16px) saturate(1.2);
    -webkit-backdrop-filter: blur(16px) saturate(1.2);
    border-bottom-color: rgba(0, 53, 107, 0.09);
    box-shadow: 0 4px 14px rgba(0, 32, 68, 0.07);
  }

  .mobile-header.is-scrolled .mobile-header__logo img {
    filter: brightness(0) saturate(100%) invert(20%) sepia(52%) saturate(1650%) hue-rotate(193deg) brightness(92%) contrast(96%);
  }

  .mobile-header.is-scrolled .mobile-header__icon-btn {
    color: var(--brand-primary);
    background: rgba(0, 53, 107, 0.08);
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
    width: 44px;
    height: 44px;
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
    width: 100%;
    max-width: none;
    height: 100dvh;
    max-height: none;
    border: 0;
    margin: 0;
    background: rgba(7, 36, 71, 0.97);
    color: var(--text-inverse);
    padding: 20px 20px 36px;
    overflow-y: auto;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-16px);
    transition: opacity .3s, transform .3s ease-out, visibility .3s, display .3s allow-discrete, overlay .3s allow-discrete;
  }

  .mobile-drawer.is-open {
    transition-property: opacity, transform, display, overlay;
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  @starting-style {
    .mobile-drawer.is-open { opacity: 0; transform: translateY(-16px); }
  }
  .mobile-drawer__submenu { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .3s ease; }
  .mobile-drawer__submenu.expanded { grid-template-rows: 1fr; }
  .mobile-drawer__clip { min-height: 0; overflow: hidden; }
  :global(html:has(.mobile-drawer[open])) { overflow: hidden; }

  .mobile-drawer__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .mobile-drawer__close {
    width: 44px;
    height: 44px;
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
    width: 44px;
    height: 44px;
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
    min-height: 44px;
    padding: 12px 10px;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.84);
    border-left: 2px solid rgba(238, 204, 162, 0.45);
  }
}
@media (max-width: 1024px) {
  .mobile-header--home:not(.is-scrolled) .mobile-header__bar {
    background: linear-gradient(180deg, rgba(5,32,53,.86), rgba(5,32,53,.56) 70%, transparent);
  }
  .mobile-header--home .mobile-header__icon-btn {
    background: rgba(5,32,53,.43);
    border: 1px solid rgba(255,255,255,.38);
    border-radius: 50%;
  }
}
</style>
