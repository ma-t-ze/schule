<script setup>
// Arbeitsblatt 3BKGD1/1 MET: Boolesche Operationen (Vereinigen, Subtrahieren, Schnittmenge, Ausschließen).
// Ablauf: Einzelarbeit (ca. 10 Min.) Zuordnung: Hinter jeden Satz die Nummer des passenden Figma-Ergebnisses schreiben, danach Partnerarbeit (ca. 3 Min.) vergleichen.
// Gestaltung nach der Vorlage „Wissenssicherung: Text und Kontur“ (TextUndKontur.vue): Aufgabenblöcke 01/02 mit Nummernfeld.
// Oben zwei Ausgangsbilder (Formen fahren ineinander, Formen überlappen), darunter Tabelle (Satz | Nummernfeld), darunter die vier Ergebnisse in gemischter Reihenfolge.
// Lösung (nicht auf dem Blatt): Vereinigen 2, Subtrahieren 4, Schnittmenge 1, Ausschließen 3.
// Ohne Farben: Quadrate grau, Konturen schwarz. Oben = durchgezogene Linie, unten = im Überlappungsbereich gestrichelte Linie.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)

// Figuren wie in den Figma-Symbolen der booleschen Operationen: zwei gleich große, achsenparallele Quadrate,
// das obere links oben, das untere rechts unten, um die halbe Seitenlänge versetzt (Überlappung = ein Viertel der Fläche).
const S = 70, O = S / 2
const GREY = '#d9d9d9'
const LINE = 'stroke="#000000" stroke-width="0.8" stroke-linejoin="round"'
const square = (x, y) => `${x},${y} ${x + S},${y} ${x + S},${y + S} ${x},${y + S}`
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>${body}</svg>`

// Ausgangsbild 1: Die Formen fahren ineinander (getrennt, Pfeile zeigen die Bewegung)
const TOP_W = 240, TOP_H = 190
const apartSvg = svg(TOP_W, TOP_H, `
<defs><marker id="head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#000"/></marker></defs>
<polygon points="${square(135, 110)}" fill="${GREY}" ${LINE}/>
<polygon points="${square(35, 10)}" fill="${GREY}" ${LINE}/>
<line x1="56" y1="31" x2="94" y2="69" stroke="#000" stroke-width="1.6" marker-end="url(#head)"/>
<line x1="184" y1="159" x2="146" y2="121" stroke="#000" stroke-width="1.6" marker-end="url(#head)"/>`)

// Ausgangsbild 2: Die Formen überlappen sich. Unteres Quadrat: außerhalb des oberen durchgezogen (Maske), innerhalb gestrichelt (Clip-Pfad).
const ol = (TOP_W - S - O) / 2, ot = (TOP_H - S - O) / 2
const upper = square(ol, ot), lower = square(ol + O, ot + O)
const overlapSvg = svg(TOP_W, TOP_H, `
<defs>
<clipPath id="inside-upper"><polygon points="${upper}"/></clipPath>
<mask id="outside-upper"><rect width="${TOP_W}" height="${TOP_H}" fill="#fff"/><polygon points="${upper}" fill="#000"/></mask>
</defs>
<polygon points="${lower}" fill="${GREY}"/>
<polygon points="${upper}" fill="${GREY}"/>
<polygon points="${lower}" fill="none" ${LINE} mask="url(#outside-upper)"/>
<polygon points="${lower}" fill="none" ${LINE} stroke-dasharray="4 3" clip-path="url(#inside-upper)"/>
<polygon points="${upper}" fill="none" ${LINE}/>`)

// Ergebnisse nach der Operation (wie in Figma): nur die übrig bleibende Fläche, grau mit Kontur
const R = 150, l = (R - S - O) / 2, t = l
const results = {
  // Vereinigen: Umriss beider Quadrate als eine Form
  union: `<polygon points="${l},${t} ${l + S},${t} ${l + S},${t + O} ${l + O + S},${t + O} ${l + O + S},${t + O + S} ${l + O},${t + O + S} ${l + O},${t + S} ${l},${t + S}" fill="${GREY}" ${LINE}/>`,
  // Subtrahieren: unteres Quadrat ohne den überlappenden Bereich
  subtract: `<polygon points="${l + S},${t + O} ${l + O + S},${t + O} ${l + O + S},${t + O + S} ${l + O},${t + O + S} ${l + O},${t + S} ${l + S},${t + S}" fill="${GREY}" ${LINE}/>`,
  // Schnittmenge: nur der überlappende Bereich
  intersect: `<polygon points="${l + O},${t + O} ${l + S},${t + O} ${l + S},${t + S} ${l + O},${t + S}" fill="${GREY}" ${LINE}/>`,
  // Ausschließen: beide Quadrate, der überlappende Bereich wird zum Loch
  exclude: `<path d="M${l},${t} H${l + S} V${t + S} H${l} Z M${l + O},${t + O} H${l + O + S} V${t + O + S} H${l + O} Z" fill="${GREY}" fill-rule="evenodd" ${LINE}/>`
}
// Gemischte Reihenfolge, damit die Nummern nicht der Reihenfolge der Sätze folgen
const resultOrder = [
  { number: 1, key: 'intersect', alt: 'Ein kleines graues Quadrat.' },
  { number: 2, key: 'union', alt: 'Eine graue Form aus zwei versetzten Quadraten ohne Linie in der Mitte.' },
  { number: 3, key: 'exclude', alt: 'Zwei versetzte graue Quadrate, deren gemeinsamer Bereich weiß ist.' },
  { number: 4, key: 'subtract', alt: 'Ein graues Quadrat rechts unten, dem die linke obere Ecke fehlt.' }
]

// SVG → PNG, damit die Figuren im PDF (html2canvas) genauso erscheinen wie am Bildschirm.
const toUrl = source => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
const images = ref({
  apart: toUrl(apartSvg),
  overlap: toUrl(overlapSvg),
  ...Object.fromEntries(Object.entries(results).map(([key, body]) => [key, toUrl(svg(R, R, body))]))
})
function toPng(source) {
  return new Promise(resolve => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth; canvas.height = image.naturalHeight
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/png'))
    }
    image.onerror = () => resolve(source)
    image.src = source
  })
}

// a) steht über den Ausgangsbildern, b) unter den Ergebnissen
const instructions = [
  'a) Lies jeden Satz. Welches Figma-Ergebnis passt dazu? Schreibe die Nummer des Ergebnisses in das Feld hinter dem Satz. (Einzelarbeit, 10 Min.)',
  'b) Vergleiche mit deinem Nachbarn. Kreist ein, wo ihr euch nicht einig seid. (3 Min.)'
]
const rows = [
  { name: 'Vereinigen', sentence: 'Beide Formen verschmelzen zu einer einzigen Form.' },
  { name: 'Subtrahieren', sentence: 'Die obere Form schneidet den überlappenden Bereich aus der unteren Form heraus. Danach löscht sie diesen Bereich und sich selbst.' },
  { name: 'Schnittmenge', sentence: 'Nur der Bereich, in dem sich die beiden Formen überlappen, bleibt erhalten. Der Rest wird gelöscht.' },
  { name: 'Ausschließen', sentence: 'Nur der Bereich, in dem sich die Formen nicht überlappen, bleibt erhalten. Der Rest wird gelöscht.' }
]

let observer
onMounted(async () => { images.value = Object.fromEntries(await Promise.all(Object.entries(images.value).map(async ([key, url]) => [key, await toPng(url)]))) })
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
    pdf.setProperties({ title: 'Boolesche Operationen · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Boolesche_Operationen_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsblatt · Boolesche Operationen</h1>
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
            <p class="intro">Die booleschen Operationen sind nach dem Mathematiker George Boole benannt. Bei einer booleschen Operation entsteht aus zwei Formen, die sich überlappen, eine neue Form. Welche Fläche übrig bleibt, hängt von der Operation ab. Insgesamt gibt es vier boolesche Operationen. In Figma heißen sie Vereinigen, Subtrahieren, Schneiden (Schnittmenge) und Ausschließen.</p>
            <ol class="tasks">
              <li>
                <span class="number">01</span>
                <div>
                  <h3>Welche Form bleibt übrig?</h3>
                  <p class="step">{{ instructions[0] }}</p>
                  <div class="start-figures">
                    <figure>
                      <img :src="images.apart" alt="Zwei getrennte graue Quadrate, links oben und rechts unten. Zwei Pfeile zeigen, dass sie aufeinander zufahren." />
                      <figcaption>Die Formen fahren ineinander.</figcaption>
                    </figure>
                    <figure>
                      <img :src="images.overlap" alt="Zwei graue Quadrate, die sich an einer Ecke überlappen. Das linke obere liegt oben, das rechte untere liegt unten und hat im Überlappungsbereich eine gestrichelte Linie." />
                      <figcaption>Die Formen überlappen sich.</figcaption>
                    </figure>
                  </div>
                  <p class="legend">
                    <span><i class="line-sample solid" />Quadrat mit durchgezogener Linie = liegt oben</span>
                    <span class="divider">|</span>
                    <span><i class="line-sample dashed" />Quadrat mit gestrichelter Linie = liegt unten</span>
                  </p>
                  <table class="operations">
                    <tbody>
                      <tr v-for="row in rows" :key="row.name">
                        <td class="text-cell"><strong>{{ row.name }}</strong><p>{{ row.sentence }}</p></td>
                        <td class="answer-cell"><span class="answer-box" aria-label="Feld für die Nummer" /></td>
                      </tr>
                    </tbody>
                  </table>
                  <p class="results-title">Figma-Ergebnisse</p>
                  <div class="results">
                    <figure v-for="result in resultOrder" :key="result.number">
                      <span class="result-number">{{ result.number }}</span>
                      <img :src="images[result.key]" :alt="result.alt" />
                    </figure>
                  </div>
                  <p class="step after-table">{{ instructions[1] }}</p>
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
.tasks p.legend { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 4px 0 0; font-size: 12px; }
.legend span { display: inline-flex; align-items: center; gap: 5px; }
.legend .divider { color: #8a9597; }
.line-sample { display: inline-block; width: 22px; border-top: 1px solid #000; }
.line-sample.dashed { border-top-style: dashed; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 2px; }
.tasks p { margin: 2px 0; }
.tasks p.step { margin: 0 0 2px; }
.tasks p.step.after-table { margin-top: 10px; }
table { border-collapse: collapse; margin-top: 6px; }
th, td { border: 1px solid #000; padding: 3px 10px; text-align: left; }
/* Ausgangsbilder: Formen fahren ineinander | Formen überlappen */
.start-figures { display: flex; gap: 8mm; margin-top: 6px; }
.start-figures figure { margin: 0; }
.start-figures img { display: block; width: 56mm; height: 44.3mm; border: 1px solid #d3dad6; }
.start-figures figcaption { margin-top: 2px; font-size: 11.5px; }
/* Zuordnungstabelle: links der Satz, rechts ein Feld für die Nummer */
.operations { width: 100%; }
.operations td { vertical-align: middle; }
.text-cell { padding: 1.5mm 3mm; }
.text-cell p { margin: 2px 0 0; }
.answer-cell { width: 20mm; text-align: center; }
.answer-box { display: inline-block; width: 11mm; height: 9mm; border: 1px solid #000; vertical-align: middle; }
/* Figma-Ergebnisse, nummeriert in gemischter Reihenfolge */
.tasks p.results-title { margin: 10px 0 4px; font-weight: 600; }
.results { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4mm; }
.results figure { position: relative; margin: 0; }
.results img { display: block; width: 100%; aspect-ratio: 1; border: 1px solid #d3dad6; }
.result-number { position: absolute; left: 1.5mm; top: 1.5mm; display: grid; place-items: center; width: 7mm; height: 7mm; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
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
