// Routen: Unterricht planen, Notengebung, Prüfungen, Stoffverteilungs- und Verlaufspläne
export default [
  {
    path: '/unterricht-planen/arbeitsauftraege',
    name: 'arbeitsauftraege-planen',
    component: () => import('@/components/views/Arbeitsauftraege/Arbeitsauftraege.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/notengebung',
    name: 'notengebung',
    component: () => import('@/components/views/Notengebung/Notengebung.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/schulwiki/krank-bei-klassenarbeiten',
    name: 'schulwiki-krank-bei-klassenarbeiten',
    component: () => import('@/components/views/Schulwiki/KrankBeiKlassenarbeiten.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/unterricht-planen/phasenuebersicht',
    component: () => import('@/components/views/Unterrichtsbaukasten/Phasenuebersicht.vue')
  },
  {
    // Präsentationsboard: Upload für die Klasse und Board für den Beamer, daher ohne Anmeldung erreichbar
    path: '/unterricht-planen/praesentationsboard/upload',
    name: 'praesentationsboard-upload',
    component: () => import('@/components/views/Unterrichtsbaukasten/praesentation/PraesentationsUpload.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/unterricht-planen/praesentationsboard/board',
    name: 'praesentationsboard-board',
    component: () => import('@/components/views/Unterrichtsbaukasten/praesentation/PraesentationsBoard.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/unterricht-planen/praesentationsboard/beispiel',
    name: 'praesentationsboard-beispiel',
    component: () => import('@/components/views/Unterrichtsbaukasten/praesentation/PraesentationsBeispiel.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/unterricht-planen/praesentationsboard/admin',
    name: 'praesentationsboard-admin',
    component: () => import('@/components/views/Unterrichtsbaukasten/praesentation/PraesentationsAdmin.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/unterricht-planen/unterrichtsbaukasten',
    name: 'unterrichtsbaukasten',
    component: () => import('@/components/views/Unterrichtsbaukasten/Unterrichtsbaukasten.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pruefungen/paedagogik-psychologie',
    name: 'pruefung-paedagogik-psychologie',
    component: () => import('@/components/views/PaedagogikPruefung/PaedagogikPruefung.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/verlaufsplaene/repraesentationsformen-von-zeichen',
    name: 'verlaufsplan-repraesentationsformen-von-zeichen',
    component: () => import('@/components/views/Verlaufsplaene/RepraesentationsformenVonZeichen.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/verlaufsplaene/3d-druck',
    component: () => import('@/components/views/Verlaufsplaene/VerlaufsplanPage.vue'),
    props: { topic: '3d-druck' },
    meta: { requiresAuth: true }
  },
  {
    path: '/verlaufsplaene/kopierstempel-in-photoshop',
    component: () => import('@/components/views/Verlaufsplaene/VerlaufsplanPage.vue'),
    props: { topic: 'kopierstempel' },
    meta: { requiresAuth: true }
  },
  {
    path: '/verlaufsplaene/gesetz-der-geschlossenheit',
    component: () => import('@/components/views/Verlaufsplaene/VerlaufsplanPage.vue'),
    props: { topic: 'geschlossenheit' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene',
    component: () => import('@/components/views/Stoffverteilungsplaene/views/Stoffverteilungsplaene.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/pruefungszeitraeume',
    component: () => import('@/components/views/Stoffverteilungsplaene/views/Pruefungszeitraeume.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3tgg1-2',
    component: () => import('@/components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3tgg1-2' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3tgg2',
    component: () => import('@/components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3tgg2' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3bkgd1-1',
    component: () => import('@/components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3bkgd1-1' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3bkgd1-1-met',
    component: () => import('@/components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3bkgd1-1-met' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/1bfd1-bpk',
    component: () => import('@/components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '1bfd1-bpk' },
    meta: { requiresAuth: true }
  },
  {
    path: '/pruefung-schulrecht-schulorganisation',
    name: 'pruefung-schulrecht',
    component: () => import('@/components/views/PruefungSchulrecht/PruefungSchulrecht.vue'),
    meta: { requiresAuth: false }
  }
]
