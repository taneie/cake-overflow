import { createRouter, createWebHistory } from 'vue-router'
import DashboardPage from '../../presentation/pages/DashboardPage.vue'
import MemoPage from '../../presentation/pages/MemoPage.vue'
import TaskPage from '../../presentation/pages/TaskPage.vue'
import HomePage from '../../presentation/pages/HomePage.vue'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to) {
    return to.hash ? { el: to.hash } : { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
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
