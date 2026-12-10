<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'
const imageUrl = '/material/1bfd1/klassenarbeit-01/KA01_Portrait.png'
const solutions = ref(false)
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

const mc = (key, question, options, correct) => ({ key, question, options, correct })
const task01 = [
  mc('a', 'Was bedeutet „Wirkung“?', ['Wie groß die Datei ist.', 'Was ich beim Anschauen fühle.', 'Wie viele Farben es gibt.'], 1),
  mc('b', 'Ein Kreis allein auf einer leeren Fläche wirkt …', ['ruhig.', 'hektisch.', 'eng.'], 0),
  mc('c', 'Viele Formen, die dicht beieinanderliegen und sich überlappen, wirken …', ['ruhig.', 'unruhig.', 'leer.'], 1),
  mc('d', 'Was verändert die Wirkung?', ['der Dateiname', 'der Speicherort', 'Größe, Position und Abstand'], 2)
]
const keyboardUrl = '/material/1bfd1/klassenarbeit-01/mac-tastatur.png'
const task03 = [
  { label: 'Shift', x: 250, target: [185, 522] },
  { label: 'Leertaste', x: 800, target: [790, 616] },
  { label: 'Command', x: 1350, target: [1100, 616] },
  { label: 'Control', x: 1900, target: [1344, 616] }
]
const task02 = [['Kopieren', 'C'], ['Einfügen', 'V'], ['Ausschneiden', 'X'], ['Rückgängig', 'Z'], ['Alles auswählen', 'A']]
const steps = [
  ['Ordner auf dem Schreibtisch anlegen:', 'Vorname_Nachname'],
  ['Bild aus Teams in den Ordner laden:', 'KA01_Portrait.png'],
  ['Bild in Photoshop öffnen.', ''],
  ['Haarsträhne über der Wange entfernen.', ''],
  ['Speichern als:', 'KA01_Vorname_Nachname.psd'],
  ['Datei in Teams abgeben.', '']
]
const criteria = [
  ['a', 'Ordner richtig benannt', 1, 'Ordner liegt auf dem Schreibtisch. Name genau nach Vorgabe: Unterstrich, keine Leerzeichen, keine Umlaute.'],
  ['b', 'Bild im Ordner gespeichert', 1, 'KA01_Portrait.png liegt im eigenen Ordner, nicht in „Downloads“.'],
  ['c', 'Haarsträhne ganz entfernt', 3, 'Strähne von der Schläfe bis zum Kinn vollständig entfernt: 3 P. · größtenteils entfernt, kleine Reste sichtbar: 2 P. · nur teilweise entfernt: 1 P.'],
  ['d', 'Haut sieht natürlich aus', 2, 'Hautfarbe und Hautstruktur passen zur Umgebung; keine Flecken oder verwischten Stellen.'],
  ['e', 'Keine Stempel-Muster oder Kanten', 2, 'Keine doppelt kopierten Hautbereiche, keine harten Ränder; Wangen- und Kinnkontur bleiben erhalten.'],
  ['f', 'Als .psd gespeichert', 1, 'Dateiendung .psd; Datei lässt sich in Photoshop öffnen.'],
  ['g', 'Datei richtig benannt', 2, '1 P. Reihenfolge KA01_Vorname_Nachname · 1 P. keine Leerzeichen, keine Umlaute.'],
  ['h', 'In Teams abgegeben', 1, 'Richtige Datei im Abgabeordner „Klassenarbeit 01“, innerhalb der Zeit.']
]

async function downloadPdf() {
  if (busy.value) return
  busy.value = true; error.value = ''
  try {
    await document.fonts.ready
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
    pdf.setProperties({ title: `${solutions.value ? 'Lösungsschlüssel' : 'Klassenarbeit 01'} · 1BFD1 BPK` })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297)
    }
    pdf.save(`1BFD1_BPK_Klassenarbeit_01${solutions.value ? '_Loesungen' : ''}.pdf`)
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>1BFD1 BPK · Klassenarbeit 01</h1>
      <p>Layout und Wirkung · Mac-Tastatur · Bildretusche in Photoshop · 70 Minuten · 30 Punkte</p>
      <div class="actions">
        <Button :label="solutions ? 'Aufgaben anzeigen' : 'Lösungsschlüssel anzeigen'" outlined :disabled="busy" @click="solutions = !solutions" />
        <Button :label="solutions ? 'Lösungsschlüssel als PDF' : 'Aufgaben als PDF'" :loading="busy" @click="downloadPdf" />
      </div>
      <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
      <p class="source-link">Ausgangsbild für Teams: <a :href="imageUrl" download="KA01_Portrait.png">KA01_Portrait.png herunterladen</a></p>
      <p class="preview-label">{{ solutions ? 'Lösungsschlüssel · 3 Seiten' : 'Aufgaben · 3 Seiten' }} · DIN A4</p>
    </div>
    <div ref="container" class="papers">
      <div class="paper-frame" :style="{ height: `${1122.52 * scale}px` }">
        <article class="a4-paper" :style="{ transform: `scale(${scale})` }">
          <header class="worksheet-header">
            <img src="/designvorlagen/chs.svg" width="128" height="44" alt="CHS-Logo" />
            <h2>BF DRUCKTECHNIK MEDIENTECHNIK</h2>
            <p>Berufspraktische Kompetenz | CHS</p>
          </header>
          <div class="assessment-fields" aria-label="Angaben zur Klassenarbeit">
            <div class="assessment-name"><span>Name:</span><span class="write-line"></span></div>
            <div class="assessment-points"><span>Punkte:</span><span class="write-line"></span><span>/ 30</span></div>
            <div class="assessment-grade"><span>Note:</span><span class="write-line"></span></div>
          </div>
          <div class="worksheet-body">
            <h2>Klassenarbeit 01</h2>
            <div class="exam-duration"><p><strong>Zeit: 70 Minuten</strong></p><p>Teil A: auf Papier · ca. 25 Minuten</p><p>Teil B: am Mac in Photoshop · ca. 45 Minuten</p></div>
            <h2 class="topic-heading">Teil A · Layout und Wirkung</h2>
            <h3>01 Kreuze die richtige Antwort an. <span>4 Punkte</span></h3>
            <p class="rule">Mach nur 1 Kreuz pro Frage. Jede richtige Antwort: 1 Punkt.</p>
            <div v-for="item in task01" :key="item.key" class="mc"><strong>{{ item.key }}) {{ item.question }}</strong><p><template v-for="(option, i) in item.options" :key="i"><span :class="{ 'solution-answer': solutions && i === item.correct }">{{ solutions && i === item.correct ? '☒' : '□' }} {{ option }}</span><br v-if="i < item.options.length - 1" /></template></p></div>
            <h2 class="topic-heading">Teil A · Mac-Tastatur</h2>
            <h3>02 Schreib den richtigen Buchstaben in die Lücke. <span>5 Punkte</span></h3>
            <p class="rule">Jeder Buchstabe passt 1-mal. Jede richtige Lücke: 1 Punkt.</p>
            <p class="word-bank">A · C · V · X · Z</p>
            <table class="shortcut-table"><thead><tr><th>Funktion</th><th>Tasten am Mac</th></tr></thead><tbody>
              <tr v-for="[label, key] in task02" :key="label"><td>{{ label }}</td><td>⌘ + <span class="blank short-blank" :class="{ filled: solutions }">{{ solutions ? key : '' }}</span></td></tr>
            </tbody></table>
          </div>
          <footer class="worksheet-footer"><span>1BFD1 BPK · Klassenarbeit 01</span><span>1 / 3</span></footer>
        </article>
      </div>

      <div class="paper-frame" :style="{ height: `${1122.52 * scale}px` }">
        <article class="a4-paper" :style="{ transform: `scale(${scale})` }">
          <header class="worksheet-header">
            <img src="/designvorlagen/chs.svg" width="128" height="44" alt="CHS-Logo" />
            <h2>BF DRUCKTECHNIK MEDIENTECHNIK</h2>
            <p>Berufspraktische Kompetenz | CHS</p>
          </header>
          <div class="worksheet-body">
            <p>Name: __________________________________________</p>
            <h3>03 Zeichne einen Pfeil vom Wort zur richtigen Taste. <span>4 Punkte</span></h3>
            <p class="rule">Jeder richtige Pfeil: 1 Punkt.</p>
            <div class="keyboard" role="img" aria-label="Mac-Tastatur mit vier Wörtern darunter: Shift, Leertaste, Command, Control">
              <img :src="keyboardUrl" alt="" />
              <span v-for="item in task03" :key="item.label" class="key-word" :style="{ left: `${(item.x - 190) / 21.48}%` }">{{ item.label }}</span>
              <svg v-if="solutions" class="key-arrows" viewBox="0 90 2148 820" aria-hidden="true">
                <defs><marker id="key-arrow-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#176746" /></marker></defs>
                <line v-for="item in task03" :key="item.label" :x1="item.x" y1="800" :x2="item.target[0]" :y2="item.target[1]" stroke="#176746" stroke-width="9" marker-end="url(#key-arrow-head)" />
              </svg>
            </div>
            <h2 class="topic-heading">Teil A · Bildretusche</h2>
            <h3>04 Schreib das richtige Wort in die Lücke. <span>4 Punkte</span></h3>
            <p class="rule">Jedes Wort passt 1-mal. Jede richtige Lücke: 1 Punkt.</p>
            <p class="word-bank">Flecken · Kopierstempel · Stelle · verbessere</p>
            <div class="cloze">
              <p>Retuschieren heißt: Ich <span class="blank" :class="{ filled: solutions }">{{ solutions ? 'verbessere' : '' }}</span> ein Bild.</p>
              <p>Ich entferne zum Beispiel <span class="blank" :class="{ filled: solutions }">{{ solutions ? 'Flecken' : '' }}</span>.</p>
              <p>Ein Werkzeug dafür ist der <span class="blank long-blank" :class="{ filled: solutions }">{{ solutions ? 'Kopierstempel' : '' }}</span>.</p>
              <p>Er kopiert Bildteile von einer <span class="blank" :class="{ filled: solutions }">{{ solutions ? 'Stelle' : '' }}</span> an eine andere Stelle.</p>
            </div>
          </div>
          <footer class="worksheet-footer"><span>1BFD1 BPK · Klassenarbeit 01</span><span>2 / 3</span></footer>
        </article>
      </div>

      <div class="paper-frame" :style="{ height: `${1122.52 * scale}px` }">
        <article class="a4-paper" :style="{ transform: `scale(${scale})` }">
          <header class="worksheet-header">
            <img src="/designvorlagen/chs.svg" width="128" height="44" alt="CHS-Logo" />
            <h2>BF DRUCKTECHNIK MEDIENTECHNIK</h2>
            <p>Berufspraktische Kompetenz | CHS</p>
          </header>
          <div class="worksheet-body">
            <h2 class="topic-heading">Teil B · Praktische Aufgabe in Photoshop</h2>
            <h3>05 Entferne die Haarsträhne. <span>13 Punkte</span></h3>
            <div class="practice">
              <ol class="steps">
                <li v-for="([text, name], i) in steps" :key="i"><span>{{ text }}</span><code v-if="name">{{ name }}</code></li>
              </ol>
              <figure class="portrait">
                <img :src="imageUrl" alt="Ausgangsbild: Porträt einer Frau mit einer Haarsträhne über der Wange" />
              </figure>
            </div>
            <p class="naming"><strong>Wichtig beim Namen:</strong> keine Leerzeichen · keine ä, ö, ü, ß<br />Beispiel: <code>KA01_Joerg_Mueller.psd</code></p>
            <h3>Bewertung</h3>
            <table class="criteria-table"><thead><tr><th>Kriterium</th><th v-if="solutions">Erwartungshorizont</th><th class="points-col">Punkte</th></tr></thead><tbody>
              <tr v-for="[key, label, points, expectation] in criteria" :key="key"><td>{{ key }}) {{ label }}</td><td v-if="solutions" class="solution-answer">{{ expectation }}</td><td class="points-col">___ / {{ points }}</td></tr>
              <tr class="sum-row"><td :colspan="solutions ? 2 : 1">Summe Teil B</td><td class="points-col">___ / 13</td></tr>
            </tbody></table>
          </div>
          <footer class="worksheet-footer"><span>1BFD1 BPK · Klassenarbeit 01</span><span>3 / 3</span></footer>
        </article>
      </div>
    </div>
  </main>
</template>

<style scoped>
.design-template-page { max-width: 1080px; margin: auto; padding: 32px; color: #202d32; font-family: 'Jost', sans-serif; }
.design-template-page a { color: #176746; }
h1 { font-size: 28px; font-weight: 500; margin: 24px 0; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin: 20px 0; }
.source-link { font-size: 14px; }
.preview-label { font-size: 14px; color: #647168; margin: 24px 0 12px; }
.papers { width: 100%; max-width: 210mm; margin-top: 24px; }
.paper-frame { position: relative; margin-bottom: 24px; }
.a4-paper { display: flex; flex-direction: column; width: 210mm; height: 297mm; padding: 10mm 12mm 8mm; box-sizing: border-box; transform-origin: top left; background: #fff; color: #202d32; box-shadow: 0 2px 18px #0002; font-family: 'Jost', sans-serif; }
.worksheet-header { text-align: center; border-bottom: 1px solid #abb3b5; padding-bottom: 13px; }
.worksheet-header img { display: block; width: 128px; height: 44px; margin: 0 auto 9px; }
.worksheet-header h2 { font-size: 15px; font-weight: 600; letter-spacing: .05em; line-height: 1.4; margin: 0 0 3px; }
.worksheet-header p { font-size: 12px; margin: 0; }
.assessment-fields { display: flex; gap: 10mm; align-items: baseline; margin-top: 6mm; font-size: 12px; }
.assessment-fields > div { display: flex; align-items: baseline; gap: 2mm; white-space: nowrap; }
.assessment-name { flex: 1; }
.assessment-points { width: 41mm; }
.assessment-grade { width: 21mm; }
.write-line { flex: 1; height: 5mm; border-bottom: 1px solid #abb3b5; }
.worksheet-body { flex: 1; padding-top: 12px; font-size: 12px; line-height: 1.4; }
.worksheet-body h2 { font-size: 22px; font-weight: 500; letter-spacing: -.02em; line-height: 1.2; color: #111; margin: 0 0 8px; }
.worksheet-body .topic-heading { font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; margin: 12px 0 6px; padding-bottom: 4px; border-bottom: 1px solid #111; }
.worksheet-body h3 { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; font-size: 13px; font-weight: 500; color: #111; margin: 10px 0 5px; }
.worksheet-body h3 span { white-space: nowrap; font-size: 11px; font-weight: 400; color: #555; }
.worksheet-body p { margin: 4px 0; }
.worksheet-body .exam-duration { background: #eee; padding: 7px 12px; margin: 6px 0 10px; }
.worksheet-body .exam-duration p { margin: 1px 0; }
.rule { color: #444; }
.cloze p { margin: 0; }
.keyboard { position: relative; width: 100%; aspect-ratio: 2148 / 820; overflow: hidden; margin: 4px 0 6px; }
.keyboard img { position: absolute; left: 0; top: -10.98%; width: 100%; height: 89.27%; }
.key-word { position: absolute; top: 86.6%; width: 17.69%; height: 10.98%; display: flex; align-items: center; justify-content: center; box-sizing: border-box; border: 1.5px solid #202d32; border-radius: 6px; background: #fff; font-size: 13px; font-weight: 500; }
.key-arrows { position: absolute; inset: 0; width: 100%; height: 100%; }
.worksheet-footer { display: flex; justify-content: space-between; gap: 12px; padding-top: 12px; border-top: 1px solid #d3dad6; font-size: 10px; }
.mc { margin: 7px 0 8px; }
.mc p { margin: 2px 0 0 14px; }
.word-bank { border: 1px solid #abb3b5; padding: 6px 8px; }
table { width: 100%; border-collapse: collapse; margin: 6px 0; }
th, td { border: 1px solid #d3dad6; padding: 4px 8px; text-align: left; vertical-align: top; }
.shortcut-table td { height: 24px; vertical-align: middle; }
.cloze { line-height: 2.6; }
.blank { display: inline-block; width: 108px; height: 20px; line-height: 20px; border-bottom: 1px solid #abb3b5; text-align: center; }
.short-blank { width: 40px; }
.long-blank { width: 140px; }
.solution-answer, .blank.filled { color: #176746; font-weight: 500; }
.instructions { padding: 9px 12px; background: #f1f2ef; margin-top: 14px; }
.practice { display: grid; grid-template-columns: 1fr 58mm; gap: 8mm; align-items: start; }
.steps { margin: 4px 0; padding-left: 20px; font-size: 13px; }
.steps li { margin: 0 0 9px; padding-left: 4px; }
.steps code { display: inline-block; margin-top: 2px; }
.steps li span { display: block; }
code { font-family: 'Jost', sans-serif; font-weight: 600; background: #f1f2ef; padding: 0 3px; }
.naming { border: 1px solid #abb3b5; padding: 6px 8px; margin: 8px 0 !important; }
.portrait { position: relative; margin: 0; width: 58mm; }
.portrait img { display: block; width: 100%; height: auto; border: 1px solid #d3dad6; }
.criteria-table { font-size: 11px; }
.criteria-table td, .criteria-table th { padding: 3px 6px; }
.points-col { width: 18mm; text-align: right; white-space: nowrap; }
.sum-row td { font-weight: 600; }
@media (max-width: 700px) { .design-template-page { padding: 16px; } }
@page { size: A4; margin: 0; }
@media print {
  .screen-only { display: none; }
  .design-template-page { padding: 0; }
  .papers { margin: 0; }
  .paper-frame { height: auto !important; margin: 0; break-after: page; }
  .paper-frame:last-child { break-after: auto; }
  .a4-paper { transform: none !important; box-shadow: none; }
}
</style>
