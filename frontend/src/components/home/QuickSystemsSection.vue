<script setup lang="ts">
import {
  ShieldCheck,
  GraduationCap,
  ClipboardCheck,
  Laptop,
  Users,
  Compass,
  Award,
  BookOpen,
  ArrowUpRight,
  Lock
} from 'lucide-vue-next';
import SectionTitle from '@/components/common/SectionTitle.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import quickLinksData from '@/data/quick-links.json';
import type { QuickSystemItem } from '@/types/portal';

const systems = quickLinksData as QuickSystemItem[];

const iconMap: Record<string, typeof ShieldCheck> = {
  'shield-check': ShieldCheck,
  'graduation-cap': GraduationCap,
  'clipboard-check': ClipboardCheck,
  laptop: Laptop,
  users: Users,
  compass: Compass,
  award: Award,
  'book-open': BookOpen
};
</script>

<template>
  <section class="systems-section" aria-label="快捷业务系统入口">
    <div class="pagecontainer">
      <div v-reveal="'fade-up'" class="systems-section__header">
        <SectionTitle
          accent-text="业务"
          rest-text="系统矩阵"
          english-title="Academic Systems"
          align="left"
        />
        <p class="systems-section__disclaimer">
          以下 8 项入口均严格保留兰州大学教务处官方业务平台链接；标注「需官方登录」的系统将在新窗口前往校方统一认证平台，本本地原型不提供也不采集任何登录凭据。
        </p>
      </div>

      <span class="dh-motif dh-motif--lotus-right" aria-hidden="true" />

      <div v-reveal="'fade-up'" class="systems-grid">
        <PortalLink
          v-for="(sys, idx) in systems"
          :key="sys.id"
          class="system-card"
          :class="{ 'is-featured': idx < 2 }"
          :target-type="sys.targetType"
          :source-url="sys.sourceUrl"
          :title="`${sys.title}（外链前往官方系统）`"
        >
          <div class="system-card__head">
            <span class="system-card__icon-box" aria-hidden="true">
              <component :is="iconMap[sys.iconKey] || ShieldCheck" :size="24" :stroke-width="1.7" />
            </span>
            <span class="system-card__tag">{{ sys.categoryTag }}</span>
          </div>

          <div class="system-card__body">
            <span class="system-card__en">{{ sys.englishLabel }}</span>
            <h3 class="system-card__title">{{ sys.title }}</h3>
            <p class="system-card__desc">{{ sys.description }}</p>
          </div>

          <div class="system-card__foot">
            <span v-if="sys.requiresLoginNotice" class="system-card__pill system-card__pill--auth">
              <Lock :size="12" aria-hidden="true" />
              需官方登录
            </span>
            <span v-else class="system-card__pill system-card__pill--open">
              官方平台直链
            </span>
            <span class="system-card__go" aria-hidden="true">
              <span>前往</span>
              <ArrowUpRight :size="15" />
            </span>
          </div>
        </PortalLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.systems-section {
  background: linear-gradient(180deg, #f5f2ec 0%, #efebe3 100%);
  padding: calc(0.76 * var(--u)) 0 calc(0.84 * var(--u));
  border-top: 1px solid var(--border-subtle);
}

.systems-section__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
}

.systems-section__disclaimer {
  max-width: 560px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.72);
  border-left: 3px solid var(--brand-gold);
}

.systems-grid {
  margin-top: calc(0.42 * var(--u));
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.system-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: calc(2.38 * var(--u));
  padding: 22px 22px 18px;
  background: var(--surface-white);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-card);
  transition:
    transform var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    border-color var(--dur-fast) ease;
}

.system-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--brand-primary);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--dur-base) var(--ease-out);
}

.system-card.is-featured {
  background: linear-gradient(150deg, #493c2d 0%, #09284d 100%);
  border-color: transparent;
  color: var(--text-inverse);
}

.system-card.is-featured::before {
  background: var(--brand-gold);
  transform: scaleX(1);
}

.system-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 16px 32px rgba(73, 60, 45, 0.14);
  border-color: rgba(var(--brand-primary-rgb), 0.34);
}

.system-card:hover::before {
  transform: scaleX(1);
}

.system-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.system-card__icon-box {
  width: 44px;
  height: 44px;
  border-radius: 4px;
  background: rgba(var(--brand-primary-rgb), 0.08);
  color: var(--brand-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.system-card:hover .system-card__icon-box {
  background: var(--brand-primary);
  color: var(--text-inverse);
}

.system-card.is-featured .system-card__icon-box {
  background: rgba(255, 255, 255, 0.14);
  color: var(--brand-gold-soft);
}

.system-card.is-featured:hover .system-card__icon-box {
  background: var(--brand-gold);
  color: #0b1c30;
}

.system-card__tag {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
}

.system-card.is-featured .system-card__tag {
  color: var(--brand-gold-soft);
}

.system-card__body {
  margin: 16px 0 18px;
}

.system-card__en {
  display: block;
  font-family: var(--font-numeric);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.system-card.is-featured .system-card__en {
  color: rgba(255, 255, 255, 0.6);
}

.system-card__title {
  margin-top: 5px;
  font-family: var(--font-serif);
  font-size: max(16.5px, calc(0.195 * var(--u)));
  font-weight: 700;
  line-height: 1.38;
  color: var(--text-primary);
  transition: color var(--dur-fast) ease;
}

.system-card:hover .system-card__title {
  color: var(--brand-primary);
}

.system-card.is-featured .system-card__title,
.system-card.is-featured:hover .system-card__title {
  color: var(--text-inverse);
}

.system-card__desc {
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.58;
  color: var(--text-secondary);
}

.system-card.is-featured .system-card__desc {
  color: rgba(255, 255, 255, 0.78);
}

.system-card__foot {
  padding-top: 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.system-card.is-featured .system-card__foot {
  border-top-color: rgba(255, 255, 255, 0.14);
}

.system-card__pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 2px;
  font-size: 11.5px;
  font-weight: 600;
}

.system-card__pill--auth {
  background: #fdf3e1;
  color: #8f5b10;
}

.system-card.is-featured .system-card__pill--auth {
  background: rgba(238, 204, 162, 0.2);
  color: var(--brand-gold-soft);
}

.system-card__pill--open {
  background: rgba(var(--brand-primary-rgb), 0.07);
  color: var(--brand-primary);
}

.system-card.is-featured .system-card__pill--open {
  background: rgba(255, 255, 255, 0.14);
  color: var(--text-inverse);
}

.system-card__go {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--brand-primary);
  transition: transform var(--dur-fast) ease;
}

.system-card.is-featured .system-card__go {
  color: var(--brand-gold-soft);
}

.system-card:hover .system-card__go {
  transform: translateX(3px);
}

@media (max-width: 1200px) {
  .systems-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1024px) {
  .systems-section {
    padding: 48px 0 56px;
  }

  .systems-section__header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}

@media (max-width: 640px) {
  .systems-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .system-card {
    min-height: auto;
    padding: 18px;
  }
}
</style>
