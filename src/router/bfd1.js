// Routen: 1BFD1 BPK
export default [
  {
    path: '/1bfd1/kaefer-retuschieren',
    name: 'kaefer-retuschieren',
    component: () => import('@/components/views/BFD1/KaeferRetuschieren.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/1bfd1/objekt-mit-farbe-fuellen',
    name: 'bfd1-objekt-mit-farbe-fuellen',
    component: () => import('@/components/views/BFD1/ObjektMitFarbeFuellen.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/1bfd1/klassenarbeit-01',
    name: 'bfd1-klassenarbeit-01',
    component: () => import('@/components/views/BFD1/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/1bfd1/umfang-klassenarbeit-01',
    name: 'umfang-klassenarbeit-01',
    component: () => import('@/components/views/BFD1/UmfangKlassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/1bfd1',
    name: '1bfd1',
    component: () => import('@/components/views/BFD1/BFD1.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik',
    name: '1bfd1-medientechnik',
    component: () => import('@/components/views/Medientechnik/PhotoshopPage.vue'),
    props: { level: 'overview' },
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop',
    name: '1bfd1-photoshop',
    component: () => import('@/components/views/Medientechnik/PhotoshopPage.vue'),
    props: { level: 'photoshop' },
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop/mini-tutorials',
    name: '1bfd1-photoshop-mini',
    component: () => import('@/components/views/Medientechnik/PhotoshopPage.vue'),
    props: { level: 'mini' },
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop/lerninhalte',
    name: '1bfd1-photoshop-lerninhalte',
    component: () => import('@/components/views/Medientechnik/PhotoshopPage.vue'),
    props: { level: 'lessons' },
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop/mini-tutorials/kopierstempel',
    name: '1bfd1-photoshop-kopierstempel',
    redirect: { name: '1bfd1-photoshop-kopierstempel-schritt', params: { step: 1 } }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop/mini-tutorials/kopierstempel/:step([1-5])',
    name: '1bfd1-photoshop-kopierstempel-schritt',
    component: () => import('@/components/views/Medientechnik/KopierstempelTutorial.vue'),
    props: route => ({ step: Number(route.params.step) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/layouts-und-wirkung',
    name: '1bfd1-layouts',
    component: () => import('@/components/views/BFD1/Layouts.vue'),
    meta: { requiresAuth: false }
  }
]
