import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/shared/composables/useAuth'

declare module 'vue-router' {
  interface RouteMeta {
    /** Reachable while logged out (login / register). */
    public?: boolean
    /** 'auth' renders without the app header/nav shell. */
    layout?: 'auth'
  }
}

const routes = [
  // ─── public (auth) ───────────────────────────────
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/auth/LoginPage.vue'),
    meta: { public: true, layout: 'auth' as const },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/pages/auth/RegisterPage.vue'),
    meta: { public: true, layout: 'auth' as const },
  },

  // ─── app (protected) ─────────────────────────────
  { path: '/', redirect: { name: 'home' } },
  { path: '/home', name: 'home', component: () => import('@/HomePage.vue') },
  { path: '/todos', name: 'todos', component: () => import('@/pages/todos/TodosPage.vue') },

  // ─── personal account (protected, nested) ────────
  {
    path: '/account',
    component: () => import('@/pages/account/AccountLayout.vue'),
    children: [
      { path: '', redirect: { name: 'account-profile' } },
      {
        path: 'profile',
        name: 'account-profile',
        component: () => import('@/pages/account/sections/ProfileSection.vue'),
      },
      {
        path: 'statistics',
        name: 'account-stats',
        component: () => import('@/pages/account/sections/StatisticsSection.vue'),
      },
      {
        path: 'settings',
        name: 'account-settings',
        component: () => import('@/pages/account/sections/SettingsSection.vue'),
      },
      {
        path: 'security',
        name: 'account-security',
        component: () => import('@/pages/account/sections/SecuritySection.vue'),
      },
    ],
  },

  // ─── legacy redirect + catch-all ─────────────────
  { path: '/src/pages/todos', redirect: { name: 'todos' } },
  { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const { isAuthenticated } = useAuth()

  // Protected route + not logged in → bounce to login, remember destination.
  if (!to.meta.public && !isAuthenticated.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  // Already logged in → keep away from login/register.
  if (to.meta.public && isAuthenticated.value) {
    return { name: 'home' }
  }

  return true
})
