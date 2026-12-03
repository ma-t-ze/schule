<script setup>
defineProps({ level: { type: String, default: 'overview' } })
const lessons = [
  ['Figma und InDesign im Vergleich, Anmeldung mit der Schul-E-Mail-Adresse', 'Figma einordnen und sich mit dem Schulkonto anmelden'],
  ['Designdatei anlegen, Oberfläche und Navigation', 'Eine Datei erstellen und sich auf der Arbeitsfläche orientieren'],
  ['Frames: Bildschirmformate und eigene Größen', 'Einen Arbeitsbereich für ein Bildschirmdesign anlegen'],
  ['Formen, Füllungen, Konturen und Ecken', 'Einfache Gestaltungselemente erstellen'],
  ['Auswählen, verschieben, skalieren und duplizieren', 'Objekte gezielt bearbeiten'],
  ['Textwerkzeug und Typografie', 'Lesbare Überschriften und Texte gestalten'],
  ['Bilder einfügen, zuschneiden und anpassen', 'Bilder in ein Layout integrieren'],
  ['Ebenen, Reihenfolge, Gruppen und Benennung', 'Eine Datei übersichtlich organisieren'],
  ['Ausrichten, Abstände und Layout-Hilfen', 'Elemente präzise anordnen'],
  ['Auto Layout: Abstände und Ausrichtung', 'Elemente flexibel zusammenstellen'],
  ['Komponenten und Instanzen', 'Wiederverwendbare Elemente erstellen'],
  ['Mehrere Ansichten und Seiten', 'Ein zusammenhängendes Bildschirmkonzept aufbauen'],
  ['Prototyping: Verbindungen und Interaktionen', 'Ansichten zu einem klickbaren Prototyp verbinden'],
  ['Präsentieren, testen und Feedback', 'Den Prototyp prüfen und verbessern'],
  ['Exportieren und Teilen', 'Gestaltungsergebnisse passend ausgeben und weitergeben']
]
</script>

<template>
  <main class="media-page"><div class="page-shell">
    <nav class="breadcrumbs" aria-label="Seitennavigation"><RouterLink to="/">Schule</RouterLink><span aria-hidden="true">/</span><RouterLink to="/medientechnik">3BKGD1_1_MET</RouterLink><template v-if="level === 'lessons'"><span aria-hidden="true">/</span><RouterLink to="/medientechnik/figma">Figma</RouterLink></template></nav>
    <header><p class="eyebrow">MEDIENTECHNIK</p><h1>{{ level === 'overview' ? 'Figma' : 'Übersicht Lerninhalte' }}</h1></header>
    <div v-if="level === 'overview'" class="topic-list">
      <div class="topic-link"><RouterLink class="topic-card-link" to="/medientechnik/figma/weihnachtsbuch" aria-label="Projektarbeit – Animiertes Mix-and-Match-Plakat öffnen"></RouterLink><span class="topic-card-text">Projektarbeit – Animiertes Mix-and-Match-Plakat<small>Weihnachtskreaturen aus drei Teilen gestalten und zufällig kombinieren.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" to="/medientechnik/figma/lerninhalte" aria-label="Übersicht Lerninhalte öffnen"></RouterLink><span class="topic-card-text">Übersicht Lerninhalte<small>Figma für Anfängerinnen und Anfänger in 15 Schritten.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" to="/medientechnik/figma/tutorial/1" aria-label="1. Figma kennenlernen und anmelden öffnen"></RouterLink><span class="topic-card-text">1. Figma kennenlernen und anmelden<small>Figma einordnen und sich mit der Schul-E-Mail-Adresse anmelden.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" to="/medientechnik/figma/tutorial/2" aria-label="2. Designdatei, Oberfläche und Navigation öffnen"></RouterLink><span class="topic-card-text">2. Designdatei, Oberfläche und Navigation<small>Teams und Ordner kennenlernen und eine Designdatei anlegen.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" to="/medientechnik/figma/tutorial/3" aria-label="3. Startseite nach Vorlage in Figma gestalten öffnen"></RouterLink><span class="topic-card-text">3. Startseite nach Vorlage in Figma gestalten<small>In zwei Doppelstunden eine Smartphone-Startseite in Figma nachbauen.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
      <div class="topic-link"><RouterLink class="topic-card-link" to="/medientechnik/figma/tutorial/4" aria-label="4. Kategorieseite nach Vorlage gestalten öffnen"></RouterLink><span class="topic-card-text">4. Kategorieseite nach Vorlage gestalten<small>Ebenen organisieren und Elemente gleichmäßig ausrichten.</small></span><span class="topic-card-arrow" aria-hidden="true">→</span></div>
    </div>
    <section v-else aria-labelledby="learning-title">
      <h2 id="learning-title">Lernreihenfolge für Figma</h2>
      <p>Das Tutorial entsteht Schritt für Schritt. Die ersten neun Lerninhalte werden in den verfügbaren Tutorials behandelt.</p>
      <div class="table-scroll" tabindex="0" role="region" aria-labelledby="learning-title"><table>
        <thead><tr><th scope="col">Schritt</th><th scope="col">Funktionen und Werkzeuge</th><th scope="col">Lernziel</th></tr></thead>
        <tbody><tr v-for="(lesson, index) in lessons" :key="index"><th scope="row">{{ index + 1 }}</th><td><RouterLink v-if="index < 9" :to="`/medientechnik/figma/tutorial/${index < 2 ? index + 1 : index < 7 ? 3 : 4}`">{{ lesson[0] }}</RouterLink><template v-else>{{ lesson[0] }}</template></td><td>{{ lesson[1] }}</td></tr></tbody>
      </table></div>
    </section>
  </div></main>
</template>
<style scoped>
@import './mediaPage.css';
.media-page { background: #fff7f6; }
.media-page, .media-page :deep(*) { -webkit-user-select: text; user-select: text; }
.eyebrow { color: #82413f; }
.topic-link { position: relative; }
.topic-card-link { position: absolute; inset: 0; border-radius: inherit; }
.topic-card-text { position: relative; -webkit-user-select: text; user-select: text; cursor: text; }
.topic-card-arrow { position: relative; pointer-events: none; }
.topic-link { background: #ffe9e7; border-color: #f4b7b4; border-top-color: #ee7d7a; }
.topic-link:hover, thead { background: #fbd2cf; }
thead, tbody th { color: #703633; }
tbody tr:nth-child(even) { background: #fff4f2; }
.table-scroll { border-color: #f1c3c0; }
:is(a,.table-scroll):focus-visible { outline-color: #a34b48; }
</style>
