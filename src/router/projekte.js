// Routen: Schülerprojekte und Experimente (Rally, 3D-Druck, Chaos …)
export default [
  { path: '/freecreatures', name: 'free-creatures', component: () => import('@/components/views/Rally/FreeCreatures.vue'), meta: { requiresAuth: false } },
  {
    path: '/rally',
    name: 'rally',
    component: () => import('@/components/views/Rally/Rally.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/chaos',
    name: 'chaos',
    component: () => import('@/components/views/ChaosPage/ChaosPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/variablefont',
    name: 'variablefont',
    component: () => import('@/components/views/VariableFontPage/VariableFontPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/bridgepage',
    name: 'bridgepage',
    component: () => import('@/components/views/BridgePage/BridgePage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/conversepage',
    name: 'conversepage',
    component: () => import('@/components/views/ConversePage/ConversePage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3dprint',
    name: '3dprint',
    component: () =>
      import('@/components/views/ThreeDPrint/ThreeDPrint.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/game',
    name: 'game',
    component: () =>
      import('@/components/views/ThreeDPrint/GamePage/GamePage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/fdm',
    name: 'fdm',
    component: () =>
      import('@/components/views/ThreeDPrint/FDMPage/FDMPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/sla',
    name: 'sla',
    component: () =>
      import('@/components/views/ThreeDPrint/SLAPage/SLAPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/sls',
    name: 'sls',
    component: () =>
      import('@/components/views/ThreeDPrint/SLSPage/SLSPage.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/results',
    name: 'results',
    component: () =>
      import('@/components/views/ThreeDPrint/ResultsPage/ResultsPage.vue'),
    meta: { requiresAuth: false }
  }
]
