<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Newspaper,
  FolderKanban,
  Home,
  Paperclip,
  CalendarDays
} from 'lucide-vue-next';
import PortalLink from '@/components/common/PortalLink.vue';
import categoriesData from '@/data/categories.json';
import navigationData from '@/data/navigation.json';
import servicesData from '@/data/services.json';
import noticesData from '@/data/notices.json';
import newsData from '@/data/news.json';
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
const newsItems = (newsData as { items: ArticleRecord[] }).items;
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

/** 官方原文页核实到的附件数量 */
const fileCount = (item: ArticleRecord) => item.attachments?.length ?? 0;

/** 子分类筛选芯片上的条目计数 */
const tagCount = (tag: string) =>
  tag === '全部'
    ? rawArticles.value.length
    : rawArticles.value.filter((a) => a.subCategoryTag === tag).length;

/* Directory entries for nav & service categories */
interface DirectoryEntry {
  id: string;
  title: string;
  description: string;
  sourceUrl: string;
  targetType: 'official' | 'external' | 'local';
  localRoute?: string;
  badge: string;
}

const directoryEntries = computed<DirectoryEntry[]>(() => {
  if (!category.value || category.value.viewMode !== 'directory') return [];
  const s = category.value.slug;

  if (s === 'zhuantilanmu') {
    return specialColumns.map((sc) => ({
      id: sc.id,
      title: sc.title,
      description: sc.description,
      sourceUrl: sc.sourceUrl,
      targetType: sc.targetType === 'external' ? 'external' : 'official',
      badge: sc.tag
    }));
  }

  if (s === 'jiaoxuefengcai') {
    return teachingStyles.map((ts) => ({
      id: ts.id,
      title: ts.title,
      description: ts.description,
      sourceUrl: ts.sourceUrl,
      targetType: ts.targetType === 'external' ? 'external' : 'official',
      badge: ts.tag
    }));
  }

  const svcGroup = serviceGroups.find((g) => g.slug === s);
  if (svcGroup) {
    return svcGroup.items.map((item, idx) => ({
      id: item.id,
      title: item.title,
      description: `兰州大学教务处「${svcGroup.name}」已核实业务办事入口。`,
      sourceUrl: item.sourceUrl,
      targetType: item.targetType === 'external' ? 'external' : 'official',
      badge: `入口 ${String(idx + 1).padStart(2, '0')}`
    }));
  }

  const navMatch = navItems.find((n) => n.id === s);
  if (navMatch && navMatch.children.length > 0) {
    return navMatch.children.map((ch, idx) => ({
      id: ch.id,
      title: ch.name,
      description: `直链兰州大学教务处「${navMatch.name} / ${ch.name}」官方栏目页面。`,
      sourceUrl: ch.sourceUrl,
      targetType: ch.targetType === 'external' ? 'external' : 'official',
      badge: `子栏目 ${String(idx + 1).padStart(2, '0')}`
    }));
  }

  /* Fallback for leaf nav categories like 支部建设 */
  const related: DirectoryEntry[] = [
    {
      id: `${s}-official`,
      title: `${category.value.name} · 教务处官方栏目页`,
      description: `当前首页基线未展开更多二级子栏目，可直接跳转兰州大学教务处「${category.value.name}」官方栏目查阅。`,
      sourceUrl: category.value.sourceUrl,
      targetType: 'official',
      badge: '官方栏目'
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
        localRoute: partyArticle.localRoute,
        badge: '关联动态'
      });
    }
  }

  return related;
});

const hostnameOf = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return 'jwc.lzu.edu.cn';
  }
};
</script>

<template>
  <div class="ny-page">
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
              :aria-expanded="mobileSidebarOpen"
              aria-label="展开或收起栏目列表"
              @click="mobileSidebarOpen = !mobileSidebarOpen"
            >
              <span>切换栏目</span>
              <ChevronDown
                :size="16"
                class="ny-sidebar-head__chevron"
                :class="{ 'is-open': mobileSidebarOpen }"
              />
            </button>
          </div>

          <nav class="ny-subnav" :class="{ 'is-open': mobileSidebarOpen }" aria-label="同组栏目列表">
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
                  <p class="ny-right__desc">{{ category.description }}</p>
                </div>

                <a
                  class="ny-official-btn"
                  :href="category.sourceUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>访问兰大官方栏目</span>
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
                  @click="setTag(tag)"
                >
                  <span>{{ tag }}</span>
                  <span class="ny-filter-chip__count">{{ tagCount(tag) }}</span>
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
                        <span
                          v-if="item.dateStatus === 'VERIFIED' && item.publishedAt"
                          class="ny-notice-date"
                          :title="`发布日期（官方原文页核实）：${item.publishedAt}`"
                        >
                          <CalendarDays :size="13" aria-hidden="true" />
                          {{ item.publishedAt }}
                        </span>
                        <span v-else class="ny-notice-date is-unverified">发布日期未核实</span>

                        <span v-if="fileCount(item) > 0" class="ny-notice-files">
                          <Paperclip :size="12" aria-hidden="true" />
                          {{ fileCount(item) }} 个附件
                        </span>

                        <span
                          v-if="item.listTitle"
                          class="ny-pill-ok"
                          title="原首页列表中的标题被原站用省略号截断，此处已按官方原文页补全"
                        >
                          标题已按原文补全
                        </span>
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

            <!-- MODE 2: News list mirroring SDU .nynews thumbnail + text rows -->
            <div v-else-if="category.viewMode === 'news'" class="ny-content">
              <ul class="ny-news-list">
                <li v-for="item in pagedArticles" :key="item.id" class="ny-news-row">
                  <RouterLink :to="item.localRoute" class="ny-news-link" :title="item.title">
                    <div class="ny-news-thumb">
                      <img v-if="item.image" :src="item.image" :alt="item.title" loading="lazy" />
                      <div v-else class="ny-news-thumb__placeholder" aria-hidden="true">
                        <Newspaper :size="26" :stroke-width="1.5" />
                        <span>{{ item.subCategoryTag }}</span>
                      </div>
                    </div>
                    <div class="ny-news-body">
                      <div class="ny-news-meta">
                        <span class="ny-news-tag">{{ item.subCategoryTag }}</span>
                        <span class="ny-news-date">发布日期未核实 · 基线 {{ item.capturedAt }}</span>
                        <span v-if="item.titleTruncated" class="ny-pill-warn">原首页节略标题</span>
                      </div>
                      <h2 class="ny-news-title">{{ item.displayTitle }}</h2>
                      <p class="ny-news-hint">
                        来源域名：{{ hostnameOf(item.sourceUrl) }} · 点击进入详情导览卡片并可跳转官方原文
                      </p>
                    </div>
                    <ArrowUpRight class="ny-news-arrow" :size="18" aria-hidden="true" />
                  </RouterLink>
                </li>
              </ul>
            </div>

            <!-- MODE 3: Directory grid for nav columns & service halls -->
            <div v-else class="ny-content">
              <div class="ny-directory-grid">
                <PortalLink
                  v-for="entry in directoryEntries"
                  :key="entry.id"
                  class="ny-dir-card"
                  :class="{ 'is-highlighted': highlightedSub && entry.title === highlightedSub }"
                  :target-type="entry.targetType"
                  :local-route="entry.localRoute"
                  :source-url="entry.sourceUrl"
                >
                  <div class="ny-dir-card__top">
                    <span class="ny-dir-card__badge">
                      <FolderKanban :size="13" aria-hidden="true" />
                      {{ entry.badge }}
                    </span>
                    <ArrowUpRight class="ny-dir-card__ext" :size="16" aria-hidden="true" />
                  </div>
                  <h2 class="ny-dir-card__title">{{ entry.title }}</h2>
                  <p class="ny-dir-card__desc">{{ entry.description }}</p>
                  <span class="ny-dir-card__host">{{ hostnameOf(entry.sourceUrl) }}</span>
                </PortalLink>
              </div>
            </div>

            <!-- Pagination bar mirroring SDU .pb_sys_common -->
            <nav
              v-if="category.viewMode !== 'directory' && totalPages > 1"
              class="ny-pagination"
              aria-label="分页导航"
            >
              <span class="ny-pagination__info">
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
    rgba(58, 44, 30, 0.8) 0%,
    rgba(58, 44, 30, 0.48) 52%,
    rgba(58, 44, 30, 0.78) 100%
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
  box-shadow: 0 4px 14px rgba(73, 60, 45, 0.06);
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

.ny-filter-chip__count {
  display: inline-block;
  margin-left: 6px;
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: rgba(73, 60, 45, 0.07);
  font-family: var(--font-numeric);
  font-size: 11px;
  line-height: 16px;
  text-align: center;
  opacity: 0.85;
}

.ny-filter-chip.is-active .ny-filter-chip__count {
  background: rgba(255, 255, 255, 0.22);
  opacity: 1;
}

.ny-content {
  margin-top: 22px;
}

/* Mode 1: SDU .nynotice alternating rows */
.ny-notice-list {
  border-top: 2px solid var(--brand-primary);
}

.ny-notice-row {
  position: relative;
  background: var(--surface-white);
  border-bottom: 1px solid var(--border-subtle);
  transition: background-color var(--dur-fast) ease;
}

.ny-notice-row:nth-child(odd) {
  background: var(--surface-paper);
}

/* 悬停时左侧品牌色指示条从无到有生长 */
.ny-notice-row::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(180deg, var(--brand-accent) 0%, var(--brand-primary) 100%);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--dur-fast) var(--ease-out);
}

.ny-notice-row:hover,
.ny-notice-row:focus-within {
  background: #f7eee0;
}

.ny-notice-row:hover::before,
.ny-notice-row:focus-within::before {
  transform: scaleX(1);
}

.ny-notice-link {
  display: flex;
  align-items: center;
  padding: 20px 22px;
}

.ny-notice-badge {
  flex: 0 0 92px;
  padding: 10px 6px;
  text-align: center;
  background: var(--surface-white);
  border: 1px solid rgba(var(--brand-primary-rgb), 0.16);
  border-radius: 3px;
  transition:
    background-color var(--dur-fast) ease,
    border-color var(--dur-fast) ease,
    transform var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) ease;
}

.ny-notice-badge__num {
  display: block;
  font-family: var(--font-numeric);
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--brand-primary);
  transition: color var(--dur-fast) ease;
}

.ny-notice-badge__tag {
  display: block;
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--text-secondary);
  transition: color var(--dur-fast) ease;
}

.ny-notice-row:hover .ny-notice-badge,
.ny-notice-row:focus-within .ny-notice-badge {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(73, 60, 45, 0.22);
}

.ny-notice-row:hover .ny-notice-badge__num,
.ny-notice-row:hover .ny-notice-badge__tag,
.ny-notice-row:focus-within .ny-notice-badge__num,
.ny-notice-row:focus-within .ny-notice-badge__tag {
  color: var(--text-inverse);
}

.ny-notice-body {
  flex: 1 1 auto;
  min-width: 0;
  margin-left: 24px;
  padding-left: 24px;
  border-left: 1px solid rgba(0, 0, 0, 0.08);
}

.ny-notice-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.52;
  color: var(--text-primary);
  transition: color var(--dur-fast) ease;
}

.ny-notice-row:hover .ny-notice-title,
.ny-notice-row:focus-within .ny-notice-title {
  color: var(--brand-primary);
}

.ny-notice-meta {
  margin-top: 9px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.ny-notice-date {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-family: var(--font-numeric);
  font-size: 12.5px;
  letter-spacing: 0.02em;
  color: var(--text-secondary);
}

.ny-notice-date.is-unverified {
  font-family: var(--font-sans);
  color: var(--text-muted);
}

.ny-notice-files {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(var(--brand-primary-rgb), 0.07);
  font-size: 11.5px;
  color: var(--brand-primary-mid);
  transition: background-color var(--dur-fast) ease;
}

.ny-notice-row:hover .ny-notice-files {
  background: rgba(197, 154, 69, 0.16);
}

.ny-pill-ok {
  padding: 2px 8px;
  font-size: 11px;
  border-radius: 999px;
  background: #eef5ec;
  color: #3f6b3a;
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
  margin-left: 18px;
  font-size: 13px;
  font-weight: 600;
  color: var(--brand-primary);
  opacity: 0.62;
  transition:
    opacity var(--dur-fast) ease,
    transform var(--dur-base) var(--ease-out);
}

.ny-notice-row:hover .ny-notice-action,
.ny-notice-row:focus-within .ny-notice-action {
  opacity: 1;
  transform: translateX(3px);
}

/* Mode 2: SDU .nynews thumbnail rows */
.ny-news-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ny-news-link {
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 16px;
  background: var(--surface-white);
  border: 1px solid var(--border-subtle);
  box-shadow: 0 4px 14px rgba(73, 60, 45, 0.04);
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.ny-news-link:hover {
  border-color: rgba(var(--brand-primary-rgb), 0.34);
  box-shadow: var(--shadow-card);
  transform: translateY(-2px);
}

.ny-news-thumb {
  flex: 0 0 210px;
  height: 132px;
  overflow: hidden;
  background: var(--surface-paper);
}

.ny-news-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--dur-base) var(--ease-out);
}

.ny-news-link:hover .ny-news-thumb img {
  transform: scale(1.07);
}

.ny-news-thumb__placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(145deg, #eef3f8 0%, #f6e9d6 100%);
  color: var(--brand-primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 12.5px;
  opacity: 0.85;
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
  font-size: 12.5px;
}

.ny-news-tag {
  padding: 2px 8px;
  background: rgba(var(--brand-primary-rgb), 0.08);
  color: var(--brand-primary);
  font-weight: 600;
}

.ny-news-date {
  color: var(--text-muted);
}

.ny-news-title {
  margin-top: 10px;
  font-family: var(--font-serif);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.45;
  color: var(--text-primary);
  transition: color var(--dur-fast) ease;
}

.ny-news-link:hover .ny-news-title {
  color: var(--brand-primary);
}

.ny-news-hint {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.ny-news-arrow {
  flex: 0 0 auto;
  color: var(--brand-primary);
  opacity: 0.45;
  transition: opacity var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.ny-news-link:hover .ny-news-arrow {
  opacity: 1;
  transform: translate(2px, -2px);
}

/* Mode 3: Directory grid */
.ny-directory-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.ny-dir-card {
  display: flex;
  flex-direction: column;
  padding: 20px 22px;
  background: var(--surface-paper);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--brand-primary);
  transition:
    background-color var(--dur-fast) ease,
    box-shadow var(--dur-fast) ease,
    transform var(--dur-fast) ease;
}

.ny-dir-card.is-highlighted {
  border-color: var(--brand-gold);
  border-left-color: var(--brand-gold);
  background: var(--brand-gold-tint);
}

.ny-dir-card:hover {
  background: var(--surface-white);
  box-shadow: var(--shadow-card);
  transform: translateY(-3px);
}

.ny-dir-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--brand-primary);
}

.ny-dir-card__badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 600;
}

.ny-dir-card__ext {
  opacity: 0.5;
  transition: transform var(--dur-fast) ease, opacity var(--dur-fast) ease;
}

.ny-dir-card:hover .ny-dir-card__ext {
  opacity: 1;
  transform: translate(2px, -2px);
}

.ny-dir-card__title {
  margin-top: 10px;
  font-family: var(--font-serif);
  font-size: 17.5px;
  font-weight: 700;
  color: var(--text-primary);
}

.ny-dir-card:hover .ny-dir-card__title {
  color: var(--brand-primary);
}

.ny-dir-card__desc {
  margin-top: 8px;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
  flex: 1 1 auto;
}

.ny-dir-card__host {
  margin-top: 12px;
  font-family: var(--font-numeric);
  font-size: 12px;
  color: var(--text-muted);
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
  font-family: var(--font-numeric);
  font-size: 13px;
  letter-spacing: 0.02em;
  color: var(--text-secondary);
}

.ny-pagination__controls {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.ny-page-btn {
  min-width: 34px;
  height: 34px;
  padding: 0 11px;
  font-size: 13px;
  font-family: var(--font-numeric);
  letter-spacing: 0.02em;
  border: 1px solid var(--border-subtle);
  border-radius: 2px;
  background: var(--surface-white);
  color: var(--text-primary);
  transition: all var(--dur-fast) ease;
}

.ny-page-btn:hover:not(:disabled) {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
  transform: translateY(-1px);
}

.ny-page-btn.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: var(--text-inverse);
  font-weight: 600;
  box-shadow: 0 6px 14px rgba(73, 60, 45, 0.2);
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

  .ny-directory-grid {
    grid-template-columns: 1fr;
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
    margin-left: 0;
    padding-left: 0;
    border-left: 0;
  }

  .ny-notice-action {
    display: none;
  }

  .ny-news-link {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
  }

  .ny-news-thumb {
    flex: none;
    width: 100%;
    height: 185px;
  }

  .ny-news-arrow {
    display: none;
  }
}
</style>
