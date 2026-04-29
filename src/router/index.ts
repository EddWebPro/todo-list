import { createMemoryHistory, createRouter } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: { name: 'home' },
  },
  {
    path: '/home',
    component: () => import('../index.vue'),
    name: 'home',
  },
  {
    path: '/src/pages/todos',
    component: () => import('../pages/todos/index.vue'),
    name: 'todos',
  },
]

export const router = createRouter({
  history: createMemoryHistory(),
  routes,
})
