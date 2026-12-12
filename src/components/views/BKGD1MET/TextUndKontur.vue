<script setup>
// Wissenssicherung 3BKGD1/1 MET zur Stunde „Vom Schriftzug zur Vektorkontur“ (Phase Erkenntnissicherung).
// Seite 1: Arbeitsblatt für die SuS; Seite 2: Lösung für die Dokumentenkamera.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'
import letter from '../Unterrichtsbaukasten/praesentation/beispiel-m.json'
import { segmentsToPath, fitViewBox } from '../Unterrichtsbaukasten/svgMorph.js'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)

// Abbildungen: quadratisches SVG mit fester Größe, danach in PNG umgewandelt.
// html2canvas (PDF) beachtet object-fit nicht und zeichnet SVG-Bilder unzuverlässig; PNG erscheint im PDF wie am Bildschirm.
const outline = letter.paths.map(path => ({ ...path, to: path.from }))
const fitted = fitViewBox(outline, 0.08)
const side = Math.max(fitted[2], fitted[3])
const box = [fitted[0] - (side - fitted[2]) / 2, fitted[1] - (side - fitted[3]) / 2, side, side]
const IMAGE_SIZE = 600
const svgImage = content => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${IMAGE_SIZE}" height="${IMAGE_SIZE}" viewBox="${box.join(' ')}">${content}</svg>`)}`
function toPng(source) {
  return new Promise(resolve => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = IMAGE_SIZE
      const context = canvas.getContext('2d')
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, IMAGE_SIZE, IMAGE_SIZE)
      context.drawImage(image, 0, 0, IMAGE_SIZE, IMAGE_SIZE)
      resolve(canvas.toDataURL('image/png'))
    }
    image.onerror = () => resolve(source)
    image.src = source
  })
}
const shape = letter.paths.map(path => `<path d="${segmentsToPath(path.from)}" fill="FILL" fill-rule="${path.fillRule}"/>`).join('')
const anchors = letter.paths.flatMap(path => path.from.filter(segment => segment.values.length).map(segment => segment.values.slice(-2)))
const dot = box[2] / 90
// Text: gefüllter Buchstabe im Textrahmen. Kontur: nur die Umrisslinie mit Ankerpunkten.
const textImage = ref(svgImage(`<rect x="${box[0] + dot}" y="${box[1] + dot}" width="${box[2] - dot * 2}" height="${box[3] - dot * 2}" fill="none" stroke="#2b6cb0" stroke-width="${dot / 2}" stroke-dasharray="${dot * 2} ${dot * 1.5}"/>${shape.replaceAll('FILL', '#202d32')}`))
const outlineImage = ref(svgImage(`${shape.replaceAll('FILL', '#e9eceb').replaceAll('/>', ` stroke="#202d32" stroke-width="${dot / 2}"/>`)}${anchors.map(([x, y]) => `<rect x="${x - dot}" y="${y - dot}" width="${dot * 2}" height="${dot * 2}" fill="#fff" stroke="#2b6cb0" stroke-width="${dot / 2}"/>`).join('')}`))

const table = [
  { action: 'Schriftart wechseln', text: true },
  { action: 'Andere Buchstaben tippen', text: true },
  { action: 'Einen Ankerpunkt verschieben', text: false },
  { action: 'Die Form frei verbiegen', text: false }
]
const gaps = [
  { before: 'a) Als Text kann ich die', answer: 'Schriftart', after: 'und den Inhalt ändern.' },
  { before: 'b) Die einzelnen', answer: 'Ankerpunkte', after: 'des Buchstabens erreiche ich als Text nicht.' },
  { before: 'c) Als Kontur kann ich den Buchstaben frei', answer: 'verformen', after: '.' },
  { before: 'd) Als Kontur kann ich den', answer: 'Text', after: 'nicht mehr ändern.' }
]
const words = ['Ankerpunkte', 'Schriftart', 'Text', 'verformen']

let observer
onMounted(async () => {
  ;[textImage.value, outlineImage.value] = await Promise.all([toPng(textImage.value), toPng(outlineImage.value)])
})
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
    pdf.setProperties({ title: 'Text und Kontur · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Text_und_Kontur_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Wissenssicherung · Text und Kontur</h1>
      <Button label="Als PDF herunterladen" :loading="busy" @click="downloadPdf" />
      <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    </div>
    <div ref="container" class="papers">
      <div v-for="solution in [false, true]" :key="String(solution)" class="paper-frame" :style="{ height: `${1122.52 * scale}px` }">
        <article class="a4-paper" :class="{ solution }" :style="{ transform: `scale(${scale})` }">
          <header class="worksheet-header">
            <img src="/designvorlagen/chs.svg" width="128" height="44" alt="CHS-Logo" />
            <h2>BERUFSKOLLEG GRAFIKDESIGN</h2>
            <p>Medientechnik Schuljahr 1 | chs | Heckel</p>
          </header>
          <div class="worksheet-details" aria-label="Angaben zum Arbeitsauftrag">
            <div><span>Sozialform:</span><span class="write-line">Einzelarbeit, danach Plenum</span></div>
            <div><span>Zeitvorgabe:</span><span class="write-line">ca. 8 Minuten</span></div>
          </div>
          <div class="worksheet-body">
            <h2>Text und Kontur{{ solution ? ' · Lösung' : '' }}</h2>
            <p class="intro">Beim Umwandeln wird der äußere Rand eines Textes oder einer Linie zu einem Pfad mit Ankerpunkten, der eine Fläche umschließt und sich frei verformen lässt. Danach lassen sich Schrift, Inhalt und Strichstärke aber nicht mehr ändern. Deshalb vorher immer eine Kopie anlegen.</p>
            <p class="intro"><strong>Anwendungsbeispiele:</strong> Schneideplotter, Laser und Stickmaschinen können keine Schrift und keine Linienstärke verarbeiten, sondern brauchen geschlossene Pfade. Auch in der Animation braucht man Umrisse, denn erst als Pfad lassen sich einzelne Punkte bewegen.</p>

            <div class="figures">
              <figure><img :src="textImage" alt="Der Buchstabe M als Text in einem gestrichelten Textrahmen"><figcaption>Text</figcaption></figure>
              <figure><img :src="outlineImage" alt="Der Buchstabe M als Kontur mit sichtbaren Ankerpunkten"><figcaption>Kontur</figcaption></figure>
            </div>

            <ol class="tasks">
              <li>
                <span class="number">01</span>
                <div>
                  <h3>Was geht?</h3>
                  <p>Kreuze an, ob du das beim Text oder bei der Kontur machen kannst.</p>
                  <table>
                    <thead><tr><th></th><th>Text</th><th>Kontur</th></tr></thead>
                    <tbody>
                      <tr v-for="row in table" :key="row.action">
                        <td>{{ row.action }}</td>
                        <td><span class="box">{{ solution && row.text ? '✕' : '' }}</span></td>
                        <td><span class="box">{{ solution && !row.text ? '✕' : '' }}</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </li>
              <li>
                <span class="number">02</span>
                <div>
                  <h3>Ergänze die Lücken</h3>
                  <p class="words">Wörter: {{ words.join(' · ') }}</p>
                  <p v-for="gap in gaps" :key="gap.answer" class="gap-line">{{ gap.before }} <span class="gap">{{ solution ? gap.answer : '' }}</span>{{ /^[.,]/.test(gap.after) ? '' : ' ' }}{{ gap.after }}</p>
                </div>
              </li>
            </ol>
          </div>
          <footer class="worksheet-footer"><span>3BKGD1/1 MET · Medientechnik</span><span>{{ solution ? '2 / 2 · Lösung' : '1 / 2' }}</span></footer>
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
.intro { margin: 0 0 8px; }
.figures { display: flex; gap: 10mm; margin: 0 0 10px; }
.figures figure { margin: 0; text-align: center; }
.figures img { display: block; width: 36mm; height: 36mm; object-fit: contain; }
.figures figcaption { margin-top: 3px; font-weight: 600; font-size: 12px; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 2px; }
.tasks p { margin: 2px 0; }
table { border-collapse: collapse; margin-top: 4px; }
th, td { border: 1px solid #d3dad6; padding: 3px 10px; text-align: left; }
th:not(:first-child), td:not(:first-child) { width: 22mm; text-align: center; }
td:first-child { min-width: 62mm; }
.box { display: inline-grid; place-items: center; width: 12px; height: 12px; border: 1.2px solid #202d32; border-radius: 2px; font-size: 11px; line-height: 1; vertical-align: middle; }
.words { display: inline-block; padding: 3px 9px; border: 1px solid #c5ccc9; border-radius: 4px; }
.gap { display: inline-block; min-width: 45mm; height: 7mm; vertical-align: bottom; border-bottom: 1px solid #202d32; text-align: center; line-height: 7mm; }
.tasks p.gap-line { margin: 0 0 4mm; }
.tasks p.words { margin-bottom: 5mm; }
.solution .gap, .solution .box { color: #b23a3a; font-weight: 600; }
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
