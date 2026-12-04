<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  ChevronRight,
  ChevronDown,
  Minus,
  Plus,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Home
} from 'lucide-vue-next';
import KushuiRose from '@/components/common/KushuiRose.vue';
import PortalLink from '@/components/common/PortalLink.vue';
import { rememberDirectoryScroll } from '@/router/directory-scroll';
import categoriesData from '@/data/categories.json';
import navigationData from '@/data/navigation.json';
import servicesData from '@/data/services.json';
import noticesData from '@/data/notices.json';
import { newsItems, newsSourceLabel, verifiedNewsDate } from '@/data/teaching-news';
import specialColumnsData from '@/data/special-columns.json';
import teachingStyleData from '@/data/teaching-style.json';
import type {
  ArticleRecord,
  CategoryDefinition,
  NavItem,
  ServiceGroup,
  ShowcaseCard
} from '@/types/portal';

const route = useRoute();

const categories = categoriesData as CategoryDefinition[];
const navItems = navigationData as NavItem[];
const serviceGroups = servicesData as ServiceGroup[];
const notices = noticesData as ArticleRecord[];
const specialColumns = specialColumnsData as ShowcaseCard[];
const teachingStyles = teachingStyleData as ShowcaseCard[];

const PAGE_SIZE = 6;
const currentPage = ref(1);
const selectedTag = ref<string>('全部');
const mobileSidebarOpen = ref(false);

const slug = computed(() => String(route.params.slug || ''));
const highlightedSub = computed(() =>
  typeof route.query.sub === 'string' ? route.query.sub : ''
);

const category = computed(() => categories.find((c) => c.slug === slug.value) ?? null);
const isDirectory = computed(() => category.value?.viewMode === 'directory');

const sidebarToggle = ref<HTMLButtonElement | null>(null);
function onSidebarClick(event: MouseEvent) {
  if (!isDirectory.value || event.defaultPrevented || event.button !== 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!(link instanceof HTMLAnchorElement)) return;
  rememberDirectoryScroll(route.fullPath, link);
  if (mobileSidebarOpen.value) {
    mobileSidebarOpen.value = false;
    sidebarToggle.value?.focus({ preventScroll: true });
  }
}

watch(slug, () => {
  currentPage.value = 1;
  selectedTag.value = '全部';
  mobileSidebarOpen.value = false;
  if (category.value && typeof document !== 'undefined') {
    document.title = `${category.value.name} · 兰州大学教务处原型`;
  }
});

const groupMeta: Record<string, { title: string; en: string }> = {
  info: { title: '信息发布', en: 'INFORMATION' },
  nav: { title: '栏目导航', en: 'PORTAL COLUMNS' },
  services: { title: '师生服务', en: 'CAMPUS SERVICES' }
};

const currentGroupInfo = computed(() => {
  const gid = category.value?.sidebarGroupId ?? 'info';
  return groupMeta[gid] ?? groupMeta.info;
});

const siblingCategories = computed(() => {
  const gid = category.value?.sidebarGroupId ?? 'info';
  return categories.filter((c) => c.sidebarGroupId === gid);
});

const bannerImage = computed(() => {
  const gid = category.value?.sidebarGroupId;
  return gid === 'nav'
    ? '/assets/banners/banner-campus-courtyard.jpg'
    : '/assets/banners/banner-zhigongtang.jpg';
});

/* Article collections for notice / news modes */
const rawArticles = computed<ArticleRecord[]>(() => {
  if (!category.value) return [];
  if (category.value.viewMode === 'notice') return notices;
  if (category.value.viewMode === 'news') return newsItems;
  return [];
});

const availableTags = computed(() => {
  const tags = Array.from(new Set(rawArticles.value.map((a) => a.subCategoryTag)));
  return tags.length > 1 ? ['全部', ...tags] : [];
});

const filteredArticles = computed(() => {
  if (selectedTag.value === '全部') return rawArticles.value;
  return rawArticles.value.filter((a) => a.subCategoryTag === selectedTag.value);
});

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredArticles.value.length / PAGE_SIZE))
);

const pagedArticles = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredArticles.value.slice(start, start + PAGE_SIZE);
});

const pageNumbers = computed(() =>
  Array.from({ length: totalPages.value }, (_, i) => i + 1)
);

const setTag = (tag: string) => {
  selectedTag.value = tag;
  currentPage.value = 1;
};

const goPage = (p: number) => {
  if (p < 1 || p > totalPages.value) return;
  currentPage.value = p;
};

/* Directory entries for nav & service categories */
interface DirectoryEntry {
  id: string;
  title: string;
  description?: string;
  sourceUrl: string;
  targetType: 'official' | 'external' | 'local';
  localRoute?: string;
}

const directoryEntries = computed<DirectoryEntry[]>(() => {
  if (!category.value || category.value.viewMode !== 'directory') return [];
  const s = category.value.slug;

  const showcase = s === 'zhuantilanmu' ? specialColumns : s === 'jiaoxuefengcai' ? teachingStyles : null;
  if (showcase) {
    return showcase.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      sourceUrl: item.sourceUrl,
      targetType: item.targetType === 'external' ? 'external' : 'official'
    }));
  }

  const svcGroup = serviceGroups.find((g) => g.slug === s);
  if (svcGroup) {
    return svcGroup.items.map((item) => ({
      id: item.id,
      title: item.title,
      sourceUrl: item.sourceUrl,
      targetType: item.targetType === 'external' ? 'external' : 'official'
    }));
  }

  const navMatch = navItems.find((n) => n.id === s);
  if (navMatch && navMatch.children.length > 0) {
    return navMatch.children.map((ch) => ({
      id: ch.id,
      title: ch.name,
      sourceUrl: ch.sourceUrl,
      targetType: ch.targetType === 'external' ? 'external' : 'official'
    }));
  }

  /* Fallback for leaf nav categories like 支部建设 */
  const related: DirectoryEntry[] = [
    {
      id: `${s}-official`,
      title: `${category.value.name} · 教务处官方栏目页`,
      sourceUrl: category.value.sourceUrl,
      targetType: 'official'
    }
  ];

  if (s === 'zhibujianshe') {
    const partyArticle = newsItems.find((n) => n.subCategoryTag === '支部建设');
    if (partyArticle) {
      related.push({
        id: partyArticle.id,
        title: partyArticle.title,
        description: '来自 2026-11-25 首页观察基线的支部建设实景动态记录，点击查看详情导览。',
        sourceUrl: partyArticle.sourceUrl,
        targetType: 'local',
        localRoute: partyArticle.localRoute
      });
    }
  }

  return related;
});

const entryLabels: Record<DirectoryEntry['targetType'], string> = {
  official: '教务处官网',
  external: '外部网站',
  local: '本站文章'
};
</script>

<template>
  <div class="ny-page" :class="{ 'ny-page--news': category?.viewMode === 'news', 'ny-page--directory': isDirectory }">
    <!-- Top inner banner mirroring SDU .nybanner -->
    <section class="ny-banner" aria-label="栏目顶图">
      <img :src="bannerImage" alt="" class="ny-banner__img" aria-hidden="true" />
      <div class="ny-banner__scrim" aria-hidden="true" />
      <div class="page_container ny-banner__inner">
        <span class="ny-banner__eyebrow">LANZHOU UNIVERSITY · OFFICE OF ACADEMIC AFFAIRS</span>
        <p class="ny-banner__subtitle">{{ category ? category.englishName : 'Category Not Found' }}</p>
      </div>
    </section>

    <section class="ny-main">
      <div class="page_container ny-layout">
        <!-- Left Sidebar mirroring SDU .nyLeft (-1.35u overlap + .fenlei_t + .subNavs) -->
        <aside class="ny-left" aria-label="栏目侧边导航">
          <div class="ny-sidebar-head">
            <div class="ny-sidebar-head__text">
              <span class="ny-sidebar-head__en">{{ currentGroupInfo.en }}</span>
              <h2 class="ny-sidebar-head__title">{{ currentGroupInfo.title }}</h2>
            </div>
            <button
              type="button"
              class="ny-sidebar-head__toggle"
              ref="sidebarToggle"
              :aria-expanded="mobileSidebarOpen"
              :aria-controls="isDirectory ? 'directory-siblings' : undefined"
              :aria-label="isDirectory ? (mobileSidebarOpen ? '收起栏目导航' : '展开栏目导航') : '展开或收起栏目列表'"
              @click="mobileSidebarOpen = !mobileSidebarOpen"
            >
              <component :is="mobileSidebarOpen ? Minus : Plus" v-if="isDirectory" :size="19" aria-hidden="true" />
              <span v-else>切换栏目</span>
              <ChevronDown
                v-if="!isDirectory"
                :size="16"
                class="ny-sidebar-head__chevron"
                :class="{ 'is-open': mobileSidebarOpen }"
              />
            </button>
          </div>

          <nav :id="isDirectory ? 'directory-siblings' : undefined" class="ny-subnav" :class="{ 'is-open': mobileSidebarOpen }" aria-label="同组栏目列表" @click.capture="onSidebarClick">
            <div class="ny-subnav__contents">
              <ul class="ny-subnav__list">
                <li
                  v-for="item in siblingCategories"
                  :key="item.id"
                  class="ny-subnav__item"
                  :class="{ 'is-active': category?.slug === item.slug }"
                >
                  <RouterLink :to="`/category/${item.slug}`" class="ny-subnav__link">
                    <span>{{ item.name }}</span>
                    <ChevronRight class="ny-subnav__arrow" :size="15" aria-hidden="true" />
                  </RouterLink>
                </li>
              </ul>

              <div class="ny-subnav__switchers">
                <span class="ny-subnav__switch-label">快捷切换</span>
                <div class="ny-subnav__switch-links">
                  <RouterLink to="/category/tongzhigonggao">通知公告</RouterLink>
                  <RouterLink to="/category/jiaoxuexinwendongtai">教学新闻</RouterLink>
                  <RouterLink to="/category/xueshengfuwu">学生服务</RouterLink>
                  <RouterLink to="/category/jigoushezhi">机构设置</RouterLink>
                </div>
              </div>
            </div>
          </nav>
        </aside>

        <!-- Right Main Panel mirroring SDU .nyRight -->
        <div class="ny-right">
          <template v-if="category">
            <header class="ny-right__head">
              <nav class="ny-breadcrumb" aria-label="当前位置">
                <RouterLink to="/" class="ny-breadcrumb__home">
                  <Home :size="13" aria-hidden="true" />
                  <span>网站首页</span>
                </RouterLink>
                <ChevronRight :size="13" aria-hidden="true" />
                <span>{{ currentGroupInfo.title }}</span>
                <ChevronRight :size="13" aria-hidden="true" />
                <strong aria-current="page">{{ category.name }}</strong>
              </nav>

              <div class="ny-right__title-row">
                <div>
                  <h1 class="ny-right__title">{{ category.name }}</h1>
                  <p v-if="isDirectory" class="sr-only">
                    共 {{ directoryEntries.length }} {{ category.sidebarGroupId === 'services' ? '项服务' : slug === 'zhibujianshe' ? '个入口' : '个子栏目' }}
                  </p>
                  <p v-else class="ny-right__desc">{{ category.description }}</p>
                </div>

                <a
                  class="ny-official-btn"
                  :href="category.sourceUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{{ category.sourceUrl === 'https://jwc.lzu.edu.cn/' ? '教务处官网' : '访问兰大官方栏目' }}</span>
                  <ExternalLink :size="14" aria-hidden="true" />
                </a>
              </div>

              <!-- Optional subcategory filter chips for notice / news -->
              <div v-if="availableTags.length > 0" class="ny-filter-bar" role="group" aria-label="子分类筛选">
                <button
                  v-for="tag in availableTags"
                  :key="tag"
                  type="button"
                  class="ny-filter-chip"
                  :class="{ 'is-active': selectedTag === tag }"
                  :aria-pressed="selectedTag === tag"
                  @click="setTag(tag)"
                >
                  {{ tag }}
                </button>
              </div>
            </header>

            <!-- MODE 1: Notice list mirroring SDU .nynotice alternating rows -->
            <div v-if="category.viewMode === 'notice'" class="ny-content">
              <ul class="ny-notice-list">
                <li
                  v-for="(item, idx) in pagedArticles"
                  :key="item.id"
                  class="ny-notice-row"
                >
                  <RouterLink :to="item.localRoute" class="ny-notice-link" :title="item.title">
                    <div class="ny-notice-badge">
                      <span class="ny-notice-badge__num">
                        {{ String((currentPage - 1) * PAGE_SIZE + idx + 1).padStart(2, '0') }}
                      </span>
                      <span class="ny-notice-badge__tag">{{ item.subCategoryTag }}</span>
                    </div>
                    <div class="ny-notice-body">
                      <h2 class="ny-notice-title">{{ item.displayTitle }}</h2>
                      <div class="ny-notice-meta">
                        <span>发布日期未核实</span>
                        <span>采集基线：{{ item.capturedAt }}</span>
                        <span v-if="item.titleTruncated" class="ny-pill-warn">原首页节略标题</span>
                      </div>
                    </div>
                    <span class="ny-notice-action" aria-hidden="true">
                      <FileText :size="16" />
                      <span>导览</span>
                    </span>
                  </RouterLink>
                </li>
              </ul>
            </div>

            <div v-else-if="category.viewMode === 'news'" class="ny-content">
              <p class="ny-news-count" aria-live="polite">
                共 {{ filteredArticles.length }} 条新闻<span v-if="totalPages > 1"> · 第 {{ currentPage }} 页</span>
              </p>
              <ul class="ny-news-list">
                <li v-for="item in pagedArticles" :key="item.id" class="ny-news-row">
                  <RouterLink :to="item.localRoute" class="ny-news-link">
                    <div v-if="item.image" class="ny-news-thumb">
                      <img :src="item.image" alt="" loading="lazy" />
                    </div>
                    <div class="ny-news-body">
                      <div class="ny-news-meta">
                        <span class="ny-news-tag">{{ item.subCategoryTag }}</span>
                        <time v-if="verifiedNewsDate(item)" :datetime="item.publishedAt ?? undefined">
                          {{ item.publishedAt }}
                        </time>
                      </div>
                      <h2 class="ny-news-title">{{ item.displayTitle }}</h2>
                      <p v-if="item.summary" class="ny-news-summary">{{ item.summary }}</p>
                      <p class="ny-news-source">{{ newsSourceLabel(item.sourceUrl) }}</p>
                    </div>
                    <ChevronRight class="ny-news-arrow" :size="20" aria-hidden="true" />
                  </RouterLink>
                </li>
              </ul>
            </div>

            <!-- Directory mode for navigation and service groups -->
            <div v-else class="ny-content">
              <ul class="ny-directory-rows" :aria-label="category.name">
                <li v-for="entry in directoryEntries" :key="entry.id">
                  <PortalLink
                    class="ny-dir-card ny-directory-row kushui-rose-link"
                    :class="{ 'is-highlighted': highlightedSub === entry.title }"
                    :target-type="entry.targetType"
                    :local-route="entry.localRoute"
                    :source-url="entry.sourceUrl"
                  >
                    <KushuiRose class="ny-directory-flower" />
                    <span class="ny-directory-row__body">
                      <span class="ny-dir-card__title">{{ entry.title }}</span>
                      <span v-if="entry.description" class="ny-directory-row__note">{{ entry.description }}</span>
                    </span>
                    <span :class="entry.targetType === 'official' ? 'sr-only' : 'ny-directory-row__source'">
                      {{ entryLabels[entry.targetType] }}
                    </span>
                    <span v-if="entry.targetType !== 'local'" class="sr-only">（新窗口打开）</span>
                    <component :is="entry.targetType === 'local' ? ChevronRight : ArrowUpRight" :size="17" aria-hidden="true" />
                  </PortalLink>
                </li>
              </ul>
            </div>

            <!-- Pagination bar mirroring SDU .pb_sys_common -->
            <nav
              v-if="category.viewMode !== 'directory' && totalPages > 1"
              class="ny-pagination"
              aria-label="分页导航"
            >
              <span v-if="category.viewMode !== 'news'" class="ny-pagination__info">
                共 {{ filteredArticles.length }} 条 · 第 {{ currentPage }} / {{ totalPages }} 页
              </span>
              <div class="ny-pagination__controls">
                <button
                  type="button"
                  class="ny-page-btn"
                  :disabled="currentPage === 1"
                  @click="goPage(1)"
                >
                  首页
                </button>
                <button
                  type="button"
                  class="ny-page-btn"
                  :disabled="currentPage === 1"
                  @click="goPage(currentPage - 1)"
                >
                  上页
                </button>
                <button
                  v-for="num in pageNumbers"
                  :key="num"
                  type="button"
                  class="ny-page-btn"
                  :class="{ 'is-active': num === currentPage }"
                  :aria-current="num === currentPage ? 'page' : undefined"
                  @click="goPage(num)"
                >
                  {{ num }}
                </button>
                <button
                  type="button"
                  class="ny-page-btn"
                  :disabled="currentPage === totalPages"
                  @click="goPage(currentPage + 1)"
                >
                  下页
                </button>
                <button
                  type="button"
                  class="ny-page-btn"
                  :disabled="currentPage === totalPages"
                  @click="goPage(totalPages)"
                >
                  尾页
                </button>
              </div>
            </nav>
          </template>

          <div v-else class="ny-empty">
            <h1>未找到对应栏目</h1>
            <p>您访问的栏目标识（{{ slug }}）不在当前原型目录中。</p>
            <div class="ny-empty__actions">
              <RouterLink to="/category/tongzhigonggao" class="ny-official-btn">浏览通知公告</RouterLink>
              <RouterLink to="/" class="ny-secondary-btn">返回网站首页</RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ny-page {
  overflow-x: clip;
  background: var(--surface-white);
}

.ny-banner {
  position: relative;
  width: 100%;
  height: calc(3.4 * var(--u));
  min-height: 230px;
  max-height: 360px;
  overflow: hidden;
  background: var(--brand-primary-deep);
  display: flex;
  align-items: flex-end;
}

.ny-banner__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 42%;
}

.ny-banner__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(4, 22, 46, 0.8) 0%,
    rgba(4, 22, 46, 0.48) 52%,
    rgba(4, 22, 46, 0.78) 100%
  );
}

.ny-banner__inner {
  position: relative;
  z-index: 2;
  padding-bottom: calc(0.42 * var(--u));
  text-align: right;
  color: var(--text-inverse);
}

.ny-banner__eyebrow {
  display: block;
  font-family: var(--font-numeric);
  font-size: 11.5px;
  letter-spacing: 0.2em;
  color: var(--brand-gold-soft);
}

.ny-banner__subtitle {
  margin-top: 4px;
  font-family: var(--font-numeric);
  font-size: max(18px, calc(0.26 * var(--u)));
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.88);
}

.ny-main {
  padding-bottom: calc(0.7 * var(--u));
}

.ny-layout {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: calc(0.45 * var(--u));
}

/* Left sidebar overlapping banner mirroring SDU .nyLeft */
.ny-left {
  position: relative;
  z-index: 6;
  flex: 0 0 22%;
  min-width: 240px;
  margin-top: calc(-1.3 * var(--u));
}

.ny-sidebar-head {
  position: relative;
  min-height: calc(1.3 * var(--u));
  padding: 24px 24px 20px;
  background: linear-gradient(145deg, var(--brand-primary) 0%, var(--brand-primary-deep) 100%);
  color: var(--text-inverse);
  border-top: 3px solid var(--brand-gold);
  box-shadow: 0 12px 26px rgba(0, 22, 48, 0.2);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.ny-sidebar-head__en {
  display: block;
  font-family: var(--font-numeric);
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--brand-gold-soft);
}

.ny-sidebar-head__title {
  margin-top: 4px;
  font-family: var(--font-serif);
  font-size: max(22px, calc(0.28 * var(--u)));
  font-weight: 700;
  letter-spacing: 0.06em;
}

.ny-sidebar-head__toggle {
  display: none;
}

.ny-subnav {
  background: var(--surface-paper);
  border: 1px solid var(--border-subtle);
  border-top: 0;
  padding: 10px 0 16px;
}

.ny-subnav__item {
  position: relative;
}

.ny-subnav__link {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 22px;
  font-size: 15px;
  color: var(--text-primary);
  border-bottom: 1px solid rgba(0, 0, 0, 0.045);
  transition:
    background-color var(--dur-fast) ease,
    color var(--dur-fast) ease,
    padding-left var(--dur-fast) ease;
}

.ny-subnav__link::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--brand-primary);
  transform: scaleY(0);
  transition: transform var(--dur-fast) ease;
}

.ny-subnav__item.is-active .ny-subnav__link,
.ny-subnav__link:hover {
  background: var(--surface-white);
  color: var(--brand-primary);
  font-weight: 600;
  padding-left: 26px;
  box-shadow: 0 4px 14px rgba(0, 26, 56, 0.06);
}

.ny-subnav__item.is-active .ny-subnav__link::before,
.ny-subnav__link:hover::before {
  transform: scaleY(1);
}

.ny-subnav__arrow {
  opacity: 0.45;
  transition: transform var(--dur-fast) ease, opacity var(--dur-fast) ease;
}

.ny-subnav__item.is-active .ny-subnav__arrow,
.ny-subnav__link:hover .ny-subnav__arrow {
  opacity: 1;
  transform: translateX(3px);
}

.ny-subnav__switchers {
  margin-top: 14px;
  padding: 14px 20px 4px;
  border-top: 1px dashed var(--border-subtle);
}

.ny-subnav__switch-label {
  display: block;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 10px;
}

.ny-subnav__switch-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ny-subnav__switch-links a {
  padding: 4px 10px;
  font-size: 12.5px;
  background: var(--surface-white);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: border-color var(--dur-fast) ease, color var(--dur-fast) ease;
}

.ny-subnav__switch-links a:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
}

/* Right main area */
.ny-right {
  flex: 1 1 auto;
  min-width: 0;
  padding-top: calc(0.32 * var(--u));
}

.ny-right__head {
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-subtle);
}

.ny-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 13px;
  color: var(--text-muted);
}

.ny-breadcrumb__home {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-secondary);
}

.ny-breadcrumb__home:hover {
  color: var(--brand-primary);
}

.ny-breadcrumb strong {
  color: var(--brand-primary);
  font-weight: 600;
}

.ny-right__title-row {
  margin-top: 14px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.ny-right__title {
  font-family: var(--font-serif);
  font-size: max(26px, calc(0.34 * var(--u)));
  font-weight: 700;
  color: var(--brand-primary);
  line-height: 1.25;
}

.ny-right__desc {
  margin-top: 8px;
  font-size: 14px;
  color: var(--text-secondary);
  max-width: 720px;
}

.ny-official-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-inverse);
  background: var(--brand-primary);
  border-radius: 3px;
  transition: background-color var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.ny-official-btn:hover {
  background: var(--brand-accent);
  transform: translateY(-1px);
}

.ny-secondary-btn {
  display: inline-flex;
  align-items: center;
  padding: 9px 18px;
  font-size: 13.5px;
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  border-radius: 3px;
}

.ny-filter-bar {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ny-filter-chip {
  padding: 5px 13px;
  font-size: 13px;
  border-radius: 2px;
  border: 1px solid var(--border-subtle);
  background: var(--surface-paper);
  color: var(--text-secondary);
  transition: all var(--dur-fast) ease;
}

.ny-filter-chip:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
}

.ny-filter-chip.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: var(--text-inverse);
}

.ny-content {
  margin-top: 22px;
}

/* Mode 1: SDU .nynotice alternating rows */
.ny-notice-list {
  border-top: 2px solid var(--brand-primary);
}

.ny-notice-row {
  background: var(--surface-white);
  border-bottom: 1px solid var(--border-subtle);
}

.ny-notice-row:nth-child(odd) {
  background: var(--surface-paper);
}

.ny-notice-link {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 20px;
  transition: background-color var(--dur-fast) ease;
}

.ny-notice-link:hover {
  background: #edf3fa;
}

.ny-notice-badge {
  flex: 0 0 92px;
  padding: 10px 8px;
  text-align: center;
  background: var(--surface-white);
  border: 1px solid rgba(var(--brand-primary-rgb), 0.16);
  border-radius: 3px;
  transition: background-color var(--dur-fast) ease, color var(--dur-fast) ease, border-color var(--dur-fast) ease;
}

.ny-notice-badge__num {
  display: block;
  font-family: var(--font-numeric);
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--brand-primary);
}

.ny-notice-badge__tag {
  display: block;
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--text-secondary);
}

.ny-notice-link:hover .ny-notice-badge {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
}

.ny-notice-link:hover .ny-notice-badge__num,
.ny-notice-link:hover .ny-notice-badge__tag {
  color: var(--text-inverse);
}

.ny-notice-body {
  flex: 1 1 auto;
  min-width: 0;
  padding-left: 18px;
  border-left: 1px solid rgba(0, 0, 0, 0.08);
}

.ny-notice-title {
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--text-primary);
  transition: color var(--dur-fast) ease;
}

.ny-notice-link:hover .ny-notice-title {
  color: var(--brand-primary);
}

.ny-notice-meta {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.ny-pill-warn {
  padding: 1px 7px;
  font-size: 11px;
  border-radius: 2px;
  background: #fdf3e1;
  color: #8f5b10;
}

.ny-notice-action {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  font-weight: 600;
  color: var(--brand-primary);
  opacity: 0.72;
  transition: opacity var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.ny-notice-link:hover .ny-notice-action {
  opacity: 1;
  transform: translateX(3px);
}

/* Teaching news */
.ny-page--news .ny-banner__scrim {
  background: rgb(7 36 71 / 64%);
}

.ny-page--news .ny-sidebar-head {
  background: var(--brand-primary);
}

.ny-page--news .ny-right__head {
  border-bottom: 1px solid var(--border-line);
}

.ny-news-count {
  margin: 0 0 10px;
  color: var(--text-secondary);
  font-size: 13px;
}

.ny-news-link {
  display: flex;
  align-items: center;
  gap: clamp(13px, 2vw, 26px);
  min-height: 115px;
  padding: 17px 10px 17px 0;
  background: var(--surface-white);
  border-bottom: 1px solid var(--border-line);
  transition: background-color var(--dur-fast) ease;
}

.ny-news-link:is(:hover, :focus-visible) {
  background: #f2f6fa;
}

.ny-news-link:focus-visible {
  outline: 2px solid var(--brand-primary);
  outline-offset: 2px;
}

.ny-news-thumb {
  flex: 0 0 clamp(145px, 15vw, 215px);
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--surface-paper);
}

.ny-news-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--dur-base) var(--ease-out);
}

.ny-news-link:is(:hover, :focus-visible) .ny-news-thumb img {
  transform: scale(1.05);
}

.ny-news-body {
  flex: 1 1 auto;
  min-width: 0;
}

.ny-news-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  color: var(--text-secondary);
  font-size: 12px;
}

.ny-news-tag {
  color: var(--brand-primary);
  font-weight: 650;
}

.ny-news-title {
  margin-top: 4px;
  font-size: clamp(16px, 1.5vw, 22px);
  font-weight: 650;
  line-height: 1.5;
  color: var(--brand-primary-deep);
  overflow-wrap: anywhere;
}

.ny-news-source,
.ny-news-summary {
  margin-top: 6px;
  font-size: 13px;
  color: var(--text-secondary);
}

.ny-news-arrow {
  flex: 0 0 auto;
  color: var(--brand-primary);
  transition: transform var(--dur-fast) var(--ease-out);
}

.ny-news-link:is(:hover, :focus-visible) .ny-news-arrow {
  transform: translateX(3px);
}

@media (prefers-reduced-motion: reduce) {
  .ny-news-link, .ny-news-thumb img, .ny-news-arrow { transition: none; }
  .ny-news-link:is(:hover, :focus-visible) .ny-news-thumb img,
  .ny-news-link:is(:hover, :focus-visible) .ny-news-arrow { transform: none; }
}

/* Shared list treatment for the selected navigation and service directories. */
.ny-page--directory .ny-banner {
  height: auto;
  aspect-ratio: 16 / 5;
  min-height: 0;
  max-height: none;
}
.ny-page--directory .ny-banner__inner { display: none; }

.ny-page--directory .ny-right__head {
  border-bottom: 2px solid var(--brand-primary);
  padding-bottom: 16px;
}

.ny-page--directory .ny-content { padding-top: 0; margin-top: 0; }

.ny-page--directory .ny-official-btn {
  padding: 8px 0 8px 10px;
  background: transparent;
  color: var(--brand-primary);
}

.ny-directory-rows { margin: 0; padding: 0; list-style: none; }

.ny-directory-row {
  position: relative;
  display: flex;
  min-height: 57px;
  flex-direction: row;
  align-items: center;
  gap: 16px;
  padding: 12px 15px 12px 64px;
  border: 0;
  border-bottom: 1px solid #d8e4ec;
  color: #173854;
  background: linear-gradient(white, white) left center / 0% 100% no-repeat #f9fcfd;
  transition: background-size 500ms var(--ease-out), color var(--dur-fast) ease;
}

.ny-directory-row__body { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.ny-directory-row__source,
.ny-directory-row__note { font-size: 13px; line-height: 1.5; color: var(--text-secondary); }
.ny-directory-row__source { flex: none; }
.ny-directory-row__note { display: block; margin-top: 3px; }

.ny-directory-row .ny-dir-card__title {
  margin: 0;
  font: 500 clamp(16px, 1.2vw, 19px)/1.55 var(--font-sans);
}

.ny-directory-row svg {
  flex: none;
  color: #235889;
}

.ny-directory-row:is(:hover, :focus-visible, .is-highlighted) {
  color: var(--brand-primary);
  background-size: 100% 100%;
  box-shadow: inset 3px 0 var(--brand-primary);
  transform: none;
}

.ny-directory-row:focus-visible { outline: 2px solid var(--brand-primary); outline-offset: -2px; }

@media (max-width: 640px) {
  .ny-page--directory .ny-right__title-row { align-items: center; gap: 4px 12px; }
  .ny-page--directory .ny-official-btn { font-size: 12px; min-height: 44px; }
  .ny-directory-row { min-height: 49px; gap: 9px; padding: 10px 8px 10px 44px; }
}

@media (prefers-reduced-motion: reduce) {
  .ny-directory-row { transition: none; }
}

.ny-subnav__contents { display: contents; }

.ny-page--directory .ny-subnav { background: white; }
.ny-page--directory .ny-subnav__switch-links a {
  padding: 5px 2px;
  border: 0;
  background: transparent;
  color: var(--brand-primary);
}
.ny-page--directory .ny-subnav__switch-links a:is(:hover, :focus-visible) { text-decoration: underline; }

@media (min-width: 1025px) {
  .ny-page--directory .ny-layout { position: relative; gap: 6%; }
  .ny-page--directory .ny-left {
    flex-basis: 20%;
    min-width: 180px;
    margin-top: 0;
  }

  /* Anchor the heading to the photo edge; only the menu occupies the sidebar below. */
  .ny-page--directory .ny-sidebar-head {
    --directory-rule-width: clamp(88px, 8.4vw, 132px);
    position: absolute;
    inset: auto 0 100%;
    min-height: 0;
    padding: 0 0 14px;
    border: 0;
    background: transparent;
    box-shadow: none;
    color: #fff;
    text-shadow: 0 1px 3px #152c3a;
  }
  .ny-page--directory .ny-sidebar-head::before,
  .ny-page--directory .ny-sidebar-head::after {
    content: '';
    position: absolute;
    pointer-events: none;
  }

  .ny-page--directory .ny-sidebar-head::before {
    left: 0;
    bottom: 5px;
    width: var(--directory-rule-width);
    height: 2px;
    background: linear-gradient(90deg, #e3f2ff, #aacde4 54%, transparent);
  }

  .ny-page--directory .ny-sidebar-head::after {
    left: calc(var(--directory-rule-width) - 24px);
    bottom: 1px;
    width: 53px;
    height: 11px;
    background:
      radial-gradient(circle at 3px 6px, #c1e0f2 1px, transparent 2px),
      radial-gradient(circle at 12px 5px, #d9eefa 1.6px, transparent 2.6px),
      radial-gradient(circle at 22px 8px, #aecfe6 1px, transparent 1.8px),
      radial-gradient(circle at 28px 2.5px, #b3d5ec 1.2px, transparent 2.3px),
      radial-gradient(circle at 39px 5px, #c5e2f2 0.7px, transparent 1.9px),
      radial-gradient(circle at 48px 3px, #9dbed5 0.5px, transparent 1.4px);
    filter: blur(.3px);
  }

  .ny-page--directory .ny-sidebar-head__en {
    color: #f7f4ea;
    font-size: 12px;
    letter-spacing: .12em;
  }

  .ny-page--directory .ny-subnav {
    padding-top: 0;
    background: white;
    border: 0;
  }
  .ny-page--directory .ny-subnav__item.is-active .ny-subnav__link,
  .ny-page--directory .ny-subnav__link:hover {
    box-shadow: none;
  }
  .ny-page--directory .ny-breadcrumb {
    position: absolute;
    bottom: calc(100% + 14px);
    right: 0;
    color: white;
    text-shadow: 0 1px 3px #152c3a;
  }
  .ny-page--directory .ny-breadcrumb__home,
  .ny-page--directory .ny-breadcrumb strong { color: inherit; }
  .ny-page--directory .ny-breadcrumb__home:hover { text-decoration: underline; }
  .ny-page--directory .ny-right__title-row { margin-top: 0; }
}

@media (max-width: 1024px) {
  .ny-page--directory .ny-left { margin-top: 0; }
  .ny-page--directory .ny-sidebar-head {
    position: relative;
    min-height: 47px;
    padding: 0 14px;
    color: var(--brand-primary-deep);
    background: transparent;
    border: 0;
    border-bottom: 1px solid var(--border-line);
    box-shadow: none;
  }
  .ny-page--directory .ny-sidebar-head__en { display: none; }
  .ny-page--directory .ny-sidebar-head__title { margin: 0; font-size: 17px; }
  .ny-page--directory .ny-sidebar-head__toggle {
    position: absolute;
    inset: 0;
    width: 100%;
    min-height: 44px;
    justify-content: flex-end;
    padding-inline: 14px;
    color: inherit;
    background: transparent;
  }
  .ny-page--directory .ny-sidebar-head__toggle:focus-visible {
    outline: 2px solid var(--brand-primary);
    outline-offset: -2px;
  }

  .ny-page--directory .ny-subnav {
    display: grid;
    grid-template-rows: 0fr;
    visibility: hidden;
    padding: 0;
    border: none;
    transition: grid-template-rows 400ms ease, visibility 0s 400ms;
  }
  .ny-page--directory .ny-subnav.is-open {
    display: grid;
    grid-template-rows: 1fr;
    visibility: visible;
    transition-delay: 0s;
  }
  .ny-page--directory .ny-subnav__contents {
    display: block;
    min-height: 0;
    overflow: hidden;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ny-page--directory .ny-subnav { transition: none; }
}

/* Pagination mirroring SDU .pb_sys_common */
.ny-pagination {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
}

.ny-pagination__info {
  font-size: 13px;
  color: var(--text-secondary);
}

.ny-pagination__controls {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.ny-page-btn {
  min-width: 36px;
  height: 36px;
  padding: 0 12px;
  font-size: 13.5px;
  border: 1px solid var(--border-subtle);
  background: var(--surface-white);
  color: var(--text-primary);
  transition: all var(--dur-fast) ease;
}

.ny-page-btn:hover:not(:disabled) {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
}

.ny-page-btn.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: var(--text-inverse);
  font-weight: 600;
}

.ny-page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ny-empty {
  padding: 48px 24px;
  text-align: center;
  background: var(--surface-paper);
  border: 1px solid var(--border-subtle);
}

.ny-empty h1 {
  font-family: var(--font-serif);
  font-size: 24px;
  color: var(--brand-primary);
}

.ny-empty p {
  margin-top: 10px;
  color: var(--text-secondary);
}

.ny-empty__actions {
  margin-top: 22px;
  display: inline-flex;
  gap: 12px;
}

@media (max-width: 1024px) {
  .ny-banner {
    height: 175px;
    min-height: 175px;
  }

  .ny-banner__inner {
    padding-bottom: 18px;
    text-align: left;
  }

  .ny-layout {
    flex-direction: column;
    gap: 20px;
  }

  .ny-left {
    width: 100%;
    flex: none;
    min-width: 0;
    margin-top: 16px;
  }

  .ny-sidebar-head {
    min-height: auto;
    padding: 16px 18px;
    align-items: center;
  }

  .ny-sidebar-head__toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    font-size: 13px;
    color: var(--text-inverse);
    background: rgba(255, 255, 255, 0.14);
    border-radius: 3px;
  }

  .ny-sidebar-head__chevron {
    transition: transform var(--dur-fast) ease;
  }

  .ny-sidebar-head__chevron.is-open {
    transform: rotate(180deg);
  }

  .ny-subnav {
    display: none;
  }

  .ny-subnav.is-open {
    display: block;
  }

  .ny-right {
    width: 100%;
    padding-top: 4px;
  }

}

@media (max-width: 640px) {
  .ny-notice-link {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 14px;
  }

  .ny-notice-badge {
    flex: none;
    width: auto;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 5px 12px;
  }

  .ny-notice-badge__num {
    font-size: 15px;
  }

  .ny-notice-badge__tag {
    margin-top: 0;
  }

  .ny-notice-body {
    padding-left: 0;
    border-left: 0;
  }

  .ny-notice-action {
    display: none;
  }

  .ny-news-link {
    min-height: 94px;
    gap: 12px;
    padding-right: 0;
  }

  .ny-news-thumb {
    flex-basis: clamp(64px, 24vw, 125px);
  }
}
</style>
