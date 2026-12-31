import { createRouter, createWebHistory } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'

import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/DashboardView.vue'
//import CreateListingView from '@/views/host/CreateListingView.vue'
import CreateListingFlowView from '@/views/host/CreateListingFlow.vue'
import ListingDetailView from '@/views/ListingDetailView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { isAuthenticated } from '@/service/authService'
import { frenchOnlyPage } from '@/i18n'

const routes = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', component: HomeView },
      { path: 'login', component: LoginView },
      {
        path: 'dashboard',
        component: DashboardView,
        meta: { requiresAuth: true, frenchOnly: true },
      },
      // ✅ UC-21 — CRÉER UNE ANNONCE
      {
        path: 'host/listings/new',
        component: CreateListingFlowView,
        meta: { requiresAuth: true, frenchOnly: true },
      },
      { path: 'listings/:id(\\d+)', component: ListingDetailView },
      { path: ':pathMatch(.*)*', component: NotFoundView },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Nouvelle page : on repart du haut. Retour arrière : on retrouve sa position.
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.path !== from.path) return { top: 0 }
  },
})

// Pages réservées aux utilisateurs connectés : dashboard et toutes les pages /host.
// Sans token, on redirige vers /login en gardant la page demandée pour y revenir.
router.beforeEach((to) => {
  const requiresAuth =
    to.matched.some((record) => record.meta.requiresAuth) || to.path.startsWith('/host')

  if (requiresAuth && !isAuthenticated()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

// Pages pas encore traduites : affichées en français, de gauche à droite
router.afterEach((to) => {
  frenchOnlyPage.value = to.meta.frenchOnly === true
})

export default router
