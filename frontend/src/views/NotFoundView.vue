<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="not-found page_container">
    <div class="not-found__card">
      <p class="not-found__code">404</p>
      <h1>未找到对应门户页面</h1>
      <p class="not-found__desc">您访问的页面路径不在当前兰州大学教务门户演示原型路由范围内，请返回首页或进入通知公告栏目。</p>
      <div class="not-found__actions">
        <RouterLink to="/" class="not-found__btn not-found__btn--primary">返回门户首页</RouterLink>
        <RouterLink to="/category/tongzhigonggao" class="not-found__btn">查看通知公告</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.not-found {
  padding: 160px 0 96px;
}

.not-found__card {
  max-width: 640px;
  margin: 0 auto;
  padding: 48px 36px;
  text-align: center;
  background: var(--surface-paper);
  border-top: 3px solid var(--brand-primary);
}

.not-found__code {
  font-family: var(--font-numeric);
  font-size: 64px;
  font-weight: 700;
  color: var(--brand-primary);
  line-height: 1;
}

.not-found__card h1 {
  margin-top: 14px;
  font-family: var(--font-serif);
  font-size: 26px;
  color: var(--text-primary);
}

.not-found__desc {
  margin-top: 12px;
  color: var(--text-secondary);
}

.not-found__actions {
  margin-top: 28px;
  display: flex;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
}

.not-found__btn {
  padding: 10px 22px;
  font-size: 14px;
  border: 1px solid var(--brand-primary);
  color: var(--brand-primary);
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.not-found__btn--primary {
  background: var(--brand-primary);
  color: var(--text-inverse);
}

.not-found__btn:hover {
  background: var(--brand-accent);
  border-color: var(--brand-accent);
  color: var(--text-inverse);
}
</style>
