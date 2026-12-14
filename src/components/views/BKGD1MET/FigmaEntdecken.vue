<script setup>
// Arbeitsauftrag 3BKGD1/1 MET zur Stunde „Figma entdecken – vom Team zur Vektorform“.
// Die SuS probieren jede Funktion einmal aus, haken sie ab und notieren Schwierigkeiten.
// Gestaltung nach der Designvorlage „Wissenssicherung: Text und Kontur“.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)

const steps = [
  { title: 'Teams (Abos) verstehen', task: 'Lege ein neues Team mit dem Namen „CHS Karlsruhe“ an.' },
  { title: 'Neuen Ordner anlegen', task: 'Lege einen neuen Ordner „Medientechnik“ an.' },
  { title: 'Neues Design File anlegen', task: 'Lege ein neues Design-File an und benenne es „Figma entdecken“.' },
  { title: 'Objekte auf eine Arbeitsfläche ziehen und Ebenen', tasks: ['Lege eine Arbeitsfläche an. Erzeuge daneben einen Kreis. Ziehe den Kreis dann auf die Arbeitsfläche.', 'Greife nun den Kreis links im Ebenenfenster und ziehe ihn aus der Ebene heraus. Verschiebe dann die Arbeitsfläche und schaue, was passiert.'] },
  { title: 'Objekte gruppieren und Gruppe auflösen', task: 'Erstelle auf einer Arbeitsfläche 3 Objekte. Gruppiere sie und bewege anschließend die Gruppe. Löse danach die Gruppe auf.' },
  { title: 'Objekte reduzieren', task: 'Erstelle mit dem Stiftwerkzeug mehrere verschiedene Pfade. Füge sie zum Schluss mit der Funktion „Reduzieren“ zu einem Vektorobjekt zusammen.' },
  { title: 'Ankerpunkte auf Pfade hinzufügen', task: 'Zeichne einen Pfad. Füge danach Ankerpunkte hinzu: Drücke „P“ und klicke auf den Pfad.' }
]
const number = index => String(index + 1).padStart(2, '0')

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
    pdf.setProperties({ title: 'Figma entdecken · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Figma_entdecken_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsauftrag · Figma entdecken</h1>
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
            <h2>Figma entdecken – vom Team zur Vektorform</h2>
            <p class="intro">Probiere jede Funktion in Figma einmal selbst aus. Hake sie danach ab. Wenn etwas nicht klappt, notiere es unter „Schwierigkeiten“.</p>

            <ol class="tasks">
              <li v-for="(step, index) in steps" :key="step.title">
                <span class="number">{{ number(index) }}</span>
                <div>
                  <div class="task-head">
                    <span class="box" role="img" aria-label="Kästchen zum Abhaken" />
                    <h3>{{ step.title }}</h3>
                  </div>
                  <p v-if="step.text">{{ step.text }}</p>
                  <p v-if="step.task" class="task"><strong>Aufgabe:</strong> {{ step.task }}</p>
                  <template v-if="step.tasks">
                    <p class="task"><strong>Aufgaben:</strong></p>
                    <p v-for="(task, part) in step.tasks" :key="task" class="subtask">{{ 'abcdefgh'[part] }}) {{ task }}</p>
                  </template>
                  <div class="difficulties"><span>Schwierigkeiten:</span><span class="write-line" /></div>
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
.worksheet-body > h2 { font-size: 20px; line-height: 1.2; margin: 0 0 6px; }
.intro { margin: 0 0 10px; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 11px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.task-head { display: flex; align-items: center; gap: 8px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 2px; }
.tasks p { margin: 2px 0; }
.tasks p.subtask { padding-left: 16px; text-indent: -16px; }
.box { flex-shrink: 0; width: 18px; height: 18px; box-sizing: border-box; border: 1.5px solid #202d32; border-radius: 3px; }
.difficulties { display: flex; align-items: baseline; gap: 2mm; margin-top: 4mm; font-size: 12px; }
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
