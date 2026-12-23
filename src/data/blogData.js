import { getAllBlogArticles, getBlogArticleBySlug } from '@/services/content/mdxLoader.js';

export const blogArticles = getAllBlogArticles();

export function getArticleBySlug(slug) {
  return getBlogArticleBySlug(slug);
}
