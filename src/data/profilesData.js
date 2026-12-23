import { getAllProfiles, getProfileBySlug as getProfileBySlugMdx } from '@/services/content/mdxLoader.js';

export const profilesData = getAllProfiles();

export function getProfileBySlug(slug) {
  return getProfileBySlugMdx(slug);
}
