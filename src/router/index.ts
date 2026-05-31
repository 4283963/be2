import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import DetectionPage from '@/pages/DetectionPage.vue'
import ReportPage from '@/pages/ReportPage.vue'
import AlertsPage from '@/pages/AlertsPage.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
  },
  {
    path: '/detection/:id',
    name: 'detection',
    component: DetectionPage,
  },
  {
    path: '/report/:id',
    name: 'report',
    component: ReportPage,
  },
  {
    path: '/alerts',
    name: 'alerts',
    component: AlertsPage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
