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

// Eine Handlung pro Schritt; html = Text mit Hervorhebungen
const steps = [
  'Öffne die Vorlage <strong>Fliesen.fig</strong> in Figma.',
  'Baue die Fliesen wie vorgezeigt nach: Markiere die Elemente in der <strong>Vorlage</strong> und kopiere sie (Cmd&nbsp;+&nbsp;C). Klicke den Frame <strong>Konstruktion</strong> an und füge sie dort ein (Cmd&nbsp;+&nbsp;V). Markiere zwei Formen und wende die passende boolesche Operation an. Die booleschen Operationen findest du rechts oben im Eigenschaften-Panel. Setze das fertige Element in das Feld <strong>Ergebnis</strong>.',
  'Erstelle auf dem Schreibtisch einen Ordner mit dem Namen <strong>Vorname_Nachname_Fliesen</strong>, zum Beispiel „Lena_Schmidt_Fliesen“.',
  'Exportiere deine fertigen Fliesen als <strong>SVG</strong>: Fliese markieren, rechts unter „Export“ auf <strong>+</strong> klicken, <strong>SVG</strong> wählen und auf „Export“ klicken. Speichere die SVG-Datei in deinem Ordner.',
  'Lade den Ordner auf <strong>Teams</strong> hoch.'
]
const letter = index => 'abcdefgh'[index]
// Schritte mit einem Haken pro Fliese statt einem eigenen Kästchen (Index → Text hinter „Fliese n“)
const tileChecks = { 1: 'als Vektorgrafik umgesetzt', 3: 'exportiert' }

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
                  <p class="lead">Deine <strong>Aufgabe</strong> ist es jetzt, die Fliesen in Figma mit booleschen Operationen als Vektorgrafik <strong>umzusetzen</strong> und als SVG abzugeben. Arbeite die Schritte der Reihe nach ab. Hake jeden Schritt ab, sobald du ihn erledigt hast.</p>
                  <ul class="checklist">
                    <li v-for="(step, index) in steps" :key="step">
                      <!-- b) und d) haben kein eigenes Kästchen: abgehakt wird pro Fliese darunter; Platzhalter hält den Text bündig -->
                      <span :class="tileChecks[index] ? 'box-spacer' : 'box'" :role="tileChecks[index] ? undefined : 'img'" :aria-label="tileChecks[index] ? undefined : 'Kästchen zum Abhaken'" />
                      <div class="step">
                        <p><span class="letter">{{ letter(index) }})</span> <span v-html="step" /></p>
                        <!-- unter b): Bildschirmfoto der Vorlage in Figma (Fliese 1, Vorlage, Konstruktion, Ergebnis) -->
                        <img v-if="index === 1" class="screenshot" src="/material/3bkgd1-1-met/fliesen-nachzeichnen/fliese-1-vorlage-konstruktion-ergebnis.png" alt="Die Vorlage in Figma für Fliese 1: links das Foto der Fliese, daneben die Kopiervorlage mit einem hellblauen Quadrat und einem dunkelblauen, auf der Spitze stehenden Quadrat, dann je ein leerer Rahmen für die Konstruktion und für das Ergebnis." />
                        <!-- unter b) und d): Teilhaken für jede einzelne Fliese. Fliese 1 ist Pflicht, Fliese 2–4 sind Zusatz „Für Schnelle *“ -->
                        <ul v-if="tileChecks[index]" class="tile-checks">
                          <li><span class="box" role="img" aria-label="Kästchen zum Abhaken" />Fliese 1 {{ tileChecks[index] }}</li>
                          <li class="extra-label">Für Schnelle *</li>
                          <li v-for="tile in [2, 3, 4]" :key="tile"><span class="box" role="img" aria-label="Kästchen zum Abhaken" />Fliese {{ tile }} {{ tileChecks[index] }} *</li>
                        </ul>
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
.checklist li { display: flex; align-items: flex-start; gap: 12px; padding: 3mm 0; }
.checklist p { font-size: 13px; line-height: 1.45; }
.step { flex: 1; min-width: 0; }
/* Teilhaken unter b): vier Fliesen untereinander */
.tile-checks { list-style: none; display: grid; gap: 2mm; margin: 3mm 0 0; padding: 0; font-size: 13px; line-height: 1.45; }
.checklist .tile-checks li { display: flex; align-items: center; gap: 12px; padding: 0; }
.tile-checks .box { margin-top: 0; }
.checklist .tile-checks li.extra-label { margin-top: 1.5mm; font-size: 11px; font-weight: 600; letter-spacing: .04em; color: #5b686b; }
.box-spacer { flex-shrink: 0; width: 18px; }
.screenshot { display: block; width: 62%; height: auto; margin-top: 3mm; border: 1px solid #d3dad6; box-sizing: border-box; }
.letter { font-weight: 600; }
.box { flex-shrink: 0; width: 18px; height: 18px; margin-top: 1px; box-sizing: border-box; border: 1.5px solid #202d32; border-radius: 3px; }
.worksheet-footer { display: flex; justify-content: space-between; gap: 12px; padding-top: 12px; border-top: 1px solid #d3dad6; font-size: 10px; }
@media (max-width: 700px) { .design-template-page { padding: 16px; } }
@media print {
  .screen-only { display: none; }
  .design-template-page { padding: 0; }
  .papers { margin: 0; }
  .paper-frame { height: auto !important; margin: 0; break-after: page; }
  .a4-paper { transform: none !important; box-shadow: none; }
}
</style>
