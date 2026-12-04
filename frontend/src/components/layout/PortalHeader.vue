<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { Search, ChevronDown } from 'lucide-vue-next';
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
const openDropdownId = ref<string | null>(null);

const isActiveNav = (item: NavItem) => {
  if (item.localRoute === '/') return route.path === '/';
  return item.localRoute ? route.path.startsWith(item.localRoute) : false;
};

watch(() => route.fullPath, () => { openDropdownId.value = null; });

function leavePointer(event: MouseEvent) {
  const row = event.currentTarget as HTMLElement;
  if (!row.querySelector(':focus-visible')) openDropdownId.value = null;
}

function leaveItem(event: FocusEvent) {
  const row = event.currentTarget as HTMLElement;
  if (!row.contains(event.relatedTarget as Node | null)) openDropdownId.value = null;
}

async function handleKeydown(event: KeyboardEvent, item: NavItem) {
  if (!item.children.length) return;
  const row = event.currentTarget as HTMLElement;
  const parent = row.querySelector<HTMLElement>('.portal-nav__link');
  if (event.key === 'Escape') {
    event.preventDefault();
    parent?.focus();
    openDropdownId.value = null;
  } else if (event.key === 'ArrowDown' && event.target === parent) {
    event.preventDefault();
    openDropdownId.value = item.id;
    await nextTick();
    row.querySelector<HTMLElement>('.portal-subnav__link')?.focus();
  }
}
</script>

<template>
  <header
    id="fixedNav"
    class="portal-header"
    :class="{ 'portal-header--home': route.name === 'home', 'is-scrolled': isScrolled || route.name === 'not-found' || route.name === 'assistant' }"
  >
    <div class="portal-header__scrim" aria-hidden="true" />
    <div class="portal-header__inner pagecontainer">
      <RouterLink to="/" class="portal-header__logo" :title="site.fullTitle">
        <img :src="site.logoPath" :alt="site.fullTitle" width="360" height="82" />
      </RouterLink>

      <div class="portal-header__right">
        <div class="portal-header__utility">
          <span class="portal-prototype-pill" title="本地独立运行的改造演示原型">
            改造演示原型 · 非正式官网
          </span>
          <div class="portal-header__utility-links">
            <template v-for="(uLink, idx) in site.utilityLinks" :key="uLink.id">
              <PortalLink
                class="portal-header__utility-link"
                :target-type="uLink.targetType"
                :local-route="uLink.localRoute"
                :source-url="uLink.href"
              >
                {{ uLink.label }}
              </PortalLink>
              <span v-if="idx < site.utilityLinks.length - 1" class="portal-header__sep" aria-hidden="true">|</span>
            </template>
          </div>
          <button
            type="button"
            class="portal-header__search-btn"
            aria-label="打开站内检索"
            title="站内检索"
            @click="emit('open-search')"
          >
            <Search :size="18" :stroke-width="2" />
          </button>
        </div>

        <nav class="portal-nav" aria-label="主导航">
          <ul class="portal-nav__list">
            <li
              v-for="item in navItems"
              :key="item.id"
              class="portal-nav__item"
              :class="{
                'is-active': isActiveNav(item),
                'has-children': item.children.length > 0,
                'is-open': openDropdownId === item.id
              }"
              @mouseenter="openDropdownId = item.children.length > 0 ? item.id : null"
              @mouseleave="leavePointer"
              @focusin="openDropdownId = item.children.length > 0 ? item.id : null"
              @focusout="leaveItem"
              @keydown="handleKeydown($event, item)"
            >
              <PortalLink
                class="portal-nav__link"
                :target-type="item.targetType"
                :local-route="item.localRoute"
                :source-url="item.sourceUrl"
                :aria-expanded="item.children.length > 0 ? openDropdownId === item.id : undefined"
              >
                <span>{{ item.name }}</span>
                <ChevronDown
                  v-if="item.children.length > 0"
                  class="portal-nav__caret"
                  :size="13"
                  :stroke-width="2.2"
                  aria-hidden="true"
                />
              </PortalLink>

              <div v-if="item.children.length > 0" class="portal-subnav" :inert="openDropdownId !== item.id">
                <ul class="portal-subnav__panel">
                  <li v-for="child in item.children" :key="child.id">
                    <PortalLink
                      class="portal-subnav__link"
                      :target-type="child.targetType"
                      :local-route="child.localRoute"
                      :source-url="child.sourceUrl"
                    >
                      {{ child.name }}
                    </PortalLink>
                  </li>
                </ul>
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
.portal-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-header);
  height: var(--header-height);
  border-bottom: 1px solid transparent;
  transition:
    background-color var(--dur-base) var(--ease-out),
    border-color var(--dur-base) ease,
    box-shadow var(--dur-base) ease,
    backdrop-filter var(--dur-base) ease,
    height var(--dur-fast) ease;
}

.portal-header__scrim {
  position: absolute;
  inset: 0 0 auto 0;
  height: calc(1.95 * var(--u));
  background: var(--surface-scrim-top);
  pointer-events: none;
  z-index: -1;
  transition: opacity var(--dur-fast) ease;
}

/* 下拉后：轻透宣纸云雾毛玻璃（不压出厚重深色条），配合兰大青金蓝字与清晰蓝校徽 */
.portal-header.is-scrolled {
  background: rgba(250, 248, 244, 0.9);
  backdrop-filter: blur(20px) saturate(1.25);
  -webkit-backdrop-filter: blur(20px) saturate(1.25);
  border-bottom-color: rgba(0, 53, 107, 0.1);
  box-shadow: 0 4px 18px rgba(0, 32, 68, 0.06);
}

.portal-header.is-scrolled .portal-header__scrim {
  opacity: 0;
}

.portal-header.is-scrolled .portal-header__logo img {
  filter: brightness(0) saturate(100%) invert(20%) sepia(52%) saturate(1650%) hue-rotate(193deg) brightness(92%) contrast(96%);
}

.portal-header.is-scrolled .portal-header__utility {
  color: #5b697c;
}

.portal-header.is-scrolled .portal-header__utility-link {
  color: #46576d;
}

.portal-header.is-scrolled .portal-header__utility-link:hover {
  color: var(--brand-primary);
}

.portal-header.is-scrolled :deep(.portal-prototype-pill) {
  background: rgba(0, 53, 107, 0.06);
  color: #6f5321;
  border-color: rgba(197, 154, 69, 0.45);
}

.portal-header.is-scrolled .portal-header__search-btn {
  color: var(--brand-primary);
  background: rgba(0, 53, 107, 0.08);
}

.portal-header.is-scrolled .portal-header__search-btn:hover {
  background: var(--brand-primary);
  color: var(--text-inverse);
}

.portal-header.is-scrolled .portal-nav__link {
  color: #163b69;
  text-shadow: none;
}

.portal-header.is-scrolled .portal-nav__link::after {
  background: var(--brand-gold);
}

.portal-header.is-scrolled .portal-nav__item:hover > .portal-nav__link,
.portal-header.is-scrolled .portal-nav__item.is-active > .portal-nav__link,
.portal-header.is-scrolled .portal-nav__item.is-open > .portal-nav__link {
  color: var(--brand-primary);
}

.portal-header__inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(0.24 * var(--u));
}

.portal-header__logo {
  flex: 0 0 auto;
  width: clamp(230px, 21.5%, 350px);
  display: flex;
  align-items: center;
}

.portal-header__logo img {
  width: 100%;
  height: auto;
  object-fit: contain;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.22));
}

.portal-header__right {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-end;
  gap: calc(0.06 * var(--u));
}

.portal-header__utility {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  font-size: max(13px, calc(0.14 * var(--u)));
  color: var(--text-inverse-soft);
}

.portal-header__utility-links {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.portal-header__utility-link {
  color: rgba(255, 255, 255, 0.82);
  transition: color var(--dur-fast) ease;
  white-space: nowrap;
}

.portal-header__utility-link:hover {
  color: var(--brand-gold-soft);
}

.portal-header__sep {
  opacity: 0.4;
}

.portal-header__search-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: var(--text-inverse);
  background: rgba(255, 255, 255, 0.12);
  transition: background-color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.portal-header__search-btn:hover {
  background: var(--brand-gold);
  color: var(--brand-primary-deep);
  transform: scale(1.06);
}

.portal-nav {
  width: 100%;
  max-width: 1040px;
}

.portal-nav__list {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: clamp(10px, calc(0.28 * var(--u)), 32px);
}

.portal-nav__item {
  position: relative;
  line-height: calc(0.62 * var(--u));
}

.portal-nav__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: max(14px, calc(0.185 * var(--u)));
  font-weight: 500;
  color: var(--text-inverse);
  white-space: nowrap;
  padding: 0 2px;
  transition: color var(--dur-fast) ease;
  text-shadow: 0 1px 4px rgba(0, 12, 28, 0.35);
}

.portal-nav__link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 8px;
  height: 2px;
  background: var(--brand-gold-soft);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform var(--dur-fast) var(--ease-out);
}

.portal-nav__item:hover > .portal-nav__link,
.portal-nav__item.is-active > .portal-nav__link,
.portal-nav__item.is-open > .portal-nav__link {
  color: var(--brand-gold-soft);
}

.portal-nav__item:hover > .portal-nav__link::after,
.portal-nav__item.is-active > .portal-nav__link::after {
  transform: scaleX(1);
}

.portal-nav__caret {
  opacity: 0.72;
  transition: transform var(--dur-fast) ease;
}

.portal-nav__item.is-open .portal-nav__caret {
  transform: rotate(180deg);
}

/* SDU verified 300ms scaleY + opacity hover dropdown */
.portal-subnav {
  position: absolute;
  top: 100%;
  left: 50%;
  z-index: var(--z-dropdown);
  min-width: 186px;
  transform: translateX(-50%) scaleY(0);
  transform-origin: top center;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity var(--dur-fast) ease,
    visibility var(--dur-fast) ease,
    transform var(--dur-fast) var(--ease-out);
}

.portal-nav__item.is-open > .portal-subnav {
  transition-property: opacity, transform;
  opacity: 1;
  visibility: visible;
  transform: translateX(-50%) scaleY(1);
}

.portal-subnav__panel {
  position: relative;
  background: var(--surface-white);
  padding: 10px 0;
  border-radius: 0 0 5px 5px;
  box-shadow: var(--shadow-dropdown);
  border-top: 3px solid var(--brand-primary);
}

.portal-subnav__link {
  display: block;
  padding: 0 18px;
  line-height: 38px;
  font-size: 14px;
  color: var(--text-primary);
  text-align: center;
  white-space: nowrap;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.portal-subnav__link:focus-visible,
.portal-subnav__link:hover {
  background-color: var(--brand-primary);
  color: var(--text-inverse);
}

.portal-nav__item:nth-last-child(2) .portal-subnav {
  left: auto;
  right: 0;
  transform: scaleY(0);
  transform-origin: top right;
}
.portal-nav__item:nth-last-child(2).is-open .portal-subnav {
  transform: scaleY(1);
}

@media (max-width: 1280px) {
  .portal-header__logo {
    width: 220px;
  }

  .portal-nav__list {
    gap: 12px;
  }

  .portal-nav__link {
    font-size: 14px;
  }
}

@media (max-width: 1024px) {
  .portal-header {
    display: none;
  }
}
.portal-header--home .portal-header__scrim {
  height: 140%;
  background: linear-gradient(180deg, rgba(5,32,53,.87), rgba(8,45,65,.63) 58%, transparent);
}

.portal-header--home .portal-header__inner {
  border-bottom: 1px solid rgba(255,255,255,.32);
}

.portal-header--home .portal-header__logo {
  width: clamp(245px, 25%, 365px);
}

.portal-header--home .portal-prototype-pill {
  padding: 0 10px 0 0;
  border: 0;
  border-right: 1px solid rgba(255,255,255,.45);
  border-radius: 0;
  background: transparent;
  color: #f2e3c4;
}

.portal-header--home .portal-nav__link {
  font-family: var(--font-serif);
  font-size: clamp(15px, 1.18vw, 21px);
  font-weight: 700;
}

.portal-header--home .portal-header__search-btn {
  border: 1px solid rgba(255,255,255,.45);
  background: transparent;
}

@media (min-width: 1025px) and (max-width: 1280px) {
  .portal-header--home .portal-header__logo { width: 200px; }
  .portal-header--home .portal-nav__list { gap: 6px; }
  .portal-header--home .portal-nav__link { font-size: 14px; }
}
</style>
