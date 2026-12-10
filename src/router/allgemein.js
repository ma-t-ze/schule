// Routen: Startseite, Login, Vorschauen und Designvorlagen
export default [
  {
    path: '/designvorlagen/style-kit',
    name: 'style-kit',
    component: () => import('@/components/views/StyleKit/StyleKit.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/vorschau/primevue',
    name: 'primevue-vorschau',
    component: () => import('@/components/views/Designvorschau/PrimeVueVorschau.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/vorschau/quasar',
    name: 'quasar-vorschau',
    component: () => import('@/components/views/Designvorschau/QuasarVorschau.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/vorschau',
    name: 'design-vorschau',
    component: () => import('@/components/views/Designvorschau/Designvorschau.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/3tgg1-2',
    name: 'designvorlage-klassenarbeit-tgg12',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageKlassenarbeitTGG12.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/3bkgd1-1-met',
    name: 'designvorlage-klassenarbeit-met',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageKlassenarbeitTGG12.vue'),
    props: { met: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/3bkgd1-1-grd',
    name: 'designvorlage-klassenarbeit-grd',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageKlassenarbeitGRD.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/3bkgd1-1-grd',
    name: 'designvorlage-a4-grd',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageA4GRD.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/3bkgd1-1-met',
    name: 'designvorlage-a4-met',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageA4.vue'),
    props: { met: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/1bfd1-bpk',
    name: 'designvorlage-klassenarbeit-bpk',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageKlassenarbeitBPK.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/1bfd1-bpk',
    name: 'designvorlage-a4-bpk',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageA4BPK.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4',
    name: 'designvorlage-a4',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageA4.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeit/3tgg2',
    name: 'designvorlage-klassenarbeit-tgg2',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageKlassenarbeitTGG12.vue'),
    props: { tgg2: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/3tgg2',
    name: 'designvorlage-a4-tgg2',
    component: () => import('@/components/views/Designvorlagen/DesignvorlageA4.vue'),
    props: { tgg2: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/pausenalarm',
    name: 'pausenalarm',
    component: () => import('@/components/views/MainApplication/PausenalarmPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'LoginPage',
    component: () => import('@/components/views/LoginPage/LoginPage.vue')
  },
  {
    path: '/',
    name: 'home',
    component: () =>
      import('@/components/views/MainApplication/MainApplication.vue'),
    meta: { requiresAuth: true }
  }
]
