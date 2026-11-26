<script setup lang="ts">
import { ref } from 'vue';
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

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    openDropdownId.value = null;
  }
};
</script>

<template>
  <header
    id="fixedNav"
    class="portal-header"
    :class="{ 'is-scrolled': isScrolled || route.name === 'not-found' || route.name === 'assistant' }"
    @keydown="handleKeydown"
  >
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
              @mouseleave="openDropdownId = null"
              @focusin="openDropdownId = item.children.length > 0 ? item.id : null"
              @focusout="openDropdownId = null"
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

              <div v-if="item.children.length > 0" class="portal-subnav" role="menu">
                <ul class="portal-subnav__panel">
                  <li v-for="child in item.children" :key="child.id" role="none">
                    <PortalLink
                      class="portal-subnav__link"
                      :target-type="child.targetType"
                      :local-route="child.localRoute"
                      :source-url="child.sourceUrl"
                      role="menuitem"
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
/* 顶部时：只有一层很淡的渐隐，几乎完全透明，让 hero 图直接透上来。
   下滑后：切成「透明毛玻璃」——半透明深色 + backdrop-blur，内容仍能看见，但被磨砂糊开。 */
.portal-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: var(--z-header);
  isolation: isolate;
  height: var(--header-height);
  background: linear-gradient(
    to bottom,
    rgba(58, 44, 30, 0.34) 0%,
    rgba(58, 44, 30, 0.18) 60%,
    rgba(58, 44, 30, 0) 100%
  );
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  transition:
    background var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    backdrop-filter var(--dur-base) var(--ease-out),
    height var(--dur-fast) ease;
}

.portal-header.is-scrolled {
  background: linear-gradient(
    to bottom,
    rgba(58, 44, 30, 0.58) 0%,
    rgba(58, 44, 30, 0.52) 78%,
    rgba(58, 44, 30, 0.34) 92%,
    rgba(58, 44, 30, 0.12) 100%
  );
  backdrop-filter: blur(16px) saturate(1.15);
  -webkit-backdrop-filter: blur(16px) saturate(1.15);
  box-shadow: inset 0 -1px 0 rgba(255, 255, 255, 0.08);
}

.portal-header__inner {
  position: relative;
  z-index: 1;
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

.portal-nav__item.is-open .portal-nav__caret,
.portal-nav__item:hover .portal-nav__caret {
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

.portal-nav__item:hover > .portal-subnav,
.portal-nav__item.is-open > .portal-subnav {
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

.portal-subnav__link:hover {
  background-color: var(--brand-primary);
  color: var(--text-inverse);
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
</style>
