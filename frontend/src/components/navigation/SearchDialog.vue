<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Search, X, ExternalLink, ArrowRight } from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import { usePortalSearch } from '@/composables/usePortalSearch';

const route = useRoute();
const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const dialog = ref<HTMLDialogElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const { query, results, hotKeywords, totalIndexed } = usePortalSearch();

watch(
  () => props.open,
  (open) => {
    if (open) {
      dialog.value?.showModal();
      inputRef.value?.focus();
    } else {
      dialog.value?.close();
    }
  },
  { flush: 'post' }
);

function focusResult() {
  dialog.value?.querySelector<HTMLElement>('.search-dialog-box__result-link')?.focus();
}

function cycleTab(event: KeyboardEvent) {
  const controls = dialog.value?.querySelectorAll<HTMLElement>('button, input, a[href]');
  if (!controls?.length) return;
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function closeFromInput(event: KeyboardEvent) {
  if (event.isComposing) return;
  event.preventDefault();
  emit('close');
}
</script>

<template>
  <dialog
    ref="dialog"
    class="search-dialog-box"
    :class="{ 'is-open': open, 'search-dialog-box--home': route.name === 'home' }"
    @keydown.tab="cycleTab"
    @cancel.prevent="emit('close')"
    aria-label="站内检索"
  >
    <div class="search-dialog-box__backdrop" @click="emit('close')" />

    <button
      type="button"
      class="search-dialog-box__close"
      aria-label="关闭站内检索"
      @click="emit('close')"
    >
      <X :size="22" :stroke-width="2" />
    </button>

    <div class="search-dialog-box__content">
      <div class="search-dialog-box__inner">
        <h2 v-if="route.name === 'home'" class="search-dialog-box__title">站内检索</h2>
        <p v-else class="search-dialog-box__eyebrow">本地站内检索 · 已索引 {{ totalIndexed }} 条真实兰大教务条目</p>
        <form class="search-dialog-box__form" @submit.prevent="focusResult" role="search">
          <input
            ref="inputRef"
            v-model="query"
            type="search"
            aria-label="站内检索关键词"
            @keydown.esc="closeFromInput"
            class="search-dialog-box__input"
            placeholder="请输入关键词检索通知、新闻、办事服务或业务系统..."
            autocomplete="off"
          />
          <button type="submit" class="search-dialog-box__submit" aria-label="检索">
            <Search :size="20" :stroke-width="2.2" />
            <span>检索</span>
          </button>
        </form>

        <div class="search-dialog-box__hots">
          <span class="search-dialog-box__hots-label">常用关键词：</span>
          <button
            v-for="word in hotKeywords"
            :key="word"
            type="button"
            class="search-dialog-box__hot-tag"
            @click="query = word"
          >
            {{ word }}
          </button>
        </div>

        <div v-if="query.trim()" class="search-dialog-box__results">
          <p class="search-dialog-box__count" role="status">
            共找到 <strong>{{ results.length }}</strong> 条匹配结果
          </p>
          <ul v-if="results.length > 0" class="search-dialog-box__list">
            <li v-for="item in results.slice(0, 12)" :key="item.id">
              <PortalLink
                class="search-dialog-box__result-link"
                :target-type="item.targetType"
                :local-route="item.localRoute"
                :source-url="item.sourceUrl"
                @click="emit('close')"
              >
                <span class="search-dialog-box__result-group">{{ item.group }}</span>
                <span class="search-dialog-box__result-title">{{ item.title }}</span>
                <ExternalLink v-if="item.targetType !== 'local'" :size="14" class="search-dialog-box__result-icon" />
                <ArrowRight v-else :size="14" class="search-dialog-box__result-icon" />
              </PortalLink>
            </li>
          </ul>
          <p v-else class="search-dialog-box__empty">
            本地演示原型未检索到匹配条目，请尝试更换关键词或前往兰州大学教务处官网检索。
          </p>
        </div>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.search-dialog-box {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  opacity: 0;
  visibility: hidden;
  transition: opacity .3s ease, visibility .3s, display .3s allow-discrete, overlay .3s allow-discrete;
}
.search-dialog-box::backdrop { background: transparent; }
:global(html:has(.search-dialog-box[open])) { overflow: hidden; }

.search-dialog-box.is-open {
  transition-property: opacity, display, overlay;
  opacity: 1;
  visibility: visible;
}

.search-dialog-box__backdrop {
  position: absolute;
  inset: 0 0 auto 0;
  height: 0;
  background: rgba(5, 22, 44, 0.86);
  backdrop-filter: blur(8px);
  transition: height .3s var(--ease-curtain);
}

.search-dialog-box.is-open .search-dialog-box__backdrop {
  height: 100%;
  transition-duration: .8s;
}

.search-dialog-box__close {
  position: absolute;
  top: 28px;
  right: 32px;
  z-index: 3;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: var(--text-inverse);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.6s ease, background-color 0.3s ease;
}

.search-dialog-box__close:hover {
  transform: rotate(180deg);
  background: var(--brand-primary);
}

.search-dialog-box__content {
  position: relative;
  z-index: 2;
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 76px 24px;
  pointer-events: none;
}

.search-dialog-box__inner {
  width: min(820px, 100%);
  pointer-events: auto;
  transform: translateY(32px);
  transition: transform 0.5s var(--ease-out);
}

.search-dialog-box.is-open .search-dialog-box__inner {
  transform: translateY(0);
}

@starting-style {
  .search-dialog-box.is-open { opacity: 0; }
  .search-dialog-box.is-open .search-dialog-box__backdrop { height: 0; }
  .search-dialog-box.is-open .search-dialog-box__inner { transform: translateY(32px); }
}

.search-dialog-box__eyebrow {
  color: var(--brand-gold-soft);
  font-size: 13px;
  letter-spacing: 0.08em;
  margin-bottom: 14px;
}

.search-dialog-box__form {
  display: flex;
  background: var(--surface-white);
  border-radius: 3px;
  overflow: hidden;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.32);
}

.search-dialog-box__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 62px;
  padding: 0 22px;
  font-size: 17px;
  color: var(--text-primary);
}

.search-dialog-box__submit {
  flex: 0 0 auto;
  min-width: 112px;
  height: 62px;
  padding: 0 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--brand-primary);
  color: var(--text-inverse);
  font-size: 16px;
  font-weight: 500;
  transition: background-color var(--dur-fast) ease;
}

.search-dialog-box__submit:hover {
  background: var(--brand-accent);
}

.search-dialog-box__hots {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.search-dialog-box__hot-tag {
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: var(--text-inverse);
  transition: background-color var(--dur-fast) ease, border-color var(--dur-fast) ease;
}

.search-dialog-box__hot-tag:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: var(--brand-gold-soft);
}

.search-dialog-box__results {
  margin-top: 20px;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 4px;
  padding: 16px 20px;
  max-height: 46vh;
  overflow-y: auto;
  color: var(--text-primary);
}

.search-dialog-box__count {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.search-dialog-box__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.search-dialog-box__result-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 3px;
  transition: background-color var(--dur-fast) ease;
}

.search-dialog-box__result-link:hover {
  background: var(--surface-paper);
}

.search-dialog-box__result-group {
  flex: 0 0 auto;
  font-size: 12px;
  padding: 2px 8px;
  background: rgba(0, 53, 107, 0.08);
  color: var(--brand-primary);
  border-radius: 2px;
}

.search-dialog-box__result-title {
  flex: 1 1 auto;
  font-size: 14px;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-dialog-box__result-icon {
  flex: 0 0 auto;
  color: var(--text-muted);
}

.search-dialog-box__empty {
  padding: 14px 0;
  color: var(--text-secondary);
  font-size: 14px;
}

@media (max-width: 640px) {
  .search-dialog-box__input {
    height: 50px;
    font-size: 15px;
    padding: 0 14px;
  }

  .search-dialog-box__submit {
    min-width: 80px;
    height: 50px;
    font-size: 14px;
  }
}
.search-dialog-box--home .search-dialog-box__inner {
  width: min(760px, 100%);
  padding: clamp(20px, 3.5vw, 52px);
  background: #fbf8f0;
  border-top: 4px solid #b69354;
  box-shadow: 0 20px 60px rgba(5,30,44,.24);
}
.search-dialog-box__title {
  margin-bottom: .75em;
  font: 600 clamp(26px, 3vw, 40px)/1.25 var(--font-serif);
  color: #123e57;
}
.search-dialog-box--home .search-dialog-box__form {
  border: 1px solid #b3c2c6;
  border-radius: 0;
  box-shadow: none;
}
.search-dialog-box--home .search-dialog-box__hots { color: #3e555e; }
.search-dialog-box--home .search-dialog-box__hot-tag { border-color: #c8cbc3; }
.search-dialog-box--home .search-dialog-box__hot-tag:hover { background: #ebe7d9; }
.search-dialog-box--home .search-dialog-box__results { padding-inline: 0; background: transparent; }
</style>
