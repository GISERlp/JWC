import data from '@/data/news.json';
import type { ArticleRecord, NewsPhotoSlide } from '@/types/portal';

export const newsItems: ArticleRecord[] = data.items as ArticleRecord[];

export const newsPhotoSlides = (data.photoSlides as NewsPhotoSlide[]).map((slide) => {
  const article = newsItems.find((item) => item.id === slide.articleId);
  return article ? {
    ...slide,
    title: article.title,
    image: article.image ?? slide.image,
    localRoute: article.localRoute,
    sourceUrl: article.sourceUrl,
    targetType: article.targetType
  } : slide;
});

export function verifiedNewsDate(article: ArticleRecord): string | null {
  return article.dateStatus === 'VERIFIED' ? article.publishedAt : null;
}

export function newsSourceLabel(url: string): string {
  const hostname = new URL(url).hostname;
  if (hostname === 'jwc.lzu.edu.cn') return '兰州大学教务处';
  if (hostname === 'news.lzu.edu.cn') return '兰州大学新闻网';
  if (hostname === 'lzujsfz.mh.chaoxing.com') return '兰州大学教师教学发展中心';
  return hostname;
}
