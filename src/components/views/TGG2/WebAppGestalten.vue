<template>
  <main class="media-page"><div class="page-shell">
    <nav class="breadcrumbs" aria-label="Seitennavigation"><RouterLink to="/">Schule</RouterLink><span aria-hidden="true">/</span><RouterLink :to="{ name: '3tgg2' }">3TGG2</RouterLink></nav>
    <header><p class="eyebrow">3TGG2</p><h1>Web-App gestalten</h1></header>
    <div class="topic-list">
      <div class="topic-link"><RouterLink class="topic-card-link" :to="{ name: '3tgg2-figma-tutorial-1' }" aria-label="1. Figma kennenlernen und anmelden öffnen"></RouterLink><span class="topic-card-text">1. Figma kennenlernen und anmelden<small>Figma einordnen und sich mit der Schul-E-Mail-Adresse anmelden.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" :to="{ name: '3tgg2-figma-tutorial-2' }" aria-label="2. Designdatei, Oberfläche und Navigation öffnen"></RouterLink><span class="topic-card-text">2. Designdatei, Oberfläche und Navigation<small>Teams und Ordner kennenlernen und eine Designdatei anlegen.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" :to="{ name: '3tgg2-figma-tutorial-3' }" aria-label="3. Startseite nach Vorlage in Figma gestalten öffnen"></RouterLink><span class="topic-card-text">3. Startseite nach Vorlage in Figma gestalten<small>In zwei Doppelstunden eine Smartphone-Startseite in Figma nachbauen.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" :to="{ name: '3tgg2-app-in-figma-gestalten' }" aria-label="4. App in Figma gestalten Teil 1 öffnen"></RouterLink><span class="topic-card-text">4. App in Figma gestalten Teil 1<small>Einen App-Namen finden und einen Startbildschirm in Figma gestalten.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
    </div>
  </div></main>
</template>

<style scoped>
/* Gestaltung wie die Figma-Seite in Medientechnik */
@import '../Medientechnik/mediaPage.css';
.media-page { background: #fff7f6; }
.media-page, .media-page :deep(*) { -webkit-user-select: text; user-select: text; }
.eyebrow { color: #82413f; }
.topic-link { position: relative; }
.topic-card-link { position: absolute; inset: 0; border-radius: inherit; }
.topic-card-text { position: relative; -webkit-user-select: text; user-select: text; cursor: text; }
.topic-card-arrow { position: relative; pointer-events: none; }
.topic-link { background: #ffe9e7; border-color: #f4b7b4; border-top-color: #ee7d7a; }
.topic-link:hover { background: #fbd2cf; }
a:focus-visible { outline-color: #a34b48; }
</style>
