import { createRouter, createWebHistory } from 'vue-router'
import DashboardPage from '../../presentation/pages/DashboardPage.vue'
import MemoPage from '../../presentation/pages/MemoPage.vue'
import TaskPage from '../../presentation/pages/TaskPage.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/tasks',
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardPage,
    },
    {
      path: '/memo',
      name: 'memo',
      component: MemoPage,
    },
    {
      path: '/tasks',
      name: 'tasks',
      component: TaskPage,
    },
  ],
})
