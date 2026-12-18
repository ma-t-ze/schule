// Routen: 3TGG2
export default [
  {
    path: '/3tgg2/entwicklung-einer-app-design-thinking/admin',
    name: '3tgg2-design-thinking-admin',
    component: () => import('@/components/views/TGG2/DesignThinkingAdmin.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/klassenarbeit-01',
    name: '3tgg2-klassenarbeit-01',
    component: () => import('@/components/views/TGG2/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg2',
    name: '3tgg2',
    component: () => import('@/components/views/TGG2/TGG2.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/entwicklung-einer-app-design-thinking/klickdummy/:variant(a|b|c)',
    name: '3tgg2-design-thinking-klickdummy',
    component: () => import('@/components/views/TGG2/prototypeTest/MealPrototype.vue'),
    props: true,
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten',
    name: '3tgg2-web-app-gestalten',
    component: () => import('@/components/views/TGG2/WebAppGestalten.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten/tutorial/1/:step([1-3])?',
    name: '3tgg2-figma-tutorial-1',
    component: () => import('@/components/views/TGG2/FigmaErsterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten/tutorial/2/:step(11|10|[1-9])?',
    name: '3tgg2-figma-tutorial-2',
    component: () => import('@/components/views/TGG2/FigmaZweiterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten/tutorial/3/:step([1-9])?',
    name: '3tgg2-figma-tutorial-3',
    component: () => import('@/components/views/TGG2/FigmaDritterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten/app-in-figma-gestalten',
    name: '3tgg2-app-in-figma-gestalten',
    component: () => import('@/components/views/TGG2/AppInFigmaGestalten.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/entwicklung-einer-app-design-thinking',
    name: '3tgg2-design-thinking',
    component: () => import('@/components/views/TGG2/DesignThinking.vue'),
    meta: { requiresAuth: false }
  }
]
