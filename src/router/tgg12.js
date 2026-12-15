// Routen: 3TGG1/2
export default [
  {
    // Nur die 3D-Fluchtpunkt-Erklärung: interaktive Demo im Unterrichtsbaukasten
    path: '/3tgg12/fluchtpunkt',
    name: '3tgg12-fluchtpunkt',
    component: () => import('@/components/views/TGG12/FluchtpunktDemo.vue'),
    meta: { requiresAuth: false }
  },
  {
    // Nur die Beobachter-Ansicht mit eigenen Reglern: interaktive Demo im Unterrichtsbaukasten
    path: '/3tgg12/beobachter',
    name: '3tgg12-beobachter',
    component: () => import('@/components/views/TGG12/BeobachterDemo.vue'),
    meta: { requiresAuth: false }
  },
  {
    // Schattenfall eines drehbaren Quaders: interaktive Demo im Unterrichtsbaukasten
    path: '/3tgg12/schattenfall',
    name: '3tgg12-schattenfall',
    component: () => import('@/components/views/TGG12/SchattenfallDemo.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12_Admin/raeumliche-darstellung',
    name: '3tgg12-admin-raeumliche-darstellung',
    component: () => import('@/components/views/TGG12/RaeumlicheDarstellung.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/grundlagen-einpunktperspektive',
    name: '3tgg12-grundlagen-einpunktperspektive',
    component: () => import('@/components/views/TGG12/EinpunktperspektiveArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/grundlagen-zweipunktperspektive',
    name: '3tgg12-grundlagen-zweipunktperspektive',
    component: () => import('@/components/views/TGG12/ZweipunktperspektiveArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/einpunktperspektive-produktdesign',
    name: '3tgg12-einpunktperspektive-produktdesign',
    component: () => import('@/components/views/TGG12/EinpunktperspektiveProduktdesign.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zweipunktperspektive-anwenden',
    name: '3tgg12-zweipunktperspektive-anwenden',
    component: () => import('@/components/views/TGG12/ZweipunktperspektiveAnwenden.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zweipunktperspektive-anwenden-version-2',
    name: '3tgg12-zweipunktperspektive-anwenden-version-2',
    component: () => import('@/components/views/TGG12/ZweipunktperspektiveAnwendenV2.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/grundlagen-schattenkonstruktion',
    name: '3tgg12-grundlagen-schattenkonstruktion',
    component: () => import('@/components/views/TGG12/SchattenkonstruktionArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/dreiseitenansicht',
    name: '3tgg12-dreiseitenansicht',
    component: () => import('@/components/views/TGG12/Dreiseitenansicht.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12_Admin',
    name: '3tgg12-admin',
    component: () => import('@/components/views/TGG12/TGG12.vue'),
    props: { admin: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/plakatwettbewerb-zeichenanalyse',
    name: '3tgg12-plakatwettbewerb-zeichenanalyse',
    component: () => import('@/components/views/TGG12/PlakatwettbewerbArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/arbeitsblatt-ikon-index-symbol',
    name: '3tgg12-arbeitsblatt-ikon-index-symbol',
    component: () => import('@/components/views/TGG12/IkonIndexSymbolArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zeichen-objekt-interpretant',
    name: '3tgg12-zeichen-objekt-interpretant',
    component: () => import('@/components/views/TGG12/ZeichenObjektInterpretant.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zeichen-und-bezeichnetes',
    name: '3tgg12-zeichen-und-bezeichnetes',
    component: () => import('@/components/views/TGG12/ZeichenUndBezeichnetes.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/ikon-und-symbol',
    name: '3tgg12-ikon-und-symbol',
    component: () => import('@/components/views/TGG12/IkonUndSymbol.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zeichen-spiel',
    name: '3tgg12-zeichen-spiel',
    component: () => import('@/components/views/TGG12/ZeichenSpiel.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/klassenarbeit-01',
    name: 'tgg12-klassenarbeit-01',
    component: () => import('@/components/views/TGG12/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-punktportraits',
    name: '3tgg12-punktportraits',
    component: () => import('@/components/views/TGG12/Punktportraits.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-linienportraits',
    name: '3tgg12-linienportraits',
    component: () => import('@/components/views/TGG12/Linienportraits.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-flaechenportraits',
    name: '3tgg12-flaechenportraits',
    component: () => import('@/components/views/TGG12/Flaechenportraits.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-sehvorgang',
    name: '3tgg12-sehvorgang',
    component: () => import('@/components/views/TGG12/Sehvorgang.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-andere-geschichte-farbensehen',
    name: '3tgg12-andere-geschichte-farbensehen',
    component: () => import('@/components/views/TGG12/AndereGeschichteFarbensehen.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-zusatzaufgabe',
    name: '3tgg12-zusatzaufgabe',
    component: () => import('@/components/views/TGG12/Zusatzaufgabe.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/helligkeit-und-saettigung',
    name: '3tgg12-helligkeit-und-saettigung',
    component: () => import('@/components/views/TGG12/HelligkeitUndSaettigung.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/farbe',
    name: '3tgg12-farbe',
    component: () => import('@/components/views/TGG12/Farbe.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/semiotische-analyse',
    name: '3tgg12-semiotische-analyse',
    component: () => import('@/components/views/TGG12/SemiotischeAnalyse.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/semiotik',
    name: '3tgg12-semiotik',
    component: () => import('@/components/views/TGG12/Semiotik.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/rueckblick',
    name: '3tgg12-rueckblick',
    component: () => import('@/components/views/TGG12/Rueckblick.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/gestaltgesetze',
    name: '3tgg12-gestaltgesetze',
    component: () => import('@/components/views/TGG12/GestaltgesetzeDokument.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/projektion-nach-din-iso-5456/:step([1-5])',
    name: '3tgg12-projektion-schritt',
    component: () => import('@/components/views/TGG12/ProjektionTutorial.vue'),
    props: route => ({ step: Number(route.params.step) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/projektion-nach-din-iso-5456',
    redirect: { name: '3tgg12-projektion-schritt', params: { step: 1 } }
  },
  {
    path: '/3tgg12',
    name: '3tgg12',
    component: () => import('@/components/views/TGG12/TGG12.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-punkt-und-linie',
    name: '3tgg12-punkt-und-linie',
    component: () => import('@/components/views/TGG12/PunktUndLinie.vue'),
    meta: { requiresAuth: false }
  }
]
