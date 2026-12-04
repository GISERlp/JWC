import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import CategoryView from '@/views/CategoryView.vue';
import ArticleView from '@/views/ArticleView.vue';
import AssistantPlaceholderView from '@/views/AssistantPlaceholderView.vue';
import NotFoundView from '@/views/NotFoundView.vue';
import { takeDirectoryScroll } from './directory-scroll';

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    const readingPosition = takeDirectoryScroll(from.fullPath, to.fullPath);
    if (savedPosition) return savedPosition;
    if (readingPosition) return readingPosition;
    return { top: 0 };
  },
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: '兰州大学教务处 · 智慧教务门户原型 V1' } },
    { path: '/category/:slug', name: 'category', component: CategoryView, meta: { title: '栏目列表 · 兰州大学教务处原型' } },
    { path: '/article/:id', name: 'article', component: ArticleView, meta: { title: '文章详情 · 兰州大学教务处原型' } },
    { path: '/assistant', name: 'assistant', component: AssistantPlaceholderView, meta: { title: '教务智能体扩展位 · 兰州大学教务处原型' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: '页面未找到 · 兰州大学教务处原型' } }
  ]
});

router.afterEach((to) => {
  if (typeof document !== 'undefined' && typeof to.meta.title === 'string') {
    document.title = to.meta.title;
  }
});

export default router;
