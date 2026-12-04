<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import WeihnachtsbuchPoster from './WeihnachtsbuchPoster.vue'
import WeihnachtskreaturTeil from './WeihnachtskreaturTeil.vue'
const props = defineProps({ step: { type: Number, default: 1 } })
const heading = ref(null)
const link = step => ({ name: 'medientechnik-figma-weihnachtsbuch', params: { step } })
const steps = [
  { title: 'Figur skizzieren', intro: 'Jede und jeder gestaltet eine eigene Weihnachtskreatur für unser digitales Mix-and-Match-Bilderbuch.', instructions: ['Entwirf skizzenhaft eine weihnachtliche Figur aus einfachen geometrischen Formen, zum Beispiel ein Tier, einen Wichtel oder ein Fantasiewesen. Halte deinen Entwurf bewusst einfach, da du die Figur später in Figma mit geometrischen Vektorformen umsetzt.'], note: 'Keine Lust auf Weihnachten? Dann entwirf gerne eine Anti-Weihnachtsfigur. Ob schräg oder kitschig – alles ist erlaubt, solange deine Gestaltung jugendgerecht ist und niemanden verletzt oder diskriminiert.', check: 'Du hast eine einfache Figur aus geometrischen Formen skizziert.' },
  { title: 'Figur planen', intro: 'Deine Figur soll auch mit den Teilen deiner Mitschülerinnen und Mitschüler zusammenpassen.', instructions: ['Teile Kopf, Körper und Beine mit horizontalen Strichen, wie im Beispiel oben.', 'Zeige den Entwurf kurz deiner Lehrkraft, wenn du fertig bist.'], check: 'Deine Skizze funktioniert als ganze Figur und ist in drei Bereiche aufgeteilt.' },
  { title: 'Vorlage in Figma öffnen', intro: 'Nutze die Vorlage mit zwei Figuren: Links bleibt das Beispiel stehen, rechts gestaltest du deine eigene Figur.', instructions: ['Lade die Figma-Vorlage über den Button herunter. Öffne Figma und importiere die .fig-Datei über „Import“ in deine Dateien.', 'Lass die linke Figur als Vergleich unverändert stehen. Wähle rechts in den Frames „Kopf“, „Koerper“ und „Beine“ die Formen der Beispielfigur aus und lösche sie. Die drei Frames selbst bleiben erhalten.', 'Konstruiere deine eigene Figur aus geometrischen Formen in den drei rechten Frames: Kopf oben, Körper in der Mitte und Beine unten.', 'Orientiere dich an der Größe der linken Figur. Richte Kopf, Körper und Beine mittig aus und prüfe, ob sie an den Übergängen zusammenpassen.'], check: 'Links steht die Vergleichsfigur; rechts entsteht deine eigene Figur in drei erhaltenen, mittig ausgerichteten Frames.' },
  { title: 'Stiftwerkzeug und Vektorformen', intro: 'Übe geschwungene Linien und verbinde sie zu einer eigenen Form.', instructions: [], check: '' },
  { title: 'In Figma animieren', intro: 'Lerne zuerst an einem Beispiel, wie eine Bewegung mit Keyframes entsteht. Übertrage sie anschließend auf deine Figur.', instructions: ['Öffne für den ersten Frame Motion und animiere einzelne Ebenen mit Keyframes, zum Beispiel Augen, Arme oder Beine.', 'Gestalte eine kurze Schleife: Setze am Anfang und am Ende denselben Zustand und dazwischen eine gut sichtbare Bewegung.', 'Wiederhole das für Körper und Beine. Achte bei drehenden Armen und Beinen auf passende Drehpunkte und darauf, dass keine Teile am Frame-Rand abgeschnitten werden.', 'Teste alle drei Animationen einzeln und gemeinsam. Die Animation soll sich ohne sichtbaren Sprung wiederholen.'], check: 'Die Nase der linken Vorlagenfigur bewegt sich nach oben und wieder zurück zur Ausgangsposition.' },
  { title: 'Mund animieren', intro: '', instructions: [], check: '' },
  { title: 'Animationen als SVG exportieren', intro: 'Exportiere jeden animierten Frame einzeln als animierte SVG-Datei.', instructions: ['Wähle die Seite aus und entferne bei der Seitenfarbe den Haken bei „In Export anzeigen“.', 'Wähle den Frame „Kopf“. Öffne im Bereich Export den Reiter „Animated“ und wähle das Format SVG. Aktiviere die Checkbox für überlappende Elemente.', 'Öffne die exportierte SVG-Datei im Browser und prüfe, ob die Animation funktioniert.'], check: '' },
  { title: 'Eigene Figur animieren', intro: 'Animiere nun deine eigene Figur. Verwende für alle Bewegungen Keyframes bei 0 ms, 1800 ms und 3600 ms.', instructions: ['Animiere zuerst den Kopf, zum Beispiel die Augen, die Nase oder den Mund.', 'Animiere anschließend die Arme mit einer einfachen Bewegung.', 'Animiere zum Schluss die Beine.'], check: '' },
  { title: 'Animationen abgeben', intro: 'Exportiere deine animierten Figurenteile und gib sie über Teams ab.', instructions: ['Lege einen Ordner mit dem Namen „Animationen_Nachname“ an.', 'Exportiere Kopf, Körper und Beine jeweils als animierte SVG-Datei und speichere die drei Dateien in diesem Ordner.', 'Lade den Ordner „Animationen_Nachname“ auf Teams hoch.'], check: '' }
]
const current = computed(() => steps[props.step - 1])
const animationTutorial = computed(() => props.step >= 5)
const tutorialSteps = computed(() => animationTutorial.value ? steps.slice(4) : steps.slice(0, 4))
const localStep = computed(() => animationTutorial.value ? props.step - 4 : props.step)
const firstStep = computed(() => animationTutorial.value ? 5 : 1)
const lastStep = computed(() => animationTutorial.value ? 9 : 4)
watch(() => props.step, async () => { await nextTick(); heading.value?.focus() })
</script>
<template>
  <main class="lesson-page"><div class="shell"><RouterLink to="/medientechnik/figma" class="back">← Figma</RouterLink>
    <header><p class="eyebrow">FIGMA · WEIHNACHTSBUCH · TUTORIAL {{ animationTutorial ? 2 : 1 }} · SCHRITT {{ localStep }} VON {{ tutorialSteps.length }}</p><h1 ref="heading" tabindex="-1">Animiertes Mix-and-Match-Weihnachtsbuch</h1></header>
    <nav class="tutorial-choice" aria-label="Weihnachtsbuch-Tutorials"><RouterLink :to="link(1)" :aria-current="!animationTutorial ? 'page' : undefined"><b>1. Tutorial: Figur zeichnen</b><span>Idee, Maße und Gestaltung</span></RouterLink><RouterLink :to="link(5)" :aria-current="animationTutorial ? 'page' : undefined"><b>2. Tutorial: Figur animieren</b><span>Figma Motion, Export und Bilderbuch</span></RouterLink></nav>
    <h2 class="tutorial-heading">{{ animationTutorial ? 'Tutorial 2: Figur animieren' : 'Tutorial 1: Figur skizzieren und in Figma umsetzen' }}</h2>

    <nav class="step-links" aria-label="Schritte dieses Tutorials"><RouterLink v-for="(item, index) in tutorialSteps" :key="item.title" :to="link(firstStep + index)" :aria-current="step === firstStep + index ? 'step' : undefined" :aria-label="`Schritt ${index + 1}: ${item.title}`">{{ index + 1 }}</RouterLink></nav>
    <img v-if="step === 3" class="template-screenshot" src="/vorlagen/weihnachtskreatur-figma-vorlage.png" alt="Figma-Vorlage mit zwei Figuren: links die Vergleichsfigur und rechts der Bereich für die eigene Figur." />
    <img v-if="step === 5" class="template-screenshot" src="/vorlagen/weihnachtskreatur-figma-motion-nase.png" alt="Figma Motion mit ausgewählter Nase und Keyframes auf der Zeitleiste." />
    <img v-if="step === 6" class="template-screenshot" src="/vorlagen/weihnachtskreatur-figma-motion-mund.png" alt="Figma Motion mit ausgewähltem Mund und Keyframes für die Skalierung." />
    <img v-if="step === 7" class="export-animation" src="/vorlagen/weihnachtskreatur-kopf-aktuell.svg" alt="Animierter Kopf der Weihnachtskreatur als SVG-Export." />
      <figure v-if="step === 2" class="troll-example" aria-label="Weihnachtstroll mit Trennlinien zwischen Kopf, Körper und Beinen">
        <div class="troll-parts"><div v-for="(part, index) in ['kopf', 'koerper', 'beine']" :key="part" class="troll-part"><WeihnachtskreaturTeil :part="part" :character="1" /><span>{{ ['Kopf', 'Körper', 'Beine'][index] }}</span></div></div>
      </figure>
    <WeihnachtsbuchPoster v-if="step === 1" />
    <section v-if="step === 4" class="practice pen-guide">
      <h2>4. Mit dem Stiftwerkzeug zeichnen</h2>
      <p>Mit dem Stiftwerkzeug zeichnest du eigene Vektorformen, zum Beispiel ein Ohr, einen Schwanz oder eine Mütze. Vektorpunkte bestimmen den Verlauf einer Linie.</p>
      <h3>1. Eine gebogene Linie zeichnen</h3>
      <ol>
        <li>Wähle das <strong>Stiftwerkzeug</strong> in der Werkzeugleiste oder drücke <strong>P</strong>. Klicke einmal auf die Arbeitsfläche: Dort entsteht der erste Punkt.</li>
        <li>Setze einen zweiten Punkt, halte die Maustaste gedrückt und ziehe. Die entstehenden Griffe bestimmen die Richtung und Stärke der Kurve.</li>
        <li>Setze weitere Punkte oder drücke <strong>Enter</strong>, um die Linie zu beenden. Mit einem Doppelklick auf die Linie kannst du später Punkte und Griffe verändern.</li>
      </ol>
      <svg class="pen-example" viewBox="0 0 540 150" role="img" aria-label="Gebogene Linie mit zwei Ankerpunkten und Kurvengriffen"><path d="M80 115 C155 115 320 25 450 40" fill="none" stroke="#b95067" stroke-width="5"/><path d="M80 115 H155 M320 25 L450 40" fill="none" stroke="#779492" stroke-width="2" stroke-dasharray="6 5"/><circle cx="80" cy="115" r="6" fill="#b95067"/><circle cx="450" cy="40" r="6" fill="#b95067"/><circle cx="155" cy="115" r="5" fill="#779492"/><circle cx="320" cy="25" r="5" fill="#779492"/></svg>
      <h3>2. Linien mit der Schere öffnen</h3>
      <ol>
        <li>Wähle die Vektorform aus und drücke <strong>Enter</strong>, um sie zu bearbeiten.</li>
        <li>Wähle die <strong>Schere</strong> beziehungsweise das Schneidewerkzeug in der Werkzeugleiste oder drücke <strong>X</strong>. Klicke auf eine Linie, um den Pfad an dieser Stelle zu trennen.</li>
        <li>Wechsle zurück zum Auswahlwerkzeug und entferne bei Bedarf das unerwünschte Liniensegment. So entstehen offene Enden, die du weiterbearbeiten kannst.</li>
      </ol>
      <h3>3. Linien zu einer Form verbinden</h3>
      <ol>
        <li>Markiere die Vektorebenen, die du gemeinsam bearbeiten möchtest. Wähle im Kontextmenü <strong>Reduzieren / Flatten</strong>. Dadurch werden sie zu einer Vektorebene zusammengefasst.</li>
        <li>Öffne die Vektorbearbeitung mit <strong>Enter</strong>. Ziehe einen offenen Vektorpunkt auf den gewünschten Vektorpunkt der anderen Linie, bis die Punkte einrasten und verbunden sind.</li>
        <li>Verbinde alle offenen Enden, wenn eine geschlossene Form entstehen soll. Prüfe anschließend, ob du ihr eine Füllfarbe geben kannst.</li>
      </ol>
      <p><strong>Wichtig:</strong> „Reduzieren“ fasst Ebenen zusammen, verbindet offene Enden aber nicht automatisch. Bewahre bei Bedarf eine Kopie der Ausgangsformen auf.</p>
    </section>
    <section v-if="step === 5" class="motion-guide" aria-labelledby="motion-heading">
      <h2 id="motion-heading">Figma Motion: Deine erste Animation</h2>
      <p>Eine Animation besteht aus mehreren Zuständen. Ein <strong>Keyframe</strong> merkt sich, wie eine Ebene zu einem bestimmten Zeitpunkt aussieht. Figma berechnet die Bewegung zwischen diesen Punkten automatisch.</p>
      <h3>Übung: Die Nase der linken Vorlagenfigur bewegen</h3>
      <ol>
        <li>Öffne deine importierte Vorlage und suche die Vergleichsfigur links. Wähle im linken Frame „Kopf“ die rote Nase als einzelne Ebene aus.</li>
        <li>Schalte unten in der Werkzeugleiste auf <strong>Motion</strong>. Am unteren Bildschirmrand erscheint die Zeitleiste. Stelle in den Timeline-Einstellungen eine Dauer von <strong>3600 ms</strong> ein.</li>
        <li>Setze den Abspielkopf in der Zeitleiste auf <strong>0 ms</strong>. Klicke rechts neben der Position auf die kleine Raute, um den ersten Keyframe anzulegen.</li>
        <li>Setze den Abspielkopf auf <strong>1800 ms</strong>. Lege einen weiteren Keyframe an, indem du erneut auf die Raute bei Position klickst. Verschiebe anschließend die Nase ein kleines Stück nach oben, zum Beispiel indem du den Y-Wert verringerst.</li>
        <li>Setze den Abspielkopf auf <strong>3600 ms</strong>, setze hier einen weiteren Keyframe und verschiebe die Nase wieder nach unten an ihre Ausgangsposition. So endet die Bewegung genau dort, wo sie begonnen hat.</li>
        <li>Drücke <strong>Play</strong> oder die Leertaste. Die Nase bewegt sich nach oben und anschließend nach unten zurück. Stelle in den Timeline-Einstellungen <strong>Loop</strong> ein, damit sich die Bewegung wiederholt.</li>
      </ol>
      <div class="motion-example" aria-label="Beispiel für drei Keyframes"><span><b>0 ms</b> Ausgangsposition</span><span><b>1800 ms</b> Nase oben</span><span><b>3600 ms</b> Ausgangsposition</span></div>
    </section>
    <section v-if="step === 6" class="motion-guide">
      <h2>Übung: Den Mund öffnen und schließen</h2>
      <p>Jetzt animierst du das Rechteck, das den Mund der linken Vorlagenfigur darstellt. Es wird nach oben größer und anschließend wieder kleiner.</p>
      <ol>
        <li>Wähle im linken Frame „Kopf“ das Rechteck des Mundes als eigene Ebene aus. Bleibe im Modus <strong>Motion</strong>.</li>
        <li>Setze den Abspielkopf auf <strong>0 ms</strong>. Klicke neben <strong>Skalierung</strong> auf die Raute, um die ursprüngliche Größe als ersten Keyframe zu speichern.</li>
        <li>Klicke bei <strong>Transformieren</strong> auf das Symbol <strong>Ursprung</strong> und verschiebe den Ursprung mittig an den unteren Rand des Quadrats.</li>
        <li>Setze den Abspielkopf auf <strong>1800 ms</strong> und lege über die Raute bei <strong>Skalierung</strong> einen weiteren Keyframe an. Deaktiviere über den Button rechts das <strong>Beibehalten des Skalierungsverhältnisses</strong>. Stelle anschließend die <strong>vertikale Skalierung auf 200 %</strong>.</li>
        <li>Setze den Abspielkopf auf <strong>3600 ms</strong> und lege einen dritten Keyframe an. Stelle die vertikale Skalierung wieder auf <strong>100 %</strong>.</li>
        <li>Spiele die Animation ab und prüfe, ob sich der Mund öffnet und wieder schließt. Wähle in den Timeline-Einstellungen <strong>Loop</strong>, damit sich die Bewegung wiederholt.</li>
      </ol>
      <div class="motion-example" aria-label="Drei Keyframes für die Mundbewegung"><span><b>0 ms</b> Mund geschlossen</span><span><b>1800 ms</b> Mund geöffnet</span><span><b>3600 ms</b> Mund geschlossen</span></div>
    </section>
    <section v-if="step !== 4 && step !== 5 && step !== 6" class="practice"><h2>{{ localStep }}. {{ current.title }}</h2><p>{{ current.intro }}</p><p v-if="step === 1">{{ current.instructions[0] }}</p><ol v-else-if="current.instructions.length"><li v-for="instruction in current.instructions" :key="instruction">{{ instruction }}</li></ol><p v-if="current.note">{{ current.note }}</p>
      <a v-if="step === 3" class="svg-download" href="/vorlagen/Weihnachtskreatur_Vorlage.fig" download>Figma-Vorlage herunterladen</a>

    </section>
    <section v-if="step > 6 && current.check" class="check"><h2>Prüfe dein Ergebnis</h2><p>{{ current.check }}</p></section>
    <nav class="pager" aria-label="Tutorialnavigation"><RouterLink v-if="step > firstStep" :to="link(step - 1)">← Zurück</RouterLink><RouterLink v-else to="/medientechnik/figma">← Zur Übersicht</RouterLink><span>{{ localStep }} / {{ tutorialSteps.length }}</span><RouterLink v-if="step < lastStep" :to="link(step + 1)">Weiter →</RouterLink><RouterLink v-else-if="!animationTutorial" :to="link(5)">Weiter zum Animieren →</RouterLink><RouterLink v-else to="/medientechnik/figma">Zur Übersicht →</RouterLink></nav>
  </div></main>
</template>
<style scoped>@import './indesignTutorial.css'; @import './figmaTutorial.css';
.tutorial-choice { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin: 24px 0; }.tutorial-choice a { display: block; padding: 18px; border: 1px solid #f1bfbc; border-radius: 10px; text-decoration: none; color: #703633; background: #fff; }.tutorial-choice a:hover { background: #ffe9e7; }.tutorial-choice a[aria-current] { border-color: #d97975; background: #fbd2cf; }.tutorial-choice span { display: block; margin-top: 5px; font-size: .9em; }.tutorial-heading { margin-top: 24px; }
.svg-download { display: inline-block; text-decoration: none; margin-top: 20px; padding: 11px 16px; border: 1px solid #20553a; border-radius: 8px; background: #20553a; color: white; font: inherit; cursor: pointer; }.svg-download:focus-visible { outline: 3px solid #a34b48; outline-offset: 3px; }.export-figures { display: none; }
.export-animation { display: block; width: min(100%, 720px); height: auto; margin: 28px auto 0; }
.template-screenshot { display: block; width: 100%; height: auto; margin: 28px auto 0; border: 1px solid #f1bfbc; border-radius: 10px; }
.troll-example { width: min(100%, 400px); margin: 32px auto 0; }.troll-parts { display: grid; grid-template-rows: 265.2fr 180fr 195fr; aspect-ratio: 720 / 640.2; }.troll-part { position: relative; min-height: 0; }.troll-part + .troll-part { border-top: 2px solid #526166; }.troll-part span { position: absolute; top: 8px; right: 4px; padding: 2px 6px; background: #fff; color: #435355; font-size: 13px; }.troll-parts :deep(*) { animation: none !important; }
.pen-guide h3 { margin-top: 24px; }.pen-example { display: block; width: min(100%, 540px); height: auto; margin: 20px auto; }
.motion-guide { margin: 2rem 0; padding: 1.5rem; border: 1px solid #c9dcd4; border-radius: 12px; background: #f3f9f6; line-height: 1.6; }.motion-guide h2 { margin-top: 0; }.motion-guide h3 { margin-top: 1.5rem; }.motion-guide li { margin: .55rem 0; }.motion-example { display: flex; flex-wrap: wrap; gap: .75rem; margin: 1.25rem 0; }.motion-example span { flex: 1 1 140px; padding: .8rem; background: white; border-radius: 8px; }.motion-example b { display: block; color: #236449; }
</style>
