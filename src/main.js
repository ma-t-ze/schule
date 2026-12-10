import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import store from './store'
import { checkSiteSession } from './services/siteAuth'
import { installNewTabLinks } from './navigation/newTabLinks'
import { loadStyleKit, migrateLegacyStyleKit } from './styles/styleKit'

loadStyleKit()
migrateLegacyStyleKit()

const app = createApp(App)
app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: { darkModeSelector: '.prime-dark' }
  }
})

const routes = [
  {
    path: '/3tgg12_Admin/raeumliche-darstellung',
    name: '3tgg12-admin-raeumliche-darstellung',
    component: () => import('./components/views/TGG12/RaeumlicheDarstellung.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/style-kit',
    name: 'style-kit',
    component: () => import('./components/views/StyleKit/StyleKit.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/vorschau/primevue',
    name: 'primevue-vorschau',
    component: () => import('./components/views/Designvorschau/PrimeVueVorschau.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/vorschau/quasar',
    name: 'quasar-vorschau',
    component: () => import('./components/views/Designvorschau/QuasarVorschau.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/vorschau',
    name: 'design-vorschau',
    component: () => import('./components/views/Designvorschau/Designvorschau.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/unterricht-planen/arbeitsauftraege',
    name: 'arbeitsauftraege-planen',
    component: () => import('./components/views/Arbeitsauftraege/Arbeitsauftraege.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/grundlagen-einpunktperspektive',
    name: '3tgg12-grundlagen-einpunktperspektive',
    component: () => import('./components/views/TGG12/EinpunktperspektiveArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/einpunktperspektive-produktdesign',
    name: '3tgg12-einpunktperspektive-produktdesign',
    component: () => import('./components/views/TGG12/EinpunktperspektiveProduktdesign.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/dreiseitenansicht',
    name: '3tgg12-dreiseitenansicht',
    component: () => import('./components/views/TGG12/Dreiseitenansicht.vue'),
    meta: { requiresAuth: true }
  },
  ...(import.meta.env.DEV ? [{
    path: '/entwurf-vorschau',
    name: 'entwurf-vorschau',
    component: () => import('./components/views/MainApplication/EntwurfVorschau.vue'),
    meta: { requiresAuth: true }
  }] : []),
  {
    path: '/3tgg12_Admin',
    name: '3tgg12-admin',
    component: () => import('./components/views/TGG12/TGG12.vue'),
    props: { admin: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/korrekturvorschlaege-klassenarbeit-01',
    name: 'met-korrekturvorschlaege-klassenarbeit-01',
    component: () => import('./components/views/BKGD1MET/BewertungsentwuerfeKlassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-met/bewertungsbogen-klassenarbeit-01',
    name: 'met-bewertungsbogen-klassenarbeit-01',
    component: () => import('./components/views/BKGD1MET/BewertungsbogenKlassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/plakatwettbewerb-zeichenanalyse',
    name: '3tgg12-plakatwettbewerb-zeichenanalyse',
    component: () => import('./components/views/TGG12/PlakatwettbewerbArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/notengebung',
    name: 'notengebung',
    component: () => import('./components/views/Notengebung/Notengebung.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/schulwiki/krank-bei-klassenarbeiten',
    name: 'schulwiki-krank-bei-klassenarbeiten',
    component: () => import('./components/views/Schulwiki/KrankBeiKlassenarbeiten.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/unterricht-planen/phasenuebersicht',
    component: () => import('./components/views/Unterrichtsbaukasten/Phasenuebersicht.vue')
  },
  {
    path: '/unterricht-planen/unterrichtsbaukasten',
    name: 'unterrichtsbaukasten',
    component: () => import('./components/views/Unterrichtsbaukasten/Unterrichtsbaukasten.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/arbeitsblatt-ikon-index-symbol',
    name: '3tgg12-arbeitsblatt-ikon-index-symbol',
    component: () => import('./components/views/TGG12/IkonIndexSymbolArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zeichen-objekt-interpretant',
    name: '3tgg12-zeichen-objekt-interpretant',
    component: () => import('./components/views/TGG12/ZeichenObjektInterpretant.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zeichen-und-bezeichnetes',
    name: '3tgg12-zeichen-und-bezeichnetes',
    component: () => import('./components/views/TGG12/ZeichenUndBezeichnetes.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/ikon-und-symbol',
    name: '3tgg12-ikon-und-symbol',
    component: () => import('./components/views/TGG12/IkonUndSymbol.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/zeichen-spiel',
    name: '3tgg12-zeichen-spiel',
    component: () => import('./components/views/TGG12/ZeichenSpiel.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg12/klassenarbeit-01',
    name: 'tgg12-klassenarbeit-01',
    component: () => import('./components/views/TGG12/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/3tgg1-2',
    name: 'designvorlage-klassenarbeit-tgg12',
    component: () => import('./components/views/Designvorlagen/DesignvorlageKlassenarbeitTGG12.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/3bkgd1-1-met',
    name: 'designvorlage-klassenarbeit-met',
    component: () => import('./components/views/Designvorlagen/DesignvorlageKlassenarbeitTGG12.vue'),
    props: { met: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-grd/indesign-seiten-uebernehmen',
    name: 'grd-indesign-seiten-uebernehmen',
    component: () => import('./components/views/BKGD1GRD/SeitenUebernehmenArbeitsblatt.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3bkgd1-1-grd/klassenarbeit-01',
    name: 'grd-klassenarbeit-01',
    component: () => import('./components/views/BKGD1GRD/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/3bkgd1-1-grd',
    name: 'designvorlage-klassenarbeit-grd',
    component: () => import('./components/views/Designvorlagen/DesignvorlageKlassenarbeitGRD.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/1bfd1/kaefer-retuschieren',
    name: 'kaefer-retuschieren',
    component: () => import('./components/views/BFD1/KaeferRetuschieren.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/1bfd1/klassenarbeit-01',
    name: 'bfd1-klassenarbeit-01',
    component: () => import('./components/views/BFD1/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/1bfd1/umfang-klassenarbeit-01',
    name: 'umfang-klassenarbeit-01',
    component: () => import('./components/views/BFD1/UmfangKlassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/3bkgd1-1-grd',
    name: 'designvorlage-a4-grd',
    component: () => import('./components/views/Designvorlagen/DesignvorlageA4GRD.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/3bkgd1-1-met',
    name: 'designvorlage-a4-met',
    component: () => import('./components/views/Designvorlagen/DesignvorlageA4.vue'),
    props: { met: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeiten/1bfd1-bpk',
    name: 'designvorlage-klassenarbeit-bpk',
    component: () => import('./components/views/Designvorlagen/DesignvorlageKlassenarbeitBPK.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/1bfd1-bpk',
    name: 'designvorlage-a4-bpk',
    component: () => import('./components/views/Designvorlagen/DesignvorlageA4BPK.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4',
    name: 'designvorlage-a4',
    component: () => import('./components/views/Designvorlagen/DesignvorlageA4.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/klassenarbeit/3tgg2',
    name: 'designvorlage-klassenarbeit-tgg2',
    component: () => import('./components/views/Designvorlagen/DesignvorlageKlassenarbeitTGG12.vue'),
    props: { tgg2: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/designvorlagen/a4/3tgg2',
    name: 'designvorlage-a4-tgg2',
    component: () => import('./components/views/Designvorlagen/DesignvorlageA4.vue'),
    props: { tgg2: true },
    meta: { requiresAuth: true }
  },
  {
    path: '/pruefungen/paedagogik-psychologie',
    name: 'pruefung-paedagogik-psychologie',
    component: () => import('./components/views/PaedagogikPruefung/PaedagogikPruefung.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/pausenalarm',
    name: 'pausenalarm',
    component: () => import('./components/views/MainApplication/PausenalarmPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/verlaufsplaene/repraesentationsformen-von-zeichen',
    name: 'verlaufsplan-repraesentationsformen-von-zeichen',
    component: () => import('./components/views/Verlaufsplaene/RepraesentationsformenVonZeichen.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/verlaufsplaene/3d-druck',
    component: () => import('./components/views/Verlaufsplaene/VerlaufsplanPage.vue'),
    props: { topic: '3d-druck' },
    meta: { requiresAuth: true }
  },
  {
    path: '/verlaufsplaene/kopierstempel-in-photoshop',
    component: () => import('./components/views/Verlaufsplaene/VerlaufsplanPage.vue'),
    props: { topic: 'kopierstempel' },
    meta: { requiresAuth: true }
  },
  {
    path: '/verlaufsplaene/gesetz-der-geschlossenheit',
    component: () => import('./components/views/Verlaufsplaene/VerlaufsplanPage.vue'),
    props: { topic: 'geschlossenheit' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene',
    component: () => import('./components/views/Stoffverteilungsplaene/views/Stoffverteilungsplaene.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/pruefungszeitraeume',
    component: () => import('./components/views/Stoffverteilungsplaene/views/Pruefungszeitraeume.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3tgg1-2',
    component: () => import('./components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3tgg1-2' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3tgg2',
    component: () => import('./components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3tgg2' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3bkgd1-1',
    component: () => import('./components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3bkgd1-1' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/3bkgd1-1-met',
    component: () => import('./components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '3bkgd1-1-met' },
    meta: { requiresAuth: true }
  },
  {
    path: '/stoffverteilungsplaene/1bfd1-bpk',
    component: () => import('./components/views/Stoffverteilungsplaene/views/StoffverteilungsplanDetail.vue'),
    props: { planId: '1bfd1-bpk' },
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg2/entwicklung-einer-app-design-thinking/admin',
    name: '3tgg2-design-thinking-admin',
    component: () => import('./components/views/TGG2/DesignThinkingAdmin.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/klassenarbeit-01',
    name: '3tgg2-klassenarbeit-01',
    component: () => import('./components/views/TGG2/Klassenarbeit01.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/3tgg2',
    name: '3tgg2',
    component: () => import('./components/views/TGG2/TGG2.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/entwicklung-einer-app-design-thinking/klickdummy/:variant(a|b|c)',
    name: '3tgg2-design-thinking-klickdummy',
    component: () => import('./components/views/TGG2/prototypeTest/MealPrototype.vue'),
    props: true,
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten',
    name: '3tgg2-web-app-gestalten',
    component: () => import('./components/views/TGG2/WebAppGestalten.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten/tutorial/1/:step([1-3])?',
    name: '3tgg2-figma-tutorial-1',
    component: () => import('./components/views/TGG2/FigmaErsterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten/tutorial/2/:step(11|10|[1-9])?',
    name: '3tgg2-figma-tutorial-2',
    component: () => import('./components/views/TGG2/FigmaZweiterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/web-app-gestalten/tutorial/3/:step([1-9])?',
    name: '3tgg2-figma-tutorial-3',
    component: () => import('./components/views/TGG2/FigmaDritterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg2/entwicklung-einer-app-design-thinking',
    name: '3tgg2-design-thinking',
    component: () => import('./components/views/TGG2/DesignThinking.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/kahoot-farbmischsysteme-programme-bkgd',
    name: 'bkgd-live-quiz',
    component: () => import('./components/views/BKGDQuiz/BKGDQuiz.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1',
    name: '1bfd1',
    component: () => import('./components/views/BFD1/BFD1.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik',
    name: '1bfd1-medientechnik',
    component: () => import('./components/views/Medientechnik/PhotoshopPage.vue'),
    props: { level: 'overview' },
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop',
    name: '1bfd1-photoshop',
    component: () => import('./components/views/Medientechnik/PhotoshopPage.vue'),
    props: { level: 'photoshop' },
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop/mini-tutorials',
    name: '1bfd1-photoshop-mini',
    component: () => import('./components/views/Medientechnik/PhotoshopPage.vue'),
    props: { level: 'mini' },
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/medientechnik/adobe-photoshop/lerninhalte',
    name: '1bfd1-photoshop-lerninhalte',
    component: () => import('./components/views/Medientechnik/PhotoshopPage.vue'),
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
    component: () => import('./components/views/Medientechnik/KopierstempelTutorial.vue'),
    props: route => ({ step: Number(route.params.step) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/1bfd1/layouts-und-wirkung',
    name: '1bfd1-layouts',
    component: () => import('./components/views/BFD1/Layouts.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-punktportraits',
    name: '3tgg12-punktportraits',
    component: () => import('./components/views/TGG12/Punktportraits.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-linienportraits',
    name: '3tgg12-linienportraits',
    component: () => import('./components/views/TGG12/Linienportraits.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-flaechenportraits',
    name: '3tgg12-flaechenportraits',
    component: () => import('./components/views/TGG12/Flaechenportraits.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-sehvorgang',
    name: '3tgg12-sehvorgang',
    component: () => import('./components/views/TGG12/Sehvorgang.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-andere-geschichte-farbensehen',
    name: '3tgg12-andere-geschichte-farbensehen',
    component: () => import('./components/views/TGG12/AndereGeschichteFarbensehen.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-zusatzaufgabe',
    name: '3tgg12-zusatzaufgabe',
    component: () => import('./components/views/TGG12/Zusatzaufgabe.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/helligkeit-und-saettigung',
    name: '3tgg12-helligkeit-und-saettigung',
    component: () => import('./components/views/TGG12/HelligkeitUndSaettigung.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/farbe',
    name: '3tgg12-farbe',
    component: () => import('./components/views/TGG12/Farbe.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/semiotische-analyse',
    name: '3tgg12-semiotische-analyse',
    component: () => import('./components/views/TGG12/SemiotischeAnalyse.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/semiotik',
    name: '3tgg12-semiotik',
    component: () => import('./components/views/TGG12/Semiotik.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/rueckblick',
    name: '3tgg12-rueckblick',
    component: () => import('./components/views/TGG12/Rueckblick.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/gestaltgesetze',
    name: '3tgg12-gestaltgesetze',
    component: () => import('./components/views/TGG12/GestaltgesetzeDokument.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/projektion-nach-din-iso-5456/:step([1-5])',
    name: '3tgg12-projektion-schritt',
    component: () => import('./components/views/TGG12/ProjektionTutorial.vue'),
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
    component: () => import('./components/views/TGG12/TGG12.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/3tgg12/visuelle-kommunikation-punkt-und-linie',
    name: '3tgg12-punkt-und-linie',
    component: () => import('./components/views/TGG12/PunktUndLinie.vue'),
    meta: { requiresAuth: false }
  },
  { path: '/freecreatures', name: 'free-creatures', component: () => import('./components/views/Rally/FreeCreatures.vue'), meta: { requiresAuth: false } },
  { path: '/farbmischsysteme', name: 'farbmischsysteme', component: () => import('./components/views/Farbmischsysteme/Farbmischsysteme.vue'), meta: { requiresAuth: false } },
  {
    path: '/rally',
    name: 'rally',
    component: () => import('./components/views/Rally/Rally.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik',
    name: 'medientechnik',
    component: () => import('./components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'overview' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma',
    name: 'medientechnik-figma',
    component: () => import('./components/views/Medientechnik/FigmaPage.vue'),
    props: { level: 'overview' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/weihnachtsbuch/:step([1-9])?',
    name: 'medientechnik-figma-weihnachtsbuch',
    component: () => import('./components/views/Medientechnik/FigmaWeihnachtsbuch.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/plakatausstellung/:step([1-8])?',
    name: 'medientechnik-figma-plakatausstellung',
    component: () => import('./components/views/Medientechnik/FigmaPlakatausstellung.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/lerninhalte',
    name: 'medientechnik-figma-lerninhalte',
    component: () => import('./components/views/Medientechnik/FigmaPage.vue'),
    props: { level: 'lessons' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/1/:step([1-3])?',
    name: 'medientechnik-figma-tutorial-1',
    component: () => import('./components/views/Medientechnik/FigmaErsterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/3/:step([1-9])?',
    name: 'medientechnik-figma-tutorial-3',
    component: () => import('./components/views/Medientechnik/FigmaDritterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/4/:step([1-8])?',
    name: 'medientechnik-figma-tutorial-4',
    component: () => import('./components/views/Medientechnik/FigmaVierterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/figma/tutorial/2/:step(11|10|[1-9])?',
    name: 'medientechnik-figma-tutorial-2',
    component: () => import('./components/views/Medientechnik/FigmaZweiterSchritt.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/grundlagen',
    name: 'medientechnik-grundlagen',
    component: () => import('./components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'basics' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/grundlagen/imac',
    name: 'medientechnik-imac-grundlagen',
    component: () => import('./components/views/Medientechnik/IMacGrundlagen.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign',
    name: 'medientechnik-indesign',
    component: () => import('./components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'indesign' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/klassenarbeit-01/:step([1-6])?',
    name: 'indesign-klassenarbeit-01',
    component: () => import('./components/views/Medientechnik/Klassenarbeit01.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/probe-klassenarbeit/:step([1-6])?',
    name: 'indesign-probe-klassenarbeit',
    component: () => import('./components/views/Medientechnik/ProbeKlassenarbeit.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials',
    name: 'indesign-mini-tutorials',
    component: () => import('./components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'mini' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/arbeitsoberflaeche-einrichten/:step([1-6])?',
    name: 'indesign-arbeitsoberflaeche-einrichten',
    component: () => import('./components/views/Medientechnik/ArbeitsoberflaecheTutorial.vue'),
    props: route => ({ step: Number(route.params.step || 1) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/text-um-form',
    name: 'indesign-textumfluss',
    component: () => import('./components/views/Medientechnik/TextumflussTutorial.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/bild-und-rahmen',
    name: 'indesign-bild-und-rahmen',
    component: () => import('./components/views/Medientechnik/BildUndRahmenTutorial.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/mini-tutorials/textrahmen-automatisch-anpassen',
    name: 'indesign-textrahmen-automatisch-anpassen',
    component: () => import('./components/views/Medientechnik/TextrahmenAnpassenTutorial.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/lerninhalte',
    name: 'medientechnik-indesign-lerninhalte',
    component: () => import('./components/views/Medientechnik/MedientechnikPage.vue'),
    props: { level: 'lessons' },
    meta: { requiresAuth: false }
  },
  {
    path: '/medientechnik/adobe-indesign/broschuere/:step([1-9])',
    name: 'indesign-broschuere-schritt',
    component: () => import('./components/views/Medientechnik/BroschuereTutorial.vue'),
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
    component: () => import('./components/views/Medientechnik/Veranstaltungsflyer.vue'),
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
    component: () => import('./components/views/Medientechnik/TypografischesPlakat.vue'),
    props: route => ({ step: Number(route.params.step) }),
    meta: { requiresAuth: false }
  },
  {
    path: '/hardwarekomponenten',
    name: 'hardwarekomponenten',
    component: () => import('./components/views/Hardwarekomponenten/Hardwarekomponenten.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/programme-medientechnik-erstes-jahr',
    name: 'programme-medientechnik',
    component: () => import('./components/views/MedientechnikProgramme/MedientechnikProgramme.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/pruefung-schulrecht-schulorganisation',
    name: 'pruefung-schulrecht',
    component: () => import('./components/views/PruefungSchulrecht/PruefungSchulrecht.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/login',
    name: 'LoginPage',
    component: () => import('./components/views/LoginPage/LoginPage.vue')
  },

  {
    path: '/chaos',
    name: 'chaos',
    component: () => import('./components/views/ChaosPage/ChaosPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/variablefont',
    name: 'variablefont',
    component: () => import('./components/views/VariableFontPage/VariableFontPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/bridgepage',
    name: 'bridgepage',
    component: () => import('./components/views/BridgePage/BridgePage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/bkgdpage',
    name: 'bkgdpage',
    component: () => import('./components/views/BKGDPage/BKGDPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/bkgdpage/portfolio/:name',
    name: 'bkgdportfolio',
    component: () => import('./components/views/BKGDPage/PortfolioPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/bkgdpage/portfolio/:name/illustration-wueste',
    name: 'bkgdprojectwueste',
    component: () => import('./components/views/BKGDPage/WuesteProjectPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/conversepage',
    name: 'conversepage',
    component: () => import('./components/views/ConversePage/ConversePage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/3dprint',
    name: '3dprint',
    component: () =>
      import('./components/views/ThreeDPrint/ThreeDPrint.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/game',
    name: 'game',
    component: () =>
      import('./components/views/ThreeDPrint/GamePage/GamePage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/fdm',
    name: 'fdm',
    component: () =>
      import('./components/views/ThreeDPrint/FDMPage/FDMPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/sla',
    name: 'sla',
    component: () =>
      import('./components/views/ThreeDPrint/SLAPage/SLAPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/sls',
    name: 'sls',
    component: () =>
      import('./components/views/ThreeDPrint/SLSPage/SLSPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/results',
    name: 'results',
    component: () =>
      import('./components/views/ThreeDPrint/ResultsPage/ResultsPage.vue'),
    meta: { requiresAuth: false }
  },

  {
    path: '/',
    name: 'home',
    component: () =>
      import('./components/views/MainApplication/MainApplication.vue'),
    meta: { requiresAuth: true }
  }
]

if (import.meta.env.DEV) {
  routes.push({
    path: '/sitzplaene/:classId?',
    name: 'sitzplaene-dev',
    props: true,
    component: () => import('./components/views/MainApplication/SitzplaeneDev.vue'),
    meta: { requiresAuth: true }
  })
}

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
  const isAuthenticated = store.getters.isAuthenticated
  console.log('isAuthenticated:', isAuthenticated)
  return isAuthenticated
}

app.use(router)
app.use(store)

const removeNewTabLinks = installNewTabLinks()
if (import.meta.hot) import.meta.hot.dispose(removeNewTabLinks)

app.mount('#app')

window.addEventListener('gesturestart', e => e.preventDefault())
window.addEventListener('gesturechange', e => e.preventDefault())
window.addEventListener('gestureend', e => e.preventDefault())
