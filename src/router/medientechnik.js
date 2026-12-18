// Routen: 3BKGD1/1 MET – Medientechnik
export default [
  {
    path: '/3bkgd1-1-met/korrekturvorschlaege-klassenarbeit-01',
    name: 'met-korrekturvorschlaege-klassenarbeit-01',
    component: () => import('@/components/views/BKGD1MET/BewertungsentwuerfeKlassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/bewertungsbogen-klassenarbeit-01',
    name: 'met-bewertungsbogen-klassenarbeit-01',
    component: () => import('@/components/views/BKGD1MET/BewertungsbogenKlassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/buchstaben-verformen',
    name: 'met-buchstaben-verformen',
    component: () => import('@/components/views/BKGD1MET/BuchstabenVerformen.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/text-und-kontur',
    name: 'met-text-und-kontur',
    component: () => import('@/components/views/BKGD1MET/TextUndKontur.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/figma-entdecken',
    name: 'met-figma-entdecken',
    component: () => import('@/components/views/BKGD1MET/FigmaEntdecken.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/boolesche-operationen',
    name: 'met-boolesche-operationen',
    component: () => import('@/components/views/BKGD1MET/BoolescheOperationen.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/boolesche-operationen-figma',
    name: 'met-boolesche-operationen-figma',
    component: () => import('@/components/views/BKGD1MET/BoolescheOperationenFigma.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/boolesche-operationen-farbe',
    name: 'met-boolesche-operationen-farbe',
    component: () => import('@/components/views/BKGD1MET/BoolescheOperationenFarbe.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/fliesen-nachzeichnen',
    name: 'met-fliesen-nachzeichnen',
    component: () => import('@/components/views/BKGD1MET/FliesenNachzeichnen.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/fliesen-in-figma',
    name: 'met-fliesen-in-figma',
    component: () => import('@/components/views/BKGD1MET/FliesenInFigma.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/medientechnik',
    name: 'medientechnik',
    component: () => import('@/components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'overview' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma',
    name: 'medientechnik-figma',
    component: () => import('@/components/views/Medientechnik/FigmaPage.vue'),
    props: { level: 'overview' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/weihnachtsbuch/:step([1-9])?',
    name: 'medientechnik-figma-weihnachtsbuch',
    component: () => import('@/components/views/Medientechnik/FigmaWeihnachtsbuch.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    // Nur das animierte Plakat: interaktive Demo im Unterrichtsbaukasten
    path: '/medientechnik/figma/weihnachtsbuch/plakat',
    name: 'medientechnik-figma-weihnachtsbuch-plakat',
    component: () => import('@/components/views/Medientechnik/WeihnachtsplakatDemo.vue'),
    meta: { requiresAuth: false }
  },
  {
    // Version 2 des animierten Plakats (Kopie von Version 1)
    path: '/medientechnik/figma/weihnachtsbuch/plakat-v2',
    name: 'medientechnik-figma-weihnachtsbuch-plakat-v2',
    component: () => import('@/components/views/Medientechnik/WeihnachtsplakatDemoV2.vue'),
    meta: { requiresAuth: false }
  },
  {
    // Version 3: Figuren nur mit den Animationen aus ihren SVG-Dateien
    path: '/medientechnik/figma/weihnachtsbuch/plakat-v3',
    name: 'medientechnik-figma-weihnachtsbuch-plakat-v3',
    component: () => import('@/components/views/Medientechnik/WeihnachtsplakatDemoV3.vue'),
    meta: { requiresAuth: false }
  },
  {
    // Version 4 (Kopie von Version 3)
    path: '/medientechnik/figma/weihnachtsbuch/plakat-v4',
    name: 'medientechnik-figma-weihnachtsbuch-plakat-v4',
    component: () => import('@/components/views/Medientechnik/WeihnachtsplakatDemoV4.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/plakatausstellung/:step([1-8])?',
    name: 'medientechnik-figma-plakatausstellung',
    component: () => import('@/components/views/Medientechnik/FigmaPlakatausstellung.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/lerninhalte',
    name: 'medientechnik-figma-lerninhalte',
    component: () => import('@/components/views/Medientechnik/FigmaPage.vue'),
    props: { level: 'lessons' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/1/:step([1-3])?',
    name: 'medientechnik-figma-tutorial-1',
    component: () => import('@/components/views/Medientechnik/FigmaErsterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/3/:step([1-9])?',
    name: 'medientechnik-figma-tutorial-3',
    component: () => import('@/components/views/Medientechnik/FigmaDritterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/4/:step([1-8])?',
    name: 'medientechnik-figma-tutorial-4',
    component: () => import('@/components/views/Medientechnik/FigmaVierterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/2/:step(11|10|[1-9])?',
    name: 'medientechnik-figma-tutorial-2',
    component: () => import('@/components/views/Medientechnik/FigmaZweiterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/grundlagen',
    name: 'medientechnik-grundlagen',
    component: () => import('@/components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'basics' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/grundlagen/imac',
    name: 'medientechnik-imac-grundlagen',
    component: () => import('@/components/views/Medientechnik/IMacGrundlagen.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign',
    name: 'medientechnik-indesign',
    component: () => import('@/components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'indesign' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/klassenarbeit-01/:step([1-6])?',
    name: 'indesign-klassenarbeit-01',
    component: () => import('@/components/views/Medientechnik/Klassenarbeit01.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/probe-klassenarbeit/:step([1-6])?',
    name: 'indesign-probe-klassenarbeit',
    component: () => import('@/components/views/Medientechnik/ProbeKlassenarbeit.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials',
    name: 'indesign-mini-tutorials',
    component: () => import('@/components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'mini' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/arbeitsoberflaeche-einrichten/:step([1-6])?',
    name: 'indesign-arbeitsoberflaeche-einrichten',
    component: () => import('@/components/views/Medientechnik/ArbeitsoberflaecheTutorial.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/text-um-form',
    name: 'indesign-textumfluss',
    component: () => import('@/components/views/Medientechnik/TextumflussTutorial.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/bild-und-rahmen',
    name: 'indesign-bild-und-rahmen',
    component: () => import('@/components/views/Medientechnik/BildUndRahmenTutorial.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/textrahmen-automatisch-anpassen',
    name: 'indesign-textrahmen-automatisch-anpassen',
    component: () => import('@/components/views/Medientechnik/TextrahmenAnpassenTutorial.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/lerninhalte',
    name: 'medientechnik-indesign-lerninhalte',
    component: () => import('@/components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'lessons' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/broschuere/:step([1-9])',
    name: 'indesign-broschuere-schritt',
    component: () => import('@/components/views/Medientechnik/BroschuereTutorial.vue'),
    props: route => ({ step: Number(route.params.step) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/broschuere/:step(10|11|12|13|14|15)',
    redirect: { name: 'indesign-broschuere-schritt', params: { step: 1 } }
  },
  {
    path: '/medientechnik/adobe-indesign/veranstaltungsflyer/:step([1-4])',
    name: 'indesign-flyer-schritt',
    component: () => import('@/components/views/Medientechnik/Veranstaltungsflyer.vue'),
    props: route => ({ step: Number(route.params.step) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/veranstaltungsflyer/:step([7-9])',
    redirect: route => ({ name: 'indesign-flyer-schritt', params: { step: Number(route.params.step) - 6 } })
  },
  {
    path: '/medientechnik/adobe-indesign/typografisches-plakat/:step([1-8])',
    name: 'indesign-plakat-schritt',
    component: () => import('@/components/views/Medientechnik/TypografischesPlakat.vue'),
    props: route => ({ step: Number(route.params.step) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/hardwarekomponenten',
    name: 'hardwarekomponenten',
    component: () => import('@/components/views/Hardwarekomponenten/Hardwarekomponenten.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/programme-medientechnik-erstes-jahr',
    name: 'programme-medientechnik',
    component: () => import('@/components/views/MedientechnikProgramme/MedientechnikProgramme.vue'),
    meta: { requiresAuth: false }
  }
]
