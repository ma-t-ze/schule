<script setup>
// Arbeitsauftrag 3BKGD1/1 MET zur Stunde „Vom Schriftzug zur Vektorkontur“ (Phase Anwendung).
// Aufbau nach der Designvorlage A4 · 3BKGD1/1 MET.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)
const example = '/material/3bkgd1-1-met/buchstaben-verformen/ausgangsform-verformung.png'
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
    pdf.setProperties({ title: 'Buchstaben verformen · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Buchstaben_verformen_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsauftrag · Buchstaben verformen</h1>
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
            <div><span>Zeitvorgabe:</span><span class="write-line">ca. 20 Minuten</span></div>
          </div>
          <div class="worksheet-body">
            <h2>Buchstaben verformen</h2>
            <p class="intro">Du verformst in Figma einen Buchstaben. Am Ende lädst du zwei Dateien hoch: die Ausgangsform und die Verformung.</p>
            <p class="check-hint"><span class="check" aria-hidden="true"></span><span>Hake das Kästchen ab, sobald du eine Anweisung erledigt hast.</span></p>

            <ol class="tasks">
              <li>
                <span class="number">01</span>
                <div>
                  <h3>Arbeitsfläche anlegen</h3>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>Lege eine Arbeitsfläche an. Größe: <strong>300 × 300 px</strong>.</span></p>
                </div>
              </li>
              <li>
                <span class="number">02</span>
                <div>
                  <h3>Buchstaben setzen</h3>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>a) Schreibe einen Buchstaben auf die Arbeitsfläche.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>b) Stelle die Schriftgröße auf etwa <strong>200</strong>.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>c) Wähle selbst eine Schriftart.</span></p>
                </div>
              </li>
              <li>
                <span class="number">03</span>
                <div>
                  <h3>Arbeitsfläche kopieren</h3>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>Kopiere die ganze Arbeitsfläche <span class="key">⌘ C</span>. Füge sie daneben ein <span class="key">⌘ V</span>.</span></p>
                </div>
              </li>
              <li>
                <span class="number">04</span>
                <div>
                  <h3>In Kontur umwandeln</h3>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>a) Wähle den Buchstaben auf der rechten Arbeitsfläche aus.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>b) Wandle ihn in eine Kontur um: Rechtsklick → <strong>Kontur umwandeln</strong>.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>c) Kopiere diese Arbeitsfläche noch einmal. Füge sie rechts daneben ein.</span></p>
                </div>
              </li>
              <li>
                <span class="number">05</span>
                <div>
                  <h3>Ankerpunkte verschieben</h3>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>a) Doppelklicke in der <strong>rechten</strong> Version auf den Buchstaben. Jetzt siehst du die Ankerpunkte.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>b) Ziehe Ankerpunkte weg oder verbiege die Linien.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>c) Fertig? Drücke <span class="key">Enter</span>.</span></p>
                </div>
              </li>
              <li>
                <span class="number">06</span>
                <div>
                  <h3>Benennen und hochladen</h3>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>a) Benenne die Arbeitsfläche mit der Kontur <strong>Ausgangsform</strong>. Benenne die verformte Arbeitsfläche <strong>Verformung</strong>.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>b) Exportiere beide Arbeitsflächen als <strong>SVG</strong>.</span></p>
                  <p class="step"><span class="check" aria-hidden="true"></span><span>c) Öffne den Link in Teams. Lade dort beide Dateien hoch: zuerst die Ausgangsform, dann die Verformung.</span></p>
                </div>
              </li>
            </ol>

            <figure class="example">
              <img :src="example" alt="Beispiel in Figma: links die Arbeitsfläche Ausgangsform mit einem M, rechts die Arbeitsfläche Verformung mit demselben M, dessen Ankerpunkte nach außen gezogen sind.">
              <figcaption>So sieht es am Ende aus: links die Ausgangsform, rechts die Verformung.</figcaption>
            </figure>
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
.worksheet-body { flex: 1; min-height: 0; padding-top: 14px; font-size: 12.5px; line-height: 1.4; }
.worksheet-body > h2 { font-size: 20px; line-height: 1.2; margin: 0 0 6px; }
.worksheet-details { display: flex; gap: 14mm; margin-top: 5mm; font-size: 12px; }
.worksheet-details > div { display: flex; flex: 1; align-items: baseline; gap: 2mm; }
.write-line { flex: 1; min-height: 5mm; border-bottom: 1px solid #abb3b5; }
.intro { margin: 0 0 6px; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 2px; }
.tasks p { margin: 1px 0; }
.step, .check-hint { display: flex; align-items: flex-start; gap: 7px; }
.check { flex: none; width: 11px; height: 11px; margin-top: 3px; border: 1.2px solid #202d32; border-radius: 2px; box-sizing: border-box; }
.check-hint { margin: 0 0 10px; padding: 6px 9px; background: #f1f3f2; border-radius: 4px; font-weight: 500; }
.check-hint .check { margin-top: 3px; }
.key { display: inline-block; padding: 0 5px; border: 1px solid #c5ccc9; border-radius: 4px; font-size: 11px; line-height: 1.5; white-space: nowrap; }
.example { margin: 10px 0 0; }
.example img { display: block; width: auto; max-width: 100%; max-height: 66mm; border: 1px solid #d3dad6; }
.example figcaption { margin-top: 4px; font-size: 11px; color: #5f6a66; }
.worksheet-footer { display: flex; justify-content: space-between; gap: 12px; padding-top: 12px; border-top: 1px solid #d3dad6; font-size: 10px; }
@media (max-width: 700px) { .design-template-page { padding: 16px; } }
@media print {
  .screen-only { display: none; }
  .design-template-page { padding: 0; }
  .papers { margin: 0; }
  .paper-frame { height: auto !important; margin: 0; }
  .a4-paper { transform: none !important; box-shadow: none; }
}
</style>
