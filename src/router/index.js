import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import AboutView from '@/views/pages/AboutView.vue';
import PlaygroundView from '@/views/pages/PlaygroundView.vue';
import MissionsView from '@/views/pages/MissionsView.vue';
import BlogView from '@/views/pages/BlogView.vue';
import BlogPostView from '@/views/pages/BlogPostView.vue';
import ProfilesView from '@/views/pages/ProfilesView.vue';
import ProfileDetailView from '@/views/pages/ProfileDetailView.vue';
import { getFirstIncompleteLevelId } from '@/services/db.js';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ top: 0, left: 0, behavior: 'smooth' });
      }, 100);
    });
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      component: AboutView,
    },
    {
      path: '/missions',
      name: 'missions',
      component: MissionsView,
    },
    {
      path: '/blog',
      name: 'blog',
      component: BlogView,
    },
    {
      path: '/blog/:slug',
      name: 'blog-post',
      component: BlogPostView,
    },
    {
      path: '/profiles',
      name: 'profiles',
      component: ProfilesView,
    },
    {
      path: '/profiles/:slug',
      name: 'profile-detail',
      component: ProfileDetailView,
    },
    {
      path: '/profile/hirakosan',
      redirect: '/profiles/hirakosan',
    },
    {
      path: '/playground',
      name: 'playground-root',
      beforeEnter: async (to, from, next) => {
        const nextLevelId = await getFirstIncompleteLevelId();
        let targetPath = '/playground/level-1';
        if (nextLevelId === 'level-02') targetPath = '/playground/level-2';
        if (nextLevelId === 'level-03') targetPath = '/playground/level-3';
        next(targetPath);
      },
    },
    {
      path: '/playground/level-1',
      name: 'playground-level-1',
      component: PlaygroundView,
    },
    {
      path: '/playground/level-2',
      name: 'playground-level-2',
      component: PlaygroundView,
    },
    {
      path: '/playground/level-3',
      name: 'playground-level-3',
      component: PlaygroundView,
    },
  ],
});

export default router;
