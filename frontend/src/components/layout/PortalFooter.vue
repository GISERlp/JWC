<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { ChevronUp, MapPin, Phone, Mail, Printer, ShieldAlert } from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import siteData from '@/data/site.json';
import footerData from '@/data/footer.json';
import type { FooterConfig, SiteConfig } from '@/types/portal';

const site = siteData as SiteConfig;
const footer = footerData as FooterConfig;
const openGroupId = ref<string | null>(null);
const footerRef = ref<HTMLElement | null>(null);

const toggleGroup = (id: string) => {
  openGroupId.value = openGroupId.value === id ? null : id;
};

const onDocumentClick = (e: MouseEvent) => {
  if (footerRef.value && !footerRef.value.contains(e.target as Node)) {
    openGroupId.value = null;
  }
};

onMounted(() => document.addEventListener('click', onDocumentClick));
onUnmounted(() => document.removeEventListener('click', onDocumentClick));
</script>

<template>
  <footer ref="footerRef" class="portal-footer">
    <div class="portal-footer__skyline" aria-hidden="true" />

    <div class="portal-footer__main pagecontainer">
      <div class="portal-footer__brand">
        <RouterLink to="/" class="portal-footer__logo" :title="site.fullTitle">
          <img :src="site.logoPath" :alt="site.fullTitle" width="360" height="82" />
        </RouterLink>
      </div>

      <div class="portal-footer__row">
        <!-- Left upward-opening link dropdowns mirroring SDU .linksbox -->
        <div class="portal-footer__linksbox" aria-label="相关链接分组">
          <ul class="portal-footer__groups">
            <li
              v-for="group in footer.linkGroups"
              :key="group.id"
              class="portal-footer__group"
              :class="{ 'is-open': openGroupId === group.id }"
            >
              <button
                type="button"
                class="portal-footer__group-trigger"
                :aria-expanded="openGroupId === group.id"
                @click.stop="toggleGroup(group.id)"
              >
                <span>{{ group.title }}</span>
                <ChevronUp class="portal-footer__chevron" :size="14" aria-hidden="true" />
              </button>

              <div class="portal-footer__dropdown">
                <PortalLink
                  v-for="link in group.items"
                  :key="link.label"
                  class="portal-footer__dropdown-link"
                  :target-type="link.targetType"
                  :local-route="link.localRoute"
                  :source-url="link.href"
                  @click="openGroupId = null"
                >
                  {{ link.label }}
                </PortalLink>
              </div>
            </li>
          </ul>
        </div>

        <!-- Right verified LZU contact facts -->
        <div class="portal-footer__contact">
          <ul class="portal-footer__contact-list">
            <li>
              <MapPin :size="15" aria-hidden="true" />
              <span>地址：{{ footer.address }}</span>
            </li>
            <li>
              <Phone :size="15" aria-hidden="true" />
              <span>电话：{{ footer.phone }}</span>
            </li>
            <li>
              <Printer :size="15" aria-hidden="true" />
              <span>传真：{{ footer.fax }}</span>
            </li>
            <li>
              <Mail :size="15" aria-hidden="true" />
              <span>邮箱：{{ footer.email }}</span>
            </li>
            <li class="portal-footer__supervision">
              <ShieldAlert :size="15" aria-hidden="true" />
              <span>教材工作监督举报：{{ footer.supervisionHotline }} / {{ footer.supervisionEmail }}</span>
            </li>
          </ul>

          <a
            class="portal-footer__gov"
            :href="site.govBadgeUrl"
            target="_blank"
            rel="noopener noreferrer"
            title="党政机关事业单位标识（官方链接）"
          >
            <img :src="site.govBadgePath" alt="事业单位标识" width="41" height="50" />
          </a>
        </div>
      </div>
    </div>

    <div class="portal-footer__bottom">
      <div class="pagecontainer portal-footer__bottom-inner">
        <p>{{ footer.copyright }}</p>
        <p class="portal-footer__disclaimer">{{ footer.prototypeDisclaimer }}</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.portal-footer {
  position: relative;
  z-index: 5;
  background: linear-gradient(180deg, #1b4f8c 0%, #154277 62%, #113663 100%);
  color: var(--text-inverse);
  margin-top: 0;
}

.portal-footer__skyline {
  position: relative;
  width: 100%;
  height: calc(1.15 * var(--u));
  margin-bottom: -1px;
  background:
    url('/assets/decorative/footer-skyline.svg') no-repeat bottom center / 100% 100%,
    linear-gradient(180deg, #efebe3 0%, #f5f2ec 65%, #f7f4f0 100%);
  pointer-events: none;
}

.portal-footer__main {
  padding: calc(0.42 * var(--u)) 0 calc(0.28 * var(--u));
}

.portal-footer__brand {
  display: flex;
  justify-content: center;
  margin-bottom: calc(0.28 * var(--u));
}

.portal-footer__logo {
  width: clamp(210px, 19%, 310px);
}

.portal-footer__logo img {
  width: 100%;
  height: auto;
}

.portal-footer__row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px;
}

.portal-footer__linksbox {
  flex: 1 1 48%;
}

.portal-footer__groups {
  display: flex;
  flex-wrap: wrap;
  gap: 12px calc(0.42 * var(--u));
}

.portal-footer__group {
  position: relative;
}

.portal-footer__group-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.92);
  border-bottom: 1px solid rgba(255, 255, 255, 0.28);
  padding: 0 4px;
  transition: color var(--dur-fast) ease, border-color var(--dur-fast) ease;
}

.portal-footer__group-trigger:hover,
.portal-footer__group.is-open .portal-footer__group-trigger {
  color: var(--brand-gold-soft);
  border-color: var(--brand-gold-soft);
}

.portal-footer__chevron {
  transition: transform var(--dur-fast) ease;
}

.portal-footer__group.is-open .portal-footer__chevron {
  transform: rotate(180deg);
}

.portal-footer__dropdown {
  position: absolute;
  left: 0;
  bottom: calc(100% + 8px);
  z-index: 30;
  min-width: 240px;
  max-height: 220px;
  overflow-y: auto;
  background: var(--surface-white);
  border-radius: 4px;
  box-shadow: var(--shadow-dropdown);
  padding: 8px 0;
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition: opacity var(--dur-fast) ease, visibility var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.portal-footer__group.is-open .portal-footer__dropdown {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

@media (min-width: 1025px) {
  .portal-footer__group:hover .portal-footer__dropdown {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }
}

.portal-footer__dropdown-link {
  display: block;
  padding: 8px 16px;
  font-size: 13.5px;
  color: var(--text-primary);
  white-space: nowrap;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.portal-footer__dropdown-link:hover {
  background: var(--surface-paper);
  color: var(--brand-primary);
}

.portal-footer__contact {
  flex: 1 1 44%;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 18px;
}

.portal-footer__contact-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px 22px;
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.8);
}

.portal-footer__contact-list li {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  line-height: 1.6;
}

.portal-footer__supervision {
  color: var(--brand-gold-soft);
}

.portal-footer__gov {
  flex: 0 0 auto;
  opacity: 0.9;
}

.portal-footer__bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(11, 34, 64, 0.34);
  padding: 14px 0;
  text-align: center;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.74);
}

.portal-footer__bottom-inner {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.portal-footer__disclaimer {
  color: rgba(238, 204, 162, 0.85);
}

@media (max-width: 1024px) {
  .portal-footer {
    margin-top: 48px;
    overflow-x: clip;
  }

  .portal-footer__skyline {
    display: none;
  }

  .portal-footer__main {
    padding: 32px 0 24px;
  }

  .portal-footer__linksbox {
    flex: 1 1 100%;
    width: 100%;
  }

  .portal-footer__groups {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 16px;
  }

  .portal-footer__group-trigger {
    width: 100%;
    justify-content: space-between;
  }

  .portal-footer__dropdown {
    display: none;
    position: static;
    min-width: 0;
    width: 100%;
    margin-top: 6px;
    opacity: 1;
    visibility: visible;
    transform: none;
  }

  .portal-footer__group.is-open .portal-footer__dropdown {
    display: block;
  }

  .portal-footer__dropdown-link {
    white-space: normal;
  }

  .portal-footer__contact {
    justify-content: flex-start;
  }

  .portal-footer__contact-list {
    justify-content: flex-start;
  }
}

@media (max-width: 640px) {
  .portal-footer__groups {
    grid-template-columns: 1fr;
  }
}
</style>
