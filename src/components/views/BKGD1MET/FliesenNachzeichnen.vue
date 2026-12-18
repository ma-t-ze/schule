<script setup>
// Arbeitsauftrag 3BKGD1/1 MET zur Stunde „Vektorgrafik – ein neues Werkzeug“: Fliesen in Figma nachbauen.
// Checkliste: Die SuS arbeiten die Schritte der Reihe nach ab und haken jeden Schritt ab, wenn er erledigt ist.
// Aufbau zum Besprechen: ein kurzer Arbeitsauftrag zum Vorlesen, darunter die Checkliste (eine Handlung pro Schritt).
// Gestaltung nach der Designvorlage „Wissenssicherung: Text und Kontur“.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)

// Schritte: text = Einleitung (HTML mit Hervorhebungen), items = Teilschritte als Aufzählung
const steps = [
  { text: 'Öffne die Vorlage <strong>Fliesen.fig</strong> in Figma und baue die Fliese wie folgt nach:', items: [
    'Markiere die Elemente in der <strong>Vorlage</strong> und kopiere sie (Cmd&nbsp;+&nbsp;C).',
    'Klicke den Frame <strong>Konstruktion</strong> an und füge sie dort ein (Cmd&nbsp;+&nbsp;V).',
    'Markiere zwei Formen: Halte Shift gedrückt und klicke beide an, oder ziehe mit der Maus einen Auswahlrahmen um beide.',
    'Wende dann die passende boolesche Operation an. Die booleschen Operationen findest du rechts oben im Eigenschaften-Panel.',
    'Setze das fertige Element in den Frame <strong>Ergebnis</strong>.'
  ] },
  { text: 'Exportiere deine fertigen Fliesen als <strong>SVG</strong>:', items: [
    'Erstelle auf dem Schreibtisch einen Ordner mit dem Namen <strong>Vorname_Nachname</strong>, zum Beispiel „Lena_Schmidt“.',
    'Markiere den Frame <strong>Ergebnis</strong>.',
    'Klicke im Eigenschaften-Panel ganz unten bei „Export“ auf <strong>+</strong>. Wähle <strong>SVG</strong> und klicke auf „Export“.',
    'Speichere die SVG-Datei in deinem Ordner.'
  ] },
  { text: 'Lade den Ordner auf <strong>Teams</strong> in den Ordner <strong>Heckel&nbsp;→ Marrakesch&nbsp;Forms&nbsp;→ Abgabe&nbsp;Fliesen</strong> hoch.' }
]
const letter = index => 'abcdefgh'[index]
// Schritte mit einem Haken pro Fliese statt einem eigenen Kästchen (Index → Text hinter „Fliese n“)
const tileChecks = { 0: 'Umgesetzt', 1: 'Exportiert' }
// Nur das Hochladen (c) hat ein eigenes Kästchen; a) und b) werden pro Fliese abgehakt
const ownBox = index => index === 2

let observer
onMounted(() => {
  observer = new ResizeObserver(() => { scale.value = Math.min(1, container.value.clientWidth / 793.7) })
  observer.observe(container.value)
})
onBeforeUnmount(() => observer?.disconnect())
async function downloadPdf() {
  if (busy.value) return
  busy.value = true; error.value = ''
  try {
    await document.fonts.ready
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
    pdf.setProperties({ title: 'Fliesen in Figma nachbauen · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Fliesen_in_Figma_nachbauen_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsauftrag · Fliesen in Figma nachbauen</h1>
      <Button label="Als PDF herunterladen" :loading="busy" @click="downloadPdf" />
      <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    </div>
    <div ref="container" class="papers">
      <div class="paper-frame" :style="{ height: `${1122.52 * scale}px` }">
        <article class="a4-paper" :style="{ transform: `scale(${scale})` }">
          <header class="worksheet-header">
            <img src="/designvorlagen/chs.svg" width="128" height="44" alt="CHS-Logo" />
            <h2>BERUFSKOLLEG GRAFIKDESIGN</h2>
            <p>Medientechnik Schuljahr 1 | chs | Heckel</p>
          </header>
          <div class="worksheet-details" aria-label="Angaben zum Arbeitsauftrag">
            <div><span>Sozialform:</span><span class="write-line">Einzelarbeit</span></div>
            <div><span>Zeitvorgabe:</span><span class="write-line">15 Minuten</span></div>
          </div>
          <div class="worksheet-body">
            <h2>Fliesen in Figma nachbauen</h2>
            <ol class="tasks">
              <li>
                <span class="number">01</span>
                <div>
                  <h3>Arbeitsauftrag</h3>
                  <p class="lead">Baue mindestens <strong>Fliese 1</strong> in Figma mit booleschen Operationen nach und gib sie als SVG ab. Wenn du schneller bist, baue auch Fliese 2 bis 4 nach (*). Hake jeden Schritt ab, sobald du ihn erledigt hast.</p>
                  <ul class="checklist">
                    <li v-for="(step, index) in steps" :key="step.text">
                      <!-- Schritte ohne eigenes Kästchen stehen bündig links; nur c) hat ein Kästchen davor -->
                      <span v-if="ownBox(index)" class="box" role="img" aria-label="Kästchen zum Abhaken" />
                      <div class="step">
                        <p><span class="letter">{{ letter(index) }})</span> <span v-html="step.text" /></p>
                        <ul v-if="step.items" class="substeps"><li v-for="item in step.items" :key="item" v-html="item" /></ul>
                        <!-- unter a): Bildschirmfoto aus Figma (Vorlage, Konstruktion, Ergebnis und Menü der booleschen Operationen) -->
                        <img v-if="index === 0" class="screenshot" src="/material/3bkgd1-1-met/fliesen-nachzeichnen/fliese-1-vorlage-konstruktion-ergebnis.png" alt="Figma-Bildschirmfoto zu Fliese 1: links das Foto der Fliese, daneben die Frames Vorlage, Konstruktion und Ergebnis. In der Konstruktion sind zwei Quadrate markiert; rechts oben im Eigenschaften-Panel ist das Menü der booleschen Operationen geöffnet (Einschließen, Subtrahieren, Schneiden, Ausschließen, Reduzieren)." />
                        <!-- unter a) und b): Teilhaken pro Fliese in einer Zeile. Fliese 1 ist Pflicht, Fliese 2–4 sind Zusatz „Für Schnelle *“ -->
                        <div v-if="tileChecks[index]" class="tile-checks">
                          <span class="tile-label">{{ tileChecks[index] }}:</span>
                          <span class="tile"><span class="box" role="img" aria-label="Kästchen zum Abhaken" />Fliese 1</span>
                          <span class="extra-label">Für Schnelle *</span>
                          <span v-for="tile in [2, 3, 4]" :key="tile" class="tile"><span class="box" role="img" aria-label="Kästchen zum Abhaken" />Fliese {{ tile }} *</span>
                        </div>
                      </div>
                    </li>
                  </ul>
                </div>
              </li>
            </ol>
          </div>
          <footer class="worksheet-footer"><span>3BKGD1/1 MET · Medientechnik</span><span>1 / 1</span></footer>
        </article>
      </div>
    </div>
  </main>
</template>

<style scoped>
.design-template-page { max-width: 1080px; margin: auto; padding: 32px; color: #202d32; font-family: 'Jost', sans-serif; }
.design-template-page a { color: #176746; }
h1 { font-size: 28px; font-weight: 500; margin: 24px 0; }
.papers { width: 100%; max-width: 210mm; margin-top: 24px; }
.paper-frame { position: relative; margin-bottom: 24px; }
.a4-paper { display: flex; flex-direction: column; width: 210mm; height: 297mm; padding: 10mm 12mm 8mm; box-sizing: border-box; transform-origin: top left; background: #fff; color: #202d32; box-shadow: 0 2px 18px #0002; font-family: 'Jost', sans-serif; }
.worksheet-header { text-align: center; border-bottom: 1px solid #abb3b5; padding-bottom: 13px; }
.worksheet-header img { display: block; width: 128px; height: 44px; margin: 0 auto 9px; }
.worksheet-header h2 { font-size: 15px; font-weight: 600; letter-spacing: .05em; line-height: 1.4; margin: 0 0 3px; }
.worksheet-header p { font-size: 12px; margin: 0; }
.worksheet-details { display: flex; gap: 14mm; margin-top: 5mm; font-size: 12px; }
.worksheet-details > div { display: flex; flex: 1; align-items: baseline; gap: 2mm; }
.write-line { flex: 1; min-height: 5mm; border-bottom: 1px solid #abb3b5; }
.worksheet-body { flex: 1; min-height: 0; padding-top: 14px; font-size: 12.5px; line-height: 1.4; }
.worksheet-body > h2 { font-size: 20px; line-height: 1.2; margin: 0 0 12px; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 11px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 6px; }
.tasks p { margin: 0; }
.lead { margin-bottom: 4mm !important; }
/* Checkliste: Kästchen links, eine Handlung pro Zeile, mit Trennlinie */
.checklist { list-style: none; margin: 0; padding: 0; }
.checklist li { display: flex; align-items: flex-start; gap: 12px; padding: 2mm 0; }
.checklist p { font-size: 13px; line-height: 1.45; }
.step { flex: 1; min-width: 0; }
/* Teilhaken unter a) und b): vier Fliesen in einer Zeile */
.tile-checks { display: flex; flex-wrap: wrap; align-items: center; column-gap: 5mm; row-gap: 1mm; margin: 2.5mm 0 0; font-size: 13px; line-height: 1.45; }
.tile-checks .tile { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.tile-checks .box { margin-top: 0; }
.tile-checks .tile-label { font-weight: 600; }
/* Zusatz für Schnelle: mit Abstand von Fliese 1 abgesetzt, davor die Bezeichnung */
.tile-checks .extra-label { margin-left: 9mm; font-size: 11px; font-weight: 600; letter-spacing: .04em; color: #5b686b; white-space: nowrap; }
.screenshot { display: block; width: 78%; height: auto; margin-top: 3mm; border: 1px solid #d3dad6; box-sizing: border-box; }
.letter { font-weight: 600; }
/* Teilschritte als Aufzählung; die allgemeine Regel für .checklist li (Kästchen-Zeile) wird hier aufgehoben */
.checklist .substeps { list-style: disc; margin: 1.5mm 0 0; padding-left: 5mm; }
.checklist .substeps li { display: list-item; padding: 0 0 .8mm; }
.box { flex-shrink: 0; width: 18px; height: 18px; margin-top: 1px; box-sizing: border-box; border: 1.5px solid #202d32; border-radius: 3px; }
.worksheet-footer { display: flex; justify-content: space-between; gap: 12px; padding-top: 12px; border-top: 1px solid #d3dad6; font-size: 10px; }
@media (max-width: 700px) { .design-template-page { padding: 16px; } }
@media print {
  .screen-only { display: none; }
  .design-template-page { padding: 0; }
  .papers { margin: 0; }
  .paper-frame { height: auto !important; margin: 0; break-after: page; }
  .paper-frame:last-child { break-after: auto; }
  .a4-paper { transform: none !important; box-shadow: none; }
}
</style>
