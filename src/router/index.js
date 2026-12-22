import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import AboutView from '@/views/pages/AboutView.vue';
import PlaygroundView from '@/views/pages/PlaygroundView.vue';
import MissionsView from '@/views/pages/MissionsView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
      path: '/playground',
      redirect: '/playground/level-1',
    },
    {
      path: '/playground/level-1',
      name: 'playground-level-1',
      component: PlaygroundView,
    },
  ],
});

export default router;
