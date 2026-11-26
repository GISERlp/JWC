<script setup lang="ts">
import { RouterLink } from 'vue-router';
import type { LinkTargetType } from '@/types/portal';

const props = withDefaults(
  defineProps<{
    targetType: LinkTargetType;
    localRoute?: string | null;
    sourceUrl?: string;
    title?: string;
    ariaLabel?: string;
  }>(),
  {
    localRoute: null,
    sourceUrl: '',
    title: undefined,
    ariaLabel: undefined
  }
);
</script>

<template>
  <RouterLink
    v-if="props.targetType === 'local' && props.localRoute"
    :to="props.localRoute"
    :title="props.title"
    :aria-label="props.ariaLabel"
  >
    <slot />
  </RouterLink>
  <a
    v-else-if="(props.targetType === 'official' || props.targetType === 'external') && props.sourceUrl"
    :href="props.sourceUrl"
    :target="props.sourceUrl.startsWith('mailto:') ? undefined : '_blank'"
    :rel="props.sourceUrl.startsWith('mailto:') ? undefined : 'noopener noreferrer'"
    :title="props.title"
    :aria-label="props.ariaLabel"
  >
    <slot />
  </a>
  <span
    v-else
    class="portal-link-pending"
    :title="props.title || '该入口待补充正式链接'"
    aria-disabled="true"
  >
    <slot />
  </span>
</template>

<style scoped>
.portal-link-pending {
  cursor: not-allowed;
  opacity: 0.65;
}
</style>
