<script setup lang="ts">
import { computed, ref } from 'vue';
import { GraduationCap, Presentation, BookOpenCheck, Landmark, ArrowUpRight } from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import servicesData from '@/data/services.json';
import type { ServiceGroup } from '@/types/portal';

const groups = servicesData as ServiceGroup[];
const activeIndex = ref(0);

const activeGroup = computed(() => groups[activeIndex.value] ?? groups[0]);

const iconByKey = {
  student: GraduationCap,
  teacher: Presentation,
  academic: BookOpenCheck,
  social: Landmark
};

const selectGroup = (idx: number) => {
  activeIndex.value = idx;
};
function navigateTabs(event: KeyboardEvent, index: number) {
  const last = groups.length - 1;
  const destination: Record<string, number> = {
    ArrowLeft: (index + last) % groups.length,
    ArrowRight: (index + 1) % groups.length,
    Home: 0, End: last
  };
  const next = destination[event.key];
  if (next === undefined) return;
  event.preventDefault();
  selectGroup(next);
  const tabs = (event.currentTarget as HTMLElement).closest('[role="tablist"]');
  tabs?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
}
</script>

<template>
  <section class="service-bar pagecontainer" aria-label="师生与社会快捷服务大厅">
    <!-- Desktop 4-column expanding accordion mirroring SDU .fw (in.css:294-465) -->
    <ul class="service-bar__desktop" role="tablist" aria-label="服务类别">
      <li
        v-for="(group, idx) in groups"
        :key="group.id"
        class="service-bar__item"
        :class="{ 'is-active': activeIndex === idx, 'teacher-service': group.id === 'teacher' }"
        :style="{
          '--tab-bg': group.colorToken,
          '--tab-solid': group.solidColor
        }"
        @mouseenter="selectGroup(idx)"
      >
        <!-- Original LZU Zhigong Hall architectural roof crown rising into the hero banner when active -->
        <div class="service-bar__crown" aria-hidden="true">
          <svg viewBox="0 0 180 120" preserveAspectRatio="none" fill="none">
            <path
              d="M90 4 L92 22 L106 30 L110 42 L134 50 L140 66 L166 76 L180 96 L180 120 L0 120 L0 96 L14 76 L40 66 L46 50 L70 42 L74 30 L88 22 Z"
              fill="var(--tab-solid)"
            />
            <path
              d="M52 54 H128 M34 72 H146 M18 92 H162"
              stroke="rgba(255,255,255,0.22)"
              stroke-width="1.8"
            />
          </svg>
        </div>

        <button
          type="button"
          class="service-bar__trigger"
          role="tab"
          :aria-selected="activeIndex === idx"
          :tabindex="activeIndex === idx ? 0 : -1"
          @keydown="navigateTabs($event, idx)"
          :aria-controls="`service-panel-${group.id}`"
          @click="selectGroup(idx)"
          @focus="selectGroup(idx)"
        >
          <component :is="iconByKey[group.iconKey]" class="service-bar__icon" :size="44" :stroke-width="1.5" />
          <span class="service-bar__title">{{ group.name }}</span>
        </button>

        <div
          :id="`service-panel-${group.id}`"
          class="service-bar__panel"
          role="tabpanel"
          :inert="activeIndex !== idx"
          :aria-label="`${group.name}入口列表`"
        >
          <div class="service-bar__panel-inner">
            <ul class="service-bar__links">
              <li v-for="item in group.items" :key="item.id" class="service-bar__link-item">
                <PortalLink
                  class="service-bar__link"
                  :target-type="item.targetType"
                  :local-route="item.localRoute"
                  :source-url="item.sourceUrl"
                >
                  <span class="service-bar__bullet" aria-hidden="true" />
                  <span class="service-bar__link-text">{{ item.title }}</span>
                  <ArrowUpRight class="service-bar__ext" :size="13" aria-hidden="true" />
                </PortalLink>
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ul>

    <!-- Mobile/Tablet enhanced tab-drawer (<=1024px, INFERRED usability enhancement over SDU) -->
    <div class="service-bar__mobile">
      <div class="service-bar__mobile-tabs" role="tablist" aria-label="服务类别">
        <button
          v-for="(group, idx) in groups"
          :key="group.id"
          type="button"
          class="service-bar__mobile-tab"
          :id="`mobile-tab-${group.id}`"
          aria-controls="mobile-service-panel"
          :class="{ 'is-active': activeIndex === idx, 'teacher-service': group.id === 'teacher' }"
          :style="{ '--tab-solid': group.solidColor }"
          role="tab"
          :aria-selected="activeIndex === idx"
          :tabindex="activeIndex === idx ? 0 : -1"
          @keydown="navigateTabs($event, idx)"
          @click="selectGroup(idx)"
        >
          <component :is="iconByKey[group.iconKey]" :size="26" :stroke-width="1.6" />
          <span>{{ group.name }}</span>
        </button>
      </div>
      <div class="service-bar__mobile-panel" role="tabpanel" id="mobile-service-panel" :aria-labelledby="`mobile-tab-${activeGroup.id}`">
        <ul class="service-bar__mobile-links">
          <li v-for="item in activeGroup.items" :key="item.id">
            <PortalLink
              class="service-bar__mobile-link"
              :target-type="item.targetType"
              :source-url="item.sourceUrl"
            >
              <span class="service-bar__bullet" aria-hidden="true" />
              <span>{{ item.title }}</span>
            </PortalLink>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.service-bar {
  position: relative;
  z-index: 15;
  margin-top: calc(-2.15 * var(--u));
}

.service-bar__desktop {
  display: flex;
  container-type: inline-size;
  width: 100%;
  height: var(--service-height);
  box-shadow: var(--shadow-service);
}

.service-bar__item {
  position: relative;
  width: 12.5%;
  height: 100%;
  display: flex;
  flex-shrink: 0;
  transition: width var(--dur-base) var(--ease-out), box-shadow var(--dur-base) ease;
}

.service-bar__item.is-active {
  width: 62.5%;
  z-index: 3;
}

.service-bar__crown {
  position: absolute;
  left: 0;
  bottom: calc(100% - 1px);
  width: 12.5cqw;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
  transition: height var(--dur-base) var(--ease-out), opacity var(--dur-fast) ease;
}

.service-bar__crown svg {
  width: 100%;
  height: calc(1.06 * var(--u));
}

.service-bar__item.is-active .service-bar__crown {
  height: calc(1.06 * var(--u));
  opacity: 1;
}

.service-bar__trigger {
  position: relative;
  z-index: 2;
  width: 12.5cqw;
  flex: 0 0 12.5cqw;
  height: 100%;
  background: var(--tab-bg);
  color: var(--text-inverse);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: calc(0.14 * var(--u));
  padding: 12px 8px;
  transition: background-color var(--dur-fast) ease;
}

.service-bar__item.is-active .service-bar__trigger {
  background: var(--tab-solid);
}

.service-bar__icon {
  opacity: 0.95;
  transition: transform var(--dur-fast) ease;
}

.service-bar__trigger:hover .service-bar__icon {
  transform: translateY(-2px);
}

.service-bar__title {
  font-family: var(--font-serif);
  font-size: max(18px, calc(0.23 * var(--u)));
  font-weight: 700;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.service-bar__panel {
  flex: 1 1 0;
  min-width: 0;
  height: 100%;
  background: var(--surface-service-panel);
  backdrop-filter: blur(6px);
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) ease;
}

.service-bar__item.is-active .service-bar__panel {
  opacity: 1;
  pointer-events: auto;
}

.service-bar__panel-inner {
  width: 50cqw;
  height: 100%;
  padding: clamp(8px, 1vw, 18px);
  display: flex;
  align-items: center;
}

.service-bar__links {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.3fr) minmax(0, 0.85fr);
  gap: calc(0.14 * var(--u)) calc(0.14 * var(--u));
}

.service-bar__link-item {
  min-width: 0;
}

.service-bar__link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  font-size: max(13px, calc(0.152 * var(--u)));
  line-height: 1.45;
  color: #464c56;
  transition: color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.service-bar__bullet {
  flex: 0 0 5px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--tab-solid, var(--brand-primary));
  opacity: 0.72;
}

.service-bar__link-text {
  overflow-wrap: anywhere;
  text-wrap: pretty;
}

.service-bar__ext {
  flex: 0 0 auto;
  opacity: 0;
  color: var(--brand-primary);
  transition: opacity var(--dur-fast) ease;
}

.service-bar__link:hover {
  color: var(--brand-primary);
  transform: translateX(3px);
}

.service-bar__link:hover .service-bar__ext {
  opacity: 0.85;
}

.service-bar__mobile {
  display: none;
}

@media (max-width: 1280px) {
  .service-bar__links {
    gap: 4px 8px;
  }

  .service-bar__link {
    font-size: 13px;
  }
}

@media (max-width: 1024px) {
  .service-bar {
    margin-top: 0;
    padding-top: 16px;
  }

  .service-bar__desktop {
    display: none;
  }

  .service-bar__mobile {
    display: block;
    box-shadow: var(--shadow-card);
  }

  .service-bar__mobile-tabs {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
  }

  .service-bar__mobile-tab {
    padding: 16px 6px;
    background: var(--tab-solid);
    opacity: 0.82;
    color: var(--text-inverse);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    font-family: var(--font-serif);
    font-size: 14px;
    font-weight: 700;
    transition: opacity var(--dur-fast) ease, transform var(--dur-fast) ease;
  }

  .service-bar__mobile-tab.is-active {
    opacity: 1;
    box-shadow: inset 0 -3px 0 var(--brand-gold-soft);
  }

  .service-bar__mobile-panel {
    background: var(--surface-paper);
    padding: 16px;
    border: 1px solid var(--border-subtle);
    border-top: 0;
  }

  .service-bar__mobile-links {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 14px;
  }

  .service-bar__mobile-link {
    min-height: 44px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: var(--text-primary);
    line-height: 1.45;
  }
}

@media (max-width: 640px) {
  .service-bar__mobile-tab {
    font-size: 13px;
    padding: 13px 4px;
  }

  .service-bar__mobile-links {
    grid-template-columns: 1fr;
  }
}
/* The gold teacher tab needs dark lettering at mobile label sizes. */
.teacher-service .service-bar__trigger,
.service-bar__mobile-tab.teacher-service {
  color: #172a3e;
}
</style>
