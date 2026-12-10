// Routen: 3BKGD1/1 GRD und BKGD-Seiten
export default [
  {
    path: '/3bkgd1-1-grd/indesign-seiten-uebernehmen',
    name: 'grd-indesign-seiten-uebernehmen',
    component: () => import('@/components/views/BKGD1GRD/SeitenUebernehmenArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-grd/klassenarbeit-01',
    name: 'grd-klassenarbeit-01',
    component: () => import('@/components/views/BKGD1GRD/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/kahoot-farbmischsysteme-programme-bkgd',
    name: 'bkgd-live-quiz',
    component: () => import('@/components/views/BKGDQuiz/BKGDQuiz.vue'),
    meta: { requiresAuth: false }
  },
  { path: '/farbmischsysteme', name: 'farbmischsysteme', component: () => import('@/components/views/Farbmischsysteme/Farbmischsysteme.vue'), meta: { requiresAuth: false } },
  {
    path: '/bkgdpage',
    name: 'bkgdpage',
    component: () => import('@/components/views/BKGDPage/BKGDPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/bkgdpage/portfolio/:name',
    name: 'bkgdportfolio',
    component: () => import('@/components/views/BKGDPage/PortfolioPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/bkgdpage/portfolio/:name/illustration-wueste',
    name: 'bkgdprojectwueste',
    component: () => import('@/components/views/BKGDPage/WuesteProjectPage.vue'),
    meta: { requiresAuth: false }
  }
]
