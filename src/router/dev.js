// Routen, die nur in der lokalen Entwicklung (npm run serve) existieren.
export default [
  {
    path: '/entwurf-vorschau',
    name: 'entwurf-vorschau',
    component: () => import('@/components/views/MainApplication/EntwurfVorschau.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/sitzplaene/:classId?',
    name: 'sitzplaene-dev',
    props: true,
    component: () => import('@/components/views/MainApplication/SitzplaeneDev.vue'),
    meta: { requiresAuth: true }
  }
]
