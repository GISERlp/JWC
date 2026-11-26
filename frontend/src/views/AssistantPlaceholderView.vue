<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { useAssistantSlot } from '@/composables/useAssistantSlot';

const { config } = useAssistantSlot();
</script>

<template>
  <section class="assistant-slot page_container">
    <div class="assistant-slot__card">
      <span class="assistant-slot__badge">预留扩展接口 · V1 默认隐藏</span>
      <h1>兰州大学教务智能体接入位（架构预留）</h1>
      <p>
        本路由为后续接入教务智能体、知识库（RAG）与智能问答服务预留的无侵入扩展点。当前 V1 阶段
        <code>featureEnabled = {{ config.featureEnabled }}</code>，未启用后端接口或悬浮聊天气泡，不改变门户主视觉布局。
      </p>
      <RouterLink to="/" class="assistant-slot__back">返回教务门户首页</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.assistant-slot {
  padding: 160px 0 96px;
}

.assistant-slot__card {
  max-width: 760px;
  margin: 0 auto;
  padding: 40px;
  background: var(--surface-paper);
  border: 1px solid var(--border-subtle);
  border-top: 3px solid var(--brand-primary);
}

.assistant-slot__badge {
  display: inline-block;
  padding: 3px 10px;
  font-size: 12px;
  background: rgba(73, 60, 45, 0.1);
  color: var(--brand-primary);
  margin-bottom: 14px;
}

.assistant-slot__card h1 {
  font-family: var(--font-serif);
  font-size: 28px;
  color: var(--brand-primary);
  margin-bottom: 14px;
}

.assistant-slot__card p {
  color: var(--text-secondary);
  line-height: 1.8;
}

.assistant-slot__back {
  display: inline-block;
  margin-top: 24px;
  padding: 10px 22px;
  background: var(--brand-primary);
  color: var(--text-inverse);
  font-size: 14px;
}
</style>
