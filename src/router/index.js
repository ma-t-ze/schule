import { createRouter, createWebHistory } from 'vue-router'
import store from '@/store'
import { checkSiteSession } from '@/services/siteAuth'
import allgemein from './allgemein'
import tgg12 from './tgg12'
import tgg2 from './tgg2'
import bfd1 from './bfd1'
import medientechnik from './medientechnik'
import bkgd from './bkgd'
import verwaltung from './verwaltung'
import projekte from './projekte'
import dev from './dev'

const routes = [
  ...allgemein,
  ...tgg12,
  ...tgg2,
  ...bfd1,
  ...medientechnik,
  ...bkgd,
  ...verwaltung,
  ...projekte,
  ...(import.meta.env.DEV ? dev : [])
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
    return { top: 0, left: 0, behavior: 'instant' }
  }
})

router.beforeEach(async (to, from, next) => {
  if (to.name === 'LoginPage') {
    if (!isLoggedIn() && await checkSiteSession()) {
      store.dispatch('setIsAuthenticated')
    }
    if (isLoggedIn()) {
      next('/')
      return
    }
  }
  if (to.meta.requiresAuth && !isLoggedIn() && await checkSiteSession()) {
    store.dispatch('setIsAuthenticated')
  }
  if (
    to.meta.requiresAuth &&
    !isLoggedIn()
  ) {
    next('/login')
  } else {
    next()
  }
})

function isLoggedIn() {
  return store.getters.isAuthenticated
}

export default router
