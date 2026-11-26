<script setup lang="ts">
import { ArrowUp } from 'lucide-vue-next';

defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: 'back-to-top'): void;
}>();
</script>

<template>
  <button
    type="button"
    class="back-to-top"
    :class="{ 'is-visible': visible }"
    aria-label="返回页面顶部"
    title="返回顶部"
    @click="emit('back-to-top')"
  >
    <ArrowUp :size="20" :stroke-width="2.2" />
    <span>TOP</span>
  </button>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  right: 26px;
  bottom: 34px;
  z-index: 180;
  width: 50px;
  height: 54px;
  border-radius: 4px;
  background: rgba(73, 60, 45, 0.9);
  color: var(--text-inverse);
  box-shadow: 0 8px 20px rgba(0, 20, 48, 0.26);
  border: 1px solid rgba(238, 204, 162, 0.4);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-size: 10px;
  letter-spacing: 0.08em;
  opacity: 0;
  visibility: hidden;
  transform: translateY(14px);
  transition:
    opacity var(--dur-fast) ease,
    visibility var(--dur-fast) ease,
    transform var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) ease;
}

.back-to-top.is-visible {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.back-to-top:hover {
  background: var(--brand-accent);
  animation: beat 0.5s 1;
}

@media (max-width: 640px) {
  .back-to-top {
    right: 14px;
    bottom: 20px;
    width: 44px;
    height: 46px;
  }
}
</style>
