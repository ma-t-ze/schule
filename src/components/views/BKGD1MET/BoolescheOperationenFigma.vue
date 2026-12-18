<script setup>
// Arbeitsblatt 3BKGD1/1 MET: Boolesche Operationen erarbeiten – auf Papier, noch ohne Rechner (Einzelarbeit 7 Min., danach Partnerarbeit 3 Min.).
// Bezug zu Figma: Die Operationen tragen die Namen aus dem deutschen Figma-Menü, später arbeiten die Schülerinnen und Schüler damit in Figma.
// Nur eine Zuordnungsaufgabe: Operation (Name + was sie macht) → Nummer des Ergebnisses.
// In der Tabelle steht vor jedem Namen das Figma-Icon der Operation (nachgezeichnet, dunkel auf weiß für den Druck).
// Lösung (nicht auf dem Blatt): Einschließen 3, Subtrahieren 1, Schneiden 4, Ausschließen 2.
// Gestaltung nach der Vorlage „Wissenssicherung: Text und Kontur“ (TextUndKontur.vue).
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)

// Zwei gleich große, achsenparallele Quadrate wie in den Figma-Symbolen: oben links oben, unten rechts unten, um die halbe Seite versetzt.
const S = 70, O = S / 2, R = 150
const l = (R - S - O) / 2, t = l
const GREY = '#d9d9d9'
const LINE = 'stroke="#000000" stroke-width="0.8" stroke-linejoin="round"'
const square = (x, y) => `${x},${y} ${x + S},${y} ${x + S},${y + S} ${x},${y + S}`
const upper = square(l, t), lower = square(l + O, t + O)
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="${R * 4}" height="${R * 4}" viewBox="0 0 ${R} ${R}"><rect width="${R}" height="${R}" fill="#ffffff"/>${body}</svg>`

// Ausgangslage: Das obere Quadrat wirft einen weichen Schatten auf das untere, so sieht man, dass es oben liegt.
// Die Kontur des unteren Quadrats ist im Überlappungsbereich gestrichelt (Clip-Pfad), außerhalb durchgezogen (Maske).
const startSvg = svg(`
<defs>
<filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5"/></filter>
<clipPath id="inside-upper"><polygon points="${upper}"/></clipPath>
<mask id="outside-upper"><rect width="${R}" height="${R}" fill="#fff"/><polygon points="${upper}" fill="#000"/></mask>
</defs>
<polygon points="${lower}" fill="${GREY}"/>
<polygon points="${lower}" fill="none" ${LINE} mask="url(#outside-upper)"/>
<polygon points="${square(l + 4, t + 5)}" fill="#000000" fill-opacity="0.4" filter="url(#soft-shadow)"/>
<polygon points="${upper}" fill="${GREY}"/>
<polygon points="${lower}" fill="none" ${LINE} stroke-dasharray="4 3" clip-path="url(#inside-upper)"/>
<polygon points="${upper}" fill="none" ${LINE}/>`)

// Ergebnisse an derselben Stelle wie die Ausgangsquadrate (so wie Figma sie zeigt)
const results = {
  union: `<polygon points="${l},${t} ${l + S},${t} ${l + S},${t + O} ${l + O + S},${t + O} ${l + O + S},${t + O + S} ${l + O},${t + O + S} ${l + O},${t + S} ${l},${t + S}" fill="${GREY}" ${LINE}/>`,
  subtract: `<polygon points="${l + S},${t + O} ${l + O + S},${t + O} ${l + O + S},${t + O + S} ${l + O},${t + O + S} ${l + O},${t + S} ${l + S},${t + S}" fill="${GREY}" ${LINE}/>`,
  intersect: `<polygon points="${l + O},${t + O} ${l + S},${t + O} ${l + S},${t + S} ${l + O},${t + S}" fill="${GREY}" ${LINE}/>`,
  exclude: `<path d="M${l},${t} H${l + S} V${t + S} H${l} Z M${l + O},${t + O} H${l + O + S} V${t + O + S} H${l + O} Z" fill="${GREY}" fill-rule="evenodd" ${LINE}/>`
}
// Gemischte Reihenfolge, damit die Nummern nicht der Reihenfolge in der Tabelle folgen
const resultOrder = [
  { number: 1, key: 'subtract', alt: 'Ein graues Quadrat rechts unten, dem die linke obere Ecke fehlt.' },
  { number: 2, key: 'exclude', alt: 'Zwei versetzte graue Quadrate, deren gemeinsamer Bereich weiß ist.' },
  { number: 3, key: 'union', alt: 'Eine graue Form aus zwei versetzten Quadraten ohne Linie in der Mitte.' },
  { number: 4, key: 'intersect', alt: 'Ein kleines graues Quadrat in der Mitte.' }
]
// Namen wie im deutschen Figma-Menü, dazu ein Satz, was die Operation macht
const operations = [
  { key: 'union', name: 'Einschließen', sentence: 'Beide Formen verschmelzen zu einer einzigen Form.' },
  { key: 'subtract', name: 'Subtrahieren', sentence: 'Die obere Form schneidet den überlappenden Bereich aus der unteren Form heraus. Danach verschwindet sie selbst.' },
  { key: 'intersect', name: 'Schneiden', sentence: 'Nur der Bereich, in dem sich die beiden Formen überlappen, bleibt übrig.' },
  { key: 'exclude', name: 'Ausschließen', sentence: 'Nur die Bereiche, in denen sich die Formen nicht überlappen, bleiben übrig.' }
]

// Figma-Icons (wie im Menü „Boolesche Gruppen“): zwei versetzte Quadrate, gefüllt ist jeweils der Teil, der übrig bleibt
const ICON_FILL = '#2b2b2b'
const ICON_LINE = `stroke="${ICON_FILL}" stroke-width="1.3" stroke-linejoin="round"`
const iconSvg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24"><rect width="24" height="24" fill="#ffffff"/>${body}</svg>`
const A = 'M3,3 H15 V15 H3 Z', B = 'M9,9 H21 V21 H9 Z'
const icons = {
  union: `<path d="M3,3 H15 V9 H21 V21 H9 V15 H3 Z" fill="${ICON_FILL}" ${ICON_LINE}/>`,
  subtract: `<path d="${B}" fill="${ICON_FILL}" ${ICON_LINE}/><path d="${A}" fill="#ffffff" ${ICON_LINE}/>`,
  intersect: `<path d="${A}" fill="none" ${ICON_LINE}/><path d="${B}" fill="none" ${ICON_LINE}/><path d="M9,9 H15 V15 H9 Z" fill="${ICON_FILL}"/>`,
  // ohne Kontur, damit das Loch in der Mitte gut sichtbar bleibt
  exclude: `<path d="${A} ${B}" fill="${ICON_FILL}" fill-rule="evenodd"/>`
}

// SVG → PNG, damit die Figuren im PDF (html2canvas) genauso erscheinen wie am Bildschirm.
const toUrl = source => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
const images = ref({
  start: toUrl(startSvg),
  ...Object.fromEntries(Object.entries(results).map(([key, body]) => [key, toUrl(svg(body))])),
  ...Object.fromEntries(Object.entries(icons).map(([key, body]) => [`icon-${key}`, toUrl(iconSvg(body))]))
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


onMounted(async () => { images.value = Object.fromEntries(await Promise.all(Object.entries(images.value).map(async ([key, url]) => [key, await toPng(url)]))) })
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
    pdf.setProperties({ title: 'Boolesche Operationen in Figma · 3BKGD1/1 MET' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Boolesche_Operationen_Figma_3BKGD1_1_MET.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsblatt · Boolesche Operationen in Figma</h1>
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
            <div><span>Zeitvorgabe:</span><span class="write-line">8 Minuten</span></div>
          </div>
          <div class="worksheet-body">
            <h2>Boolesche Operationen in Figma</h2>
            <ol class="tasks">
              <li>
                <span class="number">01</span>
                <div>
                  <h3>Boolesche Operationen zuordnen <span class="duration">(Einzelarbeit, 5 Minuten)</span></h3>
                  <p class="step">Eine boolesche Operation macht aus zwei Formen, die sich überlappen, eine neue Form. In Figma gibt es vier boolesche Operationen, die jeweils ein anderes Ergebnis erzeugen. Deine Aufgabe ist es jetzt, jeder Operation das passende Ergebnis zuzuordnen. Lies dazu in der Tabelle, was die jeweilige Operation macht, und trage die Nummer des passenden Ergebnisses (1 bis 4) in die Spalte „Nummer“ ein.</p>
                  <!-- Vorher → Nachher in einer Reihe: Ausgangslage links, daneben die vier Ergebnisse -->
                  <div class="compare">
                    <div class="compare-heading">
                      <p class="section-label">Ausgangslage</p>
                      <p class="compare-subtitle">Zwei Formen, die sich überlappen</p>
                    </div>
                    <div class="compare-heading results-label">
                      <p class="section-label">Ergebnisse</p>
                      <p class="compare-subtitle">Die neue Form nach der jeweiligen Boolean-Operation</p>
                    </div>
                    <figure class="start">
                      <img :src="images.start" alt="Zwei graue Quadrate, die sich an einer Ecke überlappen. Das linke obere liegt oben und wirft einen weichen Schatten auf das rechte untere. Im Überlappungsbereich ist die Kontur des unteren Quadrats gestrichelt." />
                    </figure>
                    <span class="arrow" aria-hidden="true">→</span>
                    <figure v-for="result in resultOrder" :key="result.number" class="result">
                      <img :src="images[result.key]" :alt="result.alt" />
                      <span class="result-number">{{ result.number }}</span>
                    </figure>
                  </div>
                  <p class="section-label material-label">Operationen</p>
                  <table class="operations">
                    <thead><tr><th>Icon und zugehörige Operation im Figma-Menü</th><th class="answer-cell">Nummer</th></tr></thead>
                    <tbody>
                      <tr v-for="operation in operations" :key="operation.name">
                        <td class="text-cell">
                          <div class="operation">
                            <img :src="images[`icon-${operation.key}`]" :alt="`Figma-Icon ${operation.name}`" />
                            <div><strong>{{ operation.name }}</strong><p>{{ operation.sentence }}</p></div>
                          </div>
                        </td>
                        <td class="answer-cell"><span class="answer-box" aria-label="Feld für die Nummer" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </li>
              <li>
                <span class="number">02</span>
                <div>
                  <h3>Ergebnisse mit dem Partner überprüfen <span class="duration">(Partnerarbeit, 3 Minuten)</span></h3>
                  <p class="step">Vergleicht eure Nummern. Wo ihr verschiedene Nummern habt, besprecht, welche Lösung stimmt, und korrigiert sie.</p>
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
.worksheet-body > h2 { font-size: 20px; line-height: 1.2; margin: 0 0 12px; }
.intro { margin: 0 0 16px; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 8mm; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 8px; }
.duration { font-weight: 400; color: #5b686b; }
.tasks p { margin: 2px 0; }
table { border-collapse: collapse; }
th, td { border: 1px solid #000; padding: 3px 10px; text-align: left; }
/* Abschnitte mit mehr Luft: a) → Ausgangslage → b) → Tabelle → Ergebnisse */
.tasks p.step { margin: 0 0 6px; }
/* Material unter dem Arbeitsauftrag: Ausgangslage, Operationen, Ergebnisse */
.tasks p.material-label { margin: 8mm 0 2.5mm; }
.section-label { font-weight: 600; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: #5b686b; }
/* Ausgangslage: Figur links, Erklärung der Linien rechts daneben */
/* Zuordnungstabelle: links Icon und Operation, rechts ein Feld für die Nummer */
.operations { width: 100%; }
.operations td, .operations th { vertical-align: middle; }
.operations th { font-weight: 600; background: #e9eceb; padding: 2mm 3mm; }
.text-cell { padding: 4mm 4mm; }
.text-cell p { margin: 2px 0 0; }
.answer-cell { width: 26mm; text-align: center; }
th.answer-cell { text-align: center; }
/* Icon links neben Name und Satz, wie im Figma-Menü */
.operation { display: flex; align-items: center; gap: 5mm; }
.operation img { flex: none; width: 10mm; height: 10mm; }
.answer-box { display: inline-block; width: 14mm; height: 12mm; border: 1px solid #000; vertical-align: middle; }
/* Ergebnisse, nummeriert in gemischter Reihenfolge */
/* Vergleichsreihe: Ausgangslage | Pfeil | Ergebnisse 1–4, alle Felder gleich groß */
.compare { display: grid; grid-template-columns: 1fr 6mm repeat(4, 1fr); column-gap: 4mm; row-gap: 2.5mm; align-items: center; margin-top: 8mm; padding-bottom: 8.5mm; }
.compare-heading { align-self: start; }
.tasks .compare p.section-label { margin: 0; }
.tasks .compare p.compare-subtitle { margin: 1mm 0 0; font-size: 12px; }
.compare .results-label { grid-column: 3 / span 4; }
.compare figure { position: relative; margin: 0; }
.compare img { display: block; width: 100%; aspect-ratio: 1; border: 1px solid #8a9597; }
.arrow { font-size: 20px; text-align: center; color: #5b686b; }
/* Nummer mittig unter dem Bild; absolut, damit alle Bilder auf einer Linie bleiben */
.result-number { position: absolute; left: 50%; top: calc(100% + 2mm); transform: translateX(-50%); display: grid; place-items: center; width: 6.5mm; height: 6.5mm; font-weight: 600; font-size: 13px; }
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
