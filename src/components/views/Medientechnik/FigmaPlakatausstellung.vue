<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
const props = defineProps({ step: { type: Number, default: 1 } })
const heading = ref(null)
const firstS = ref(null)
const finalS = ref(null)
const flight = ref({ x: 0, y: 0 })
let titleObserver
async function measureLetters() {
  await nextTick()
  titleObserver?.disconnect()
  if (!firstS.value || !finalS.value) return
  const measure = () => { const a = firstS.value?.getBoundingClientRect(), b = finalS.value?.getBoundingClientRect(); if (a && b) flight.value = { x: b.left - a.left, y: b.top - a.top } }
  measure()
  titleObserver = new ResizeObserver(measure)
  titleObserver.observe(firstS.value.parentElement.parentElement)
}
onMounted(measureLetters)
onBeforeUnmount(() => titleObserver?.disconnect())
const link = step => ({ name: 'medientechnik-figma-plakatausstellung', params: { step } })
const steps = [
  { title: 'Aufgabe und Ziel kennenlernen', intro: 'Gestalte ein animiertes Plakat für die Plakatausstellung. Der Entwurf unten ist ein Beispiel; Farben, Anordnung und Bewegung kannst du selbst gestalten.', instructions: ['Die Überschrift lautet „First Moves.“. Sie soll sich bewegen und dabei gut lesbar bleiben.', 'Ergänze die Angaben „Berufskolleg Grafikdesign – 01“, „CHS Karlsruhe“ und „Animationsklasse“.', 'Ergänze deinen Namen auf dem Plakat, zum Beispiel „Max Mustermann“.', 'Gestalte zusätzlich animierte geometrische Formen mit farbigen Konturen. Die Animation soll automatisch ablaufen und sich wiederholen.'], check: 'Du kennst die Pflichtangaben und erkennst, welche Elemente animiert werden sollen.' },
  { title: 'Datei und Plakatformat anlegen', intro: 'Das Plakat läuft später auf einem Bildschirm mit 1080 × 1920 Pixeln im Hochformat. Lege den Frame deshalb genau in diesem Format an.', instructions: ['Öffne Figma und erstelle eine neue Design-Datei. Benenne sie „Plakatausstellung_Nachname“.', 'Aktiviere das Frame-Werkzeug mit F und ziehe einen hochformatigen Frame auf. Stelle rechts die Breite auf 1080 px und die Höhe auf 1920 px ein.', 'Benenne den Frame „Plakat 01“ und wähle eine Hintergrundfarbe. Aktiviere bei ausgewähltem Frame „Clip content“, damit bewegte Elemente am Rand des Plakats abgeschnitten werden.'], check: 'Dein Frame ist genau 1080 px breit und 1920 px hoch, benannt und mit einer Hintergrundfarbe versehen.' },
  { title: 'Überschrift gestalten', intro: 'Die Überschrift ist der Blickfang deines Plakats.', instructions: ['Wähle das Textwerkzeug mit T und schreibe „First Moves.“ in den Frame.', 'Wähle eine gut lesbare Schrift und gestalte die Überschrift deutlich größer als die übrigen Angaben. Lege Schriftgröße, Zeilenumbruch und Ausrichtung fest.', 'Lege die Buchstaben und den Punkt als einzelne Textfelder an. Ordne sie zu „First Moves.“ an und benenne jede Ebene eindeutig, damit du die Abstände in der Animation verändern kannst.'], check: '„First Moves.“ ist gut lesbar und die Buchstaben sind als einzelne, eindeutig benannte Ebenen angelegt.' },
  { title: 'Informationen und Beschreibung ergänzen', intro: 'Die weiteren Texte erklären, wer das Plakat gestaltet hat und worum es geht.', instructions: ['Erstelle separate Textfelder für „Berufskolleg Grafikdesign – 01“, „CHS Karlsruhe“ und „Animationsklasse“.', 'Ergänze deinen Namen als eigenes Textfeld, zum Beispiel „Max Mustermann“. Wähle eine passende Schrift und platziere ihn gut lesbar.', 'Ordne die Angaben mit ausreichendem Abstand zum Rand an. Sie sollen klar hinter der Überschrift zurücktreten, aber lesbar bleiben.', 'Benenne die Textebenen, zum Beispiel „Klasse“, „Schule“, „Animationsklasse“ und „Name“.'], check: 'Alle vier Angaben sind vorhanden, richtig geschrieben und gut lesbar.' },
  { title: 'Geometrische Formen gestalten', intro: 'Farbige Konturen und einfache Formen bilden eine bewegte Komposition.', instructions: ['Erstelle mehrere Formen, zum Beispiel Kreise, abgerundete Rechtecke und Linien. Nutze die Formwerkzeuge in Figma.', 'Entferne bei einigen Formen die Füllung und gib ihnen eine kräftige pinke oder orange Kontur. Stelle bei Bedarf abgerundete Ecken und Linienenden ein.', 'Benenne die Ebenen eindeutig, zum Beispiel „Kreis“, „Quadrat“ und „Linie“. Ordne die Formen so an, dass die Plakatangaben lesbar bleiben.'], check: 'Mehrere benannte geometrische Formen mit farbigen Konturen ergänzen das Plakat.' },
  { title: 'Zweiten Bewegungszustand gestalten', intro: 'Smart Animate vergleicht passende Ebenen in zwei Frames.', instructions: ['Wähle den gesamten Frame „Plakat 01“ aus und dupliziere ihn. Benenne die Kopie „Plakat 02“.', 'Platziere im ersten Frame ein zusätzliches S über dem S von „First“. Verschiebe dieses zusätzliche S im zweiten Frame hinter „Move“, sodass „First Moves.“ entsteht. Das ursprüngliche S in „First“ bleibt stehen.', 'Verschiebe, drehe oder skaliere die geometrischen Formen im zweiten Frame. Beim Übergang zurück zu Frame 01 bewegen sie sich wieder in ihre Ausgangslage.', 'Lass die übrigen Texte an derselben Stelle. Prüfe, dass die animierten Ebenen in beiden Frames dieselben Namen und dieselbe Hierarchie haben.'], check: 'Beide Frames zeigen denselben Plakataufbau; Titel und Formen stehen in unterschiedlichen Positionen.' },
  { title: 'Animation verbinden und wiederholen', intro: 'Verknüpfe beide Frames zu einer automatischen Bewegung.', instructions: ['Wähle „Plakat 01“, öffne rechts den Reiter „Prototype“ und ziehe die Verbindung zum Frame „Plakat 02“.', 'Stelle als Auslöser „After delay“ ein, zum Beispiel 500 ms. Wähle als Aktion „Navigate to“ und als Animation „Smart animate“. Stelle zum Beispiel „Ease in and out“ und 1200 ms ein.', 'Verbinde anschließend „Plakat 02“ zurück mit „Plakat 01“. Verwende erneut „After delay“, „Navigate to“ und „Smart animate“, damit die Bewegung als Schleife weiterläuft.', 'Starte die Vorschau über „Present“ und beobachte den Übergang in beide Richtungen.'], check: 'Titel und Formen bewegen sich automatisch zwischen beiden Zuständen und die Animation wiederholt sich.' },
  { title: 'Prüfen und präsentieren', intro: 'Prüfe Gestaltung und Bewegung gemeinsam als fertiges Plakat.', instructions: ['Kontrolliere alle Texte: „First Moves.“, „Berufskolleg Grafikdesign – 01“, „CHS Karlsruhe“, „Animationsklasse“ und deinen Namen.', 'Prüfe in der Präsentationsansicht, ob die Überschrift und die Formen sichtbar animiert werden, die übrigen Texte lesbar bleiben und die Schleife sauber zurückläuft.', 'Falls ein Element springt oder überblendet, vergleiche seine Ebenennamen, seine Position in der Ebenenhierarchie und seine Eigenschaften in beiden Frames. Passe die Dauer bei Bedarf an.', 'Teile den Prototyp-Link gemäß der Vorgabe deiner Lehrkraft. Ein PNG-Export zeigt nur einen einzelnen Zustand; prüfe einen gewünschten Videoexport gesondert.'], check: 'Dein Prototyp zeigt ein lesbares Plakat mit animierter Überschrift, geometrischen Formen und allen Pflichtangaben.' }
]
const current = computed(() => steps[props.step - 1])
watch(() => props.step, async () => { await nextTick(); heading.value?.focus(); await measureLetters() })
</script>
<template>
  <main class="lesson-page"><div class="shell">
    <RouterLink to="/medientechnik/figma" class="back">← Figma</RouterLink>
    <header><p class="eyebrow">FIGMA · PLAKATAUSSTELLUNG · SCHRITT {{ step }} VON {{ steps.length }}</p><h1 ref="heading" tabindex="-1">Plakatausstellung</h1><p class="goal">Gestalte ein animiertes Plakat mit bewegter Typografie und geometrischen Formen für einen Bildschirm im Hochformat (1080 × 1920 px).</p></header>
    <nav class="step-links" aria-label="Schritte dieses Tutorials"><RouterLink v-for="(item, index) in steps" :key="item.title" :to="link(index + 1)" :aria-current="step === index + 1 ? 'step' : undefined" :aria-label="`Schritt ${index + 1}: ${item.title}`">{{ index + 1 }}</RouterLink></nav>
    <figure v-if="step === 1" class="poster-reference"><div class="poster" aria-label="Animiertes Gestaltungsbeispiel: First Moves. Berufskolleg Grafikdesign – 01, CHS Karlsruhe, Animationsklasse.">
      <div class="poster-top"><span>BERUFSKOLLEG<br>GRAFIKDESIGN – 01<br>ANIMATIONSKLASSE</span><span>CHS<br>KARLSRUHE</span></div>
      <div class="poster-animation" aria-hidden="true">
        <div class="shape-tile"><svg viewBox="0 0 100 100"><path class="heart" d="M50 79 L22 49 C8 34 14 17 28 16 C38 15 44 21 50 30 C56 21 62 15 72 16 C86 17 92 34 78 49 Z" /></svg></div>
        <div class="shape-tile"><svg viewBox="0 0 100 100"><rect class="square square-one" x="22" y="22" width="56" height="56" rx="8" /><rect class="square square-two" x="22" y="22" width="56" height="56" rx="8" /></svg></div>
        <div class="shape-tile"><svg viewBox="0 0 100 100"><circle class="ring" cx="50" cy="50" r="32" /><circle class="orbit-dot" cx="50" cy="18" r="4" /></svg></div>
        <div class="shape-tile"><svg viewBox="0 0 100 100"><path class="vertical-line line-one" d="M25 25 V75" /><path class="vertical-line line-two" d="M50 25 V75" /><path class="vertical-line line-three" d="M75 25 V75" /></svg></div>
        <div class="shape-tile"><svg viewBox="0 0 100 100"><circle class="inner-ring inner-ring-one" cx="50" cy="50" r="30" /><circle class="inner-ring inner-ring-two" cx="50" cy="50" r="23" /></svg></div>
        <div class="shape-tile"><svg viewBox="0 0 100 100"><g class="rotating-cross"><path class="cross cross-one" d="M50 20 V80" /><path class="cross cross-two" d="M20 50 H80" /></g></svg></div>
      </div>
      <div class="poster-title" aria-label="First Move wird zu First Moves."><span class="poster-word" aria-hidden="true"><span class="poster-letter">F</span><span class="poster-letter">I</span><span class="poster-letter">R</span><span ref="firstS" class="poster-letter first-s">S<span class="travelling-s" :style="{ '--travel-x': `${flight.x}px`, '--travel-y': `${flight.y}px` }">S</span></span><span class="poster-letter">T</span></span><span class="poster-word" aria-hidden="true"><span class="poster-letter">M</span><span class="poster-letter">O</span><span class="poster-letter">V</span><span class="poster-letter">E</span><span ref="finalS" class="poster-letter final-s">S</span><span class="poster-letter">.</span></span></div>
      <div class="poster-footer"><span>MAX MUSTERMANN</span><br><span>CHS KARLSRUHE</span></div>
    </div><figcaption>Gestaltungsbeispiel mit animierten Formen · 1080 × 1920 px</figcaption></figure>
    <section class="practice"><h2>{{ step }}. {{ current.title }}</h2><p>{{ current.intro }}</p><ol><li v-for="instruction in current.instructions" :key="instruction">{{ instruction }}</li></ol></section>
    <section class="check"><h2>Prüfe dein Ergebnis</h2><p>{{ current.check }}</p></section>
    <p class="reference">Hilfe von Figma: <a href="https://help.figma.com/hc/en-us/articles/360039818874-Smart-animate-layers-between-frames" target="_blank" rel="noopener noreferrer">Smart Animate ↗</a> · <a href="https://help.figma.com/hc/en-us/articles/18892560291351-Create-a-loading-animation-in-Figma" target="_blank" rel="noopener noreferrer">Animation mit After Delay ↗</a></p>
    <nav class="pager" aria-label="Tutorialnavigation"><RouterLink v-if="step > 1" :to="link(step - 1)">← Zurück</RouterLink><RouterLink v-else to="/medientechnik/figma">← Zur Übersicht</RouterLink><span>{{ step }} / {{ steps.length }}</span><RouterLink v-if="step < steps.length" :to="link(step + 1)">Weiter →</RouterLink><RouterLink v-else to="/medientechnik/figma">Zur Übersicht →</RouterLink></nav>
  </div></main>
</template>
<style scoped>
@import './indesignTutorial.css';
@import './figmaTutorial.css';
.poster-reference { margin: 36px auto; max-width: 430px; }
.poster { aspect-ratio: 9 / 16; position: relative; overflow: hidden; box-sizing: border-box; padding: 7%; color: #141414; background: #eee8df; font-family: Arial, sans-serif; isolation: isolate; container-type: inline-size; }
.poster-top { position: relative; z-index: 4; display: flex; justify-content: space-between; gap: 12px; font-size: clamp(9px, 1.6vw, 12px); font-weight: 800; line-height: 1.25; }
.poster-top span:last-child { text-align: right; }
.poster-animation { position: absolute; top: 21%; left: 7%; width: 86%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2.5%; }
.shape-tile { aspect-ratio: 1; border-radius: 20%; background: radial-gradient(ellipse at center, #eee8df 32%, #d2accf 60%, #a700bd 100%); box-shadow: inset 0 0 14px #c500c5; }
.shape-tile svg { display: block; width: 72%; height: 72%; margin: 14%; overflow: visible; }
.heart,.square,.ring,.inner-ring,.vertical-line,.cross { fill: none; stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; }
.heart { stroke: #f000df; transform-origin: 50px 50px; animation: heart-beat 3.4s ease-in-out infinite; }
.square { transform-origin: 50px 50px; }.square-one { stroke: #f000df; animation: square-turn 5s ease-in-out infinite; }.square-two { stroke: #ff5900; animation: square-turn 5s ease-in-out infinite reverse; }
.ring { stroke: #ff5900; }.orbit-dot { fill: #f000df; transform-origin: 50px 50px; animation: orbit-dot 4s linear infinite; }
.vertical-line { stroke: #f000df; transform-origin: center; animation: line-pulse 3s ease-in-out infinite; }.line-two { stroke: #ff5900; animation-delay: -.6s; }.line-three { animation-delay: -1.2s; }
.inner-ring { transform-origin: 50px 50px; animation: ring-breathe 3.8s ease-in-out infinite; }.inner-ring-one { stroke: #f000df; }.inner-ring-two { stroke: #ff5900; animation-delay: -.5s; }
.cross-one { stroke: #ff5900; }.cross-two { stroke: #f000df; }.rotating-cross { transform-origin: 50px 50px; animation: cross-turn 9s linear infinite; }
.poster-title { position: absolute; z-index: 4; left: 6%; right: 6%; top: 58%; color: #111; font-size: clamp(38px, 11vw, 82px); font-weight: 900; line-height: .86; letter-spacing: -.075em; }
.poster-word { display: block; white-space: nowrap; }
.poster-letter { display: inline-block; }
.first-s { position: relative; }
.travelling-s { position: absolute; left: 0; top: 0; opacity: 0; animation: s-travel 6s ease-in-out infinite; }
.final-s { opacity: 0; animation: s-arrive 6s linear infinite; }
.poster-footer { position: absolute; z-index: 4; left: 7%; right: 7%; bottom: 6%; max-width: 75%; font-family: Arial, sans-serif; font-size: clamp(9px, 1.6vw, 12px); font-weight: 800; letter-spacing: .025em; line-height: 1.25; }
.poster-reference figcaption { margin-top: 10px; font-size: 14px; color: #755451; }
.reference { font-size: 14px; margin-top: 24px; }
@keyframes heart-beat { 0%, 100% { transform: scale(.9); } 50% { transform: scale(1.05); } }
@keyframes square-turn { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(20deg); } }
@keyframes orbit-dot { to { transform: rotate(360deg); } }
@keyframes line-pulse { 0%, 100% { transform: scaleY(.65); } 50% { transform: scaleY(1.1); } }
@keyframes ring-breathe { 0%, 100% { transform: scale(.86); } 50% { transform: scale(1.08); } }
@keyframes cross-turn { to { transform: rotate(360deg); } }
@keyframes s-travel { 0%, 15% { opacity: 0; transform: translate(0, 0); } 16% { opacity: 1; transform: translate(0, 0); } 45%, 80% { opacity: 1; transform: translate(var(--travel-x), var(--travel-y)); } 81% { opacity: 0; transform: translate(var(--travel-x), var(--travel-y)); } 100% { opacity: 0; transform: translate(0, 0); } }
@keyframes s-arrive { 0%, 44% { opacity: 0; } 45%, 80% { opacity: 0; } 81%, 99% { opacity: 1; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .shape-tile svg *, .travelling-s, .final-s { animation: none; } .travelling-s { display: none; } .final-s { opacity: 1; } }
</style>
