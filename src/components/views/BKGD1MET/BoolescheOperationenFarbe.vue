<script setup>
// Arbeitsblatt 3BKGD1/1 MET: Boolesche Operationen – Farbe. Kopie von BoolescheOperationen.vue als eigenständige Variante.
// Ablauf: Einzelarbeit (ca. 10 Min.) Umriss der neuen Form mit Bleistift nachzeichnen und schraffieren, danach Partnerarbeit (ca. 3 Min.) vergleichen.
// Gestaltung nach der Vorlage „Wissenssicherung: Text und Kontur“ (TextUndKontur.vue): Aufgabenblöcke 01/02 mit Nummernfeld.
// Bewusst ohne Lösung: Alle vier Ausgangsfiguren sind identisch.
// Je Operation zusätzlich ein Hinweis, welche Farbe die neue Form erhält.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)

// Ausgangsfigur: zwei gleich große, um 45° gedrehte Quadrate nebeneinander auf derselben Höhe.
// Halbe Diagonale d, Mittelpunktabstand d → Überlappung = die Hälfte der Rautenbreite.
const W = 300, H = 200, d = 80, cy = H / 2
const shift = d
const redX = W / 2 - shift / 2, blueX = W / 2 + shift / 2
const overlap = d - shift / 2
const diamond = (cx, r) => `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`
// Kräftigere Pastellfüllungen, damit sie auch im Druck sichtbar sind (Bleistift bleibt erkennbar); Überlappung als Violett. Konturen in dunklerem Farbton zuletzt, damit sie über allen Flächen liegen.
// Blau liegt unten: Ihre Kontur ist außerhalb der roten Form durchgezogen (Maske) und innerhalb der roten Form gestrichelt (Clip-Pfad).
const figureSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${H * 4}" viewBox="0 0 ${W} ${H}">
<defs>
<clipPath id="inside-red"><polygon points="${diamond(redX, d)}"/></clipPath>
<mask id="outside-red"><rect width="${W}" height="${H}" fill="#fff"/><polygon points="${diamond(redX, d)}" fill="#000"/></mask>
</defs>
<rect width="${W}" height="${H}" fill="#ffffff"/>
<polygon points="${diamond(blueX, d)}" fill="#a9c6ee"/>
<polygon points="${diamond(redX, d)}" fill="#f0a3a3"/>
<polygon points="${diamond(W / 2, overlap)}" fill="#c6a6e2"/>
<polygon points="${diamond(blueX, d)}" fill="none" stroke="#3f74c4" stroke-width="2" stroke-linejoin="round" mask="url(#outside-red)"/>
<polygon points="${diamond(blueX, d)}" fill="none" stroke="#3f74c4" stroke-width="2" stroke-dasharray="5 4" clip-path="url(#inside-red)"/>
<polygon points="${diamond(redX, d)}" fill="none" stroke="#c94848" stroke-width="2" stroke-linejoin="round"/>
</svg>`
// SVG → PNG, damit die Figur im PDF (html2canvas) genauso erscheint wie am Bildschirm.
const figure = ref(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(figureSvg)}`)
function toPng(source) {
  return new Promise(resolve => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = W * 4; canvas.height = H * 4
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/png'))
    }
    image.onerror = () => resolve(source)
    image.src = source
  })
}

const instructions = [
  'a) Lies jeden Satz. Zeichne in der Figur daneben mit Bleistift den Umriss der Form nach, die bei der Operation entsteht. Schraffiere die Fläche der neu entstandenen Form. (Einzelarbeit, 10 Min.)',
  'b) Lies die Hinweise. Trage bei jeder Figur oben rechts in das Kästchen „Farbe“ ein: R für Rot oder B für Blau.',
  'c) Vergleiche mit deinem Nachbarn. Kreist ein, wo ihr euch nicht einig seid. (3 Min.)'
]
const rows = [
  { name: 'Vereinigen', sentence: 'Beide Formen verschmelzen zu einer einzigen Form.', color: 'Die neue Form bekommt die Farbe der oberen Form.' },
  { name: 'Subtrahieren', sentence: 'Die obere Form schneidet den überlappenden Bereich aus der unteren Form heraus. Danach löscht sie diesen Bereich und sich selbst.', color: 'Die Form, die übrig bleibt, behält ihre Farbe.' },
  { name: 'Schnittmenge', sentence: 'Nur der Bereich, in dem sich die beiden Formen überlappen, bleibt erhalten. Der Rest wird gelöscht.', color: 'Die neue Form bekommt die Farbe der oberen Form.' },
  { name: 'Ausschließen', sentence: 'Nur der Bereich, in dem sich die Formen nicht überlappen, bleibt erhalten. Der Rest wird gelöscht.', color: 'Die neuen Formen bekommen die Farbe der oberen Form.' }
]

let observer
onMounted(async () => { figure.value = await toPng(figure.value) })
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
    pdf.setProperties({ title: 'Boolesche Operationen Farbe · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Boolesche_Operationen_Farbe_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsblatt · Boolesche Operationen Farbe</h1>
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
            <div><span>Sozialform:</span><span class="write-line">Einzelarbeit, danach Partnerarbeit</span></div>
            <div><span>Zeitvorgabe:</span><span class="write-line">13 Minuten</span></div>
          </div>
          <div class="worksheet-body">
            <h2>Boolesche Operationen – wie aus zwei Formen neue Formen entstehen</h2>
            <p class="intro">Bei einer booleschen Operation entsteht aus zwei Formen, die sich überlappen, eine neue Form. Welche Fläche übrig bleibt und welche Farbe sie bekommt, hängt von der Operation ab.</p>
            <p class="legend">
              <span><i class="swatch red" />Rote Form = liegt oben</span>
              <span class="divider">|</span>
              <span><i class="swatch blue" />Blaue Form = liegt unten</span>
              <span class="divider">|</span>
              <span><i class="swatch violet" />Violett = hier überlappen sich beide</span>
            </p>
            <ol class="tasks">
              <li>
                <span class="number">01</span>
                <div>
                  <h3>Welche Form ergibt sich und welche Farbe bekommt sie?</h3>
                  <p v-for="item in instructions" :key="item" class="step">{{ item }}</p>
                  <table class="operations">
                    <tbody>
                      <tr v-for="row in rows" :key="row.name">
                        <td class="figure-cell"><img :src="figure" alt="Rote Raute links, blaue Raute rechts, in der Mitte überlappen sie sich violett" /><span class="color-field">Farbe:<span class="color-box" :aria-label="`Kästchen für die Farbe bei ${row.name}: R oder B eintragen`" /></span></td>
                        <td class="text-cell"><strong>{{ row.name }}</strong><p>{{ row.sentence }}</p><p class="color-hint"><strong>Hinweis:</strong> <template v-for="(part, index) in row.color.split('Farbe')" :key="index"><strong v-if="index">Farbe</strong>{{ part }}</template></p></td>
                      </tr>
                    </tbody>
                  </table>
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
/* Werte aus der Vorlage „Wissenssicherung: Text und Kontur“ */
.worksheet-body { flex: 1; min-height: 0; padding-top: 14px; font-size: 12.5px; line-height: 1.4; }
.worksheet-body > h2 { font-size: 20px; line-height: 1.2; margin: 0 0 6px; }
.intro { margin: 0 0 8px; }
.legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 10px; font-size: 12px; }
.legend span { display: inline-flex; align-items: center; gap: 5px; }
.legend .divider { color: #8a9597; }
.swatch { display: inline-block; width: 12px; height: 12px; border-radius: 2px; }
.swatch.red { background: #f0a3a3; }
.swatch.blue { background: #a9c6ee; }
.swatch.violet { background: #c6a6e2; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 2px; }
.tasks p { margin: 2px 0; }
.tasks p.step { margin: 0 0 2px; }
table { border-collapse: collapse; margin-top: 6px; }
th, td { border: 1px solid #000; padding: 3px 10px; text-align: left; }
.operations { width: 100%; }
.operations td { vertical-align: middle; }
.figure-cell { position: relative; width: 64mm; padding: 1.5mm; }
/* Beschriftetes Kästchen „Farbe:“ zum Eintragen der Farbe (R = Rot, B = Blau) */
.color-field { position: absolute; top: 2mm; right: 2mm; display: inline-flex; align-items: center; gap: 1.5mm; font-size: 11px; font-weight: 600; }
.color-box { width: 7mm; height: 7mm; box-sizing: border-box; border: 1.2px solid #202d32; border-radius: 2px; background: #fff; }
.figure-cell img { display: block; width: 60mm; height: 40mm; }
.text-cell { padding: 2mm 4mm; }
.text-cell p { margin: 2px 0 0; }
.text-cell p.color-hint { margin-top: 10px; color: #526166; }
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
