<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import type { LinkTargetType } from '@/types/portal';

withDefaults(
  defineProps<{
    accentText: string;
    restText: string;
    englishTitle: string;
    align?: 'center' | 'left';
    light?: boolean;
    moreLabel?: string;
    moreTargetType?: LinkTargetType;
    moreRoute?: string;
    moreUrl?: string;
    /** 「查看更多」前面的一枚装饰图标（如花形），传 public 下的绝对路径 */
    moreIcon?: string;
  }>(),
  {
    align: 'center',
    light: false,
    moreLabel: '查看更多',
    moreTargetType: 'local',
    moreRoute: undefined,
    moreUrl: undefined,
    moreIcon: '/assets/decorative/notice-flower.png'
  }
);
</script>

<template>
  <div
    class="portal-section-title"
    :class="{ 'is-left': align === 'left', 'is-light': light }"
  >
    <div class="portal-section-title__inner">
      <h2 class="portal-section-title__heading">
        <span class="portal-section-title__accent">{{ accentText }}</span>{{ restText }}
      </h2>
      <span class="portal-section-title__en">
        <img
          class="portal-section-title__cloud"
          src="/assets/decorative/dunhuang/cloud-gold-a.webp"
          alt=""
          aria-hidden="true"
        />
        <span class="portal-section-title__en-text">{{ englishTitle }}</span>
        <img
          class="portal-section-title__cloud is-flip"
          src="/assets/decorative/dunhuang/cloud-gold-a.webp"
          alt=""
          aria-hidden="true"
        />
      </span>
    </div>
    <PortalLink
      v-if="moreRoute || moreUrl"
      class="portal-section-title__more"
      :target-type="moreTargetType"
      :local-route="moreRoute"
      :source-url="moreUrl"
      :aria-label="`${accentText}${restText} ${moreLabel}`"
    >
      <img
        v-if="moreIcon"
        class="portal-section-title__more-flower"
        :src="moreIcon"
        alt=""
        aria-hidden="true"
      />
      <span v-else class="portal-section-title__more-icon" aria-hidden="true">
        <ChevronRight :size="14" :stroke-width="2.2" />
      </span>
      <span>{{ moreLabel }}</span>
    </PortalLink>
  </div>
</template>
