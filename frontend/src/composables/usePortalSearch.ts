import { computed, ref } from 'vue';
import noticesData from '@/data/notices.json';
import newsData from '@/data/news.json';
import servicesData from '@/data/services.json';
import navigationData from '@/data/navigation.json';
import quickLinksData from '@/data/quick-links.json';
import type { ArticleRecord, LinkTargetType, NavItem, QuickSystemItem, ServiceGroup } from '@/types/portal';

export interface SearchResultItem {
  id: string;
  title: string;
  group: string;
  targetType: LinkTargetType;
  localRoute?: string;
  sourceUrl: string;
}

const notices = noticesData as ArticleRecord[];
const news = (newsData as { items: ArticleRecord[] }).items;
const services = servicesData as ServiceGroup[];
const navItems = navigationData as NavItem[];
const quickLinks = quickLinksData as QuickSystemItem[];

const allSearchable: SearchResultItem[] = [
  ...notices.map((n) => ({
    id: n.id,
    title: n.displayTitle,
    group: `通知公告 · ${n.subCategoryTag}`,
    targetType: 'local' as LinkTargetType,
    localRoute: n.localRoute,
    sourceUrl: n.sourceUrl
  })),
  ...news.map((n) => ({
    id: n.id,
    title: n.displayTitle,
    group: `教学新闻 · ${n.subCategoryTag}`,
    targetType: 'local' as LinkTargetType,
    localRoute: n.localRoute,
    sourceUrl: n.sourceUrl
  })),
  ...services.flatMap((group) =>
    group.items.map((item) => ({
      id: item.id,
      title: item.title,
      group: group.name,
      targetType: item.targetType,
      sourceUrl: item.sourceUrl
    }))
  ),
  ...quickLinks.map((q) => ({
    id: q.id,
    title: q.title,
    group: '快捷业务系统',
    targetType: q.targetType,
    sourceUrl: q.sourceUrl
  })),
  ...navItems.flatMap((nav) =>
    nav.children.map((child) => ({
      id: child.id,
      title: child.name,
      group: `栏目 · ${nav.name}`,
      targetType: child.targetType,
      sourceUrl: child.sourceUrl
    }))
  )
];

export function usePortalSearch() {
  const query = ref('');

  const results = computed<SearchResultItem[]>(() => {
    const q = query.value.trim().toLowerCase();
    if (!q) return [];
    return allSearchable.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  });

  const hotKeywords = ['本科教学', '选课', '转专业', '考试', '微专业', '教务管理信息系统', '校历'];

  return {
    query,
    results,
    hotKeywords,
    totalIndexed: allSearchable.length
  };
}
