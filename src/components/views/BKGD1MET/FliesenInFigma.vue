<script setup>
// Arbeitsauftrag 3BKGD1/1 MET zur Stunde „Vektorgrafik – ein neues Werkzeug“: Fliesen in Figma umsetzen.
// Reine Anwendung, keine Erarbeitung: Alles Nötige wird erklärt.
// 01: Nur ein Bildschirmfoto von M. Heckel (Figma mit Tabelle der Namen und geöffnetem Menü der booleschen Operationen)
//   (Vereinigen → Einschließen, Subtrahieren → Subtrahieren, Schnittmenge → Schneiden, Ausschließen → Ausschließen).
// 02 (Seite 2): Anleitung a)–d): Vorlage.fig von Teams laden, in Figma importieren, Aufgaben der Vorlage durchführen, Ergebnis in den Abgabeordner;
//   darunter Screenshot der Vorlage.fig.
// Gestaltung nach der Designvorlage „Wissenssicherung: Text und Kontur“.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)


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
    pdf.setProperties({ title: 'Fliesen in Figma umsetzen · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Fliesen_in_Figma_umsetzen_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsauftrag · Fliesen in Figma umsetzen</h1>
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
            <div><span>Zeitvorgabe:</span><span class="write-line">30 Minuten</span></div>
          </div>
          <div class="worksheet-body">
            <h2>Fliesen in Figma umsetzen</h2>
            <p class="intro">Du kennst die booleschen Operationen schon von Papier. Jetzt wendest du sie in Figma an und baust damit Fliesen nach.</p>

            <ol class="tasks">
              <li>
                <span class="number">01</span>
                <div>
                  <h3>So heißen die Operationen in Figma und dort findest du sie</h3>
                  <img class="screenshot" src="/material/3bkgd1-1-met/fliesen-in-figma/figma-operationen-tabelle-menue.png" alt="Figma mit einer Tabelle: Vereinigen heißt in Figma Einschließen, Subtrahieren heißt Subtrahieren, Schnittmenge heißt Schneiden, Ausschließen heißt Ausschließen. Rechts oben ist bei zwei ausgewählten Formen das Menü der booleschen Operationen geöffnet." />
                </div>
              </li>
            </ol>
          </div>
          <footer class="worksheet-footer"><span>3BKGD1/1 MET · Medientechnik</span><span>1 / 2</span></footer>
        </article>
      </div>
      <div class="paper-frame" :style="{ height: `${1122.52 * scale}px` }">
        <article class="a4-paper" :style="{ transform: `scale(${scale})` }">
          <div class="worksheet-body">
            <ol class="tasks">
              <li>
                <span class="number">02</span>
                <div>
                  <h3>Boolesche Operationen anwenden und Fliesen nachbauen</h3>
                  <p class="subtask">a) Lade die Datei <strong>Vorlage.fig</strong> von Teams herunter.</p>
                  <p class="subtask">b) Importiere sie in Figma.</p>
                  <p class="subtask">c) Führe die Aufgaben in der Vorlage so durch, wie sie dort beschrieben sind.</p>
                  <p class="subtask">d) Lade dein Ergebnis in Teams in den Abgabeordner hoch.</p>
                  <img class="template-shot" src="/material/3bkgd1-1-met/fliesen-in-figma/figma-vorlage-aufgaben.png" alt="Die Vorlage in Figma: 1. vier Anordnungen aus Quadraten und Kreis zum Kopieren, 2. ein leerer Rahmen zum Einfügen der Kopie, 3. Fliesen mit Beispiel und leerem Rahmen zum Nachbauen." />
                </div>
              </li>
            </ol>
          </div>
          <footer class="worksheet-footer"><span>3BKGD1/1 MET · Medientechnik</span><span>2 / 2</span></footer>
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
.worksheet-body > h2 { font-size: 20px; line-height: 1.2; margin: 0 0 6px; }
.intro { margin: 0 0 10px; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 11px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 4px; }
.tasks p { margin: 2px 0; }
.tasks p.subtask { padding-left: 16px; text-indent: -16px; }
/* Bildschirmfoto Figma mit Tabelle der Operationen */
.screenshot { display: block; width: 100%; height: auto; margin-top: 4px; border: 1px solid #d3dad6; box-sizing: border-box; }
/* Screenshot der Vorlage.fig (Seite 2) */
.template-shot { display: block; width: 91%; height: auto; margin: 8px auto 0; border: 1px solid #d3dad6; box-sizing: border-box; }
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
