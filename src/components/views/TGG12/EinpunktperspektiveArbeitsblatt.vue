<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import fontUrl from '../../../assets/fonts/Jost-Regular.ttf?url'
import boldFontUrl from '../../../assets/fonts/Jost-Medium.ttf?url'
const container = ref(null)
const paper = ref(null)
const scale = ref(1)
const busy = ref(false)
const error = ref('')
let observer
onMounted(() => { observer = new ResizeObserver(() => { if (container.value && paper.value) scale.value = Math.min(1, container.value.clientWidth / paper.value.offsetWidth) }); if (container.value) observer.observe(container.value) })
onBeforeUnmount(() => observer?.disconnect())
async function downloadPdf() {
  if (busy.value) return
  busy.value = true; error.value = ''
  try {
    const [{ jsPDF }, regular, medium] = await Promise.all([import('jspdf'), fetch(fontUrl), fetch(boldFontUrl)])
    if (!regular.ok || !medium.ok) throw new Error('Die Schrift konnte nicht geladen werden.')
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
    for (const [response, file, style] of [[regular, 'Jost.ttf', 'normal'], [medium, 'JostMedium.ttf', 'bold']]) {
      let binary = ''; for (const byte of new Uint8Array(await response.arrayBuffer())) binary += String.fromCharCode(byte)
      pdf.addFileToVFS(file, btoa(binary)); pdf.addFont(file, 'Jost', style)
    }
    const logo = new Image(); logo.src = '/designvorlagen/chs.svg'; await logo.decode()
    const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 210; canvas.getContext('2d').drawImage(logo, 0, 0, 600, 210)
    const logoData = canvas.toDataURL('image/png')
    const text = (value, x, y, size = 10, style = 'normal') => { pdf.setFont('Jost', style); pdf.setFontSize(size); pdf.setTextColor(20); pdf.text(value, x, y) }
    const line = (x1, y1, x2, y2, color = 175, width = .18) => { pdf.setDrawColor(color); pdf.setLineWidth(width); pdf.line(x1, y1, x2, y2) }
    const header = page => {
      pdf.addImage(logoData, 'PNG', 87, 5, 36, 12.6)
      pdf.setFont('Jost', 'bold'); pdf.setFontSize(11); pdf.text('GESTALTUNGS- UND MEDIENTECHNIK', 105, 22, { align: 'center' })
      pdf.setFont('Jost', 'normal'); pdf.setFontSize(8); pdf.text('Eingangsklasse | CHS | Heckel', 105, 27, { align: 'center' })
      line(14, 31, 196, 31); text('Sozialform  Einzelarbeit', 14, 37, 8); text('Zeitvorgabe  10 Minuten', 145, 37, 8)
      text('Grundlagen der Einpunktperspektive', 14, 47, 18, 'bold')
      line(14, 287, 196, 287); text('3TGG1/2 · Gestaltungs- und Medientechnik', 14, 293, 7.5); text(`${page} / 3`, 188, 293, 7.5)
    }
    const section = (number, title, y) => { pdf.setFillColor(238); pdf.rect(14, y - 4.5, 9, 8, 'F'); text(number, 16, y + 1, 10, 'bold'); text(title, 26, y + 1, 12, 'bold') }
    header(1)
    section('01', 'Verlauf der Kanten', 62)
    text('Verlängere die nach hinten verlaufenden Kanten mit einem Lineal. Beschreibe, was dir dabei auffällt.', 26, 71, 9.5)
    pdf.setDrawColor(20); pdf.setLineWidth(.45); pdf.rect(82, 149, 40, 40)
    pdf.line(82, 149, 97.5, 143); pdf.line(122, 149, 127.5, 143); pdf.line(122, 189, 127.5, 173)
    pdf.line(97.5, 143, 127.5, 143); pdf.line(127.5, 143, 127.5, 173)
    text('Beobachtung:', 26, 210, 9.5); [221, 231, 241, 251, 261].forEach(y => line(26, y, 194, y))
    pdf.addPage(); header(2)
    section('02', 'Position des Würfels', 62)
    text('Halte den Holzwürfel frontal vor ein Auge, bewege ihn ohne Drehung auf und ab und beschreibe die sichtbare Oberseite.', 26, 72, 9.5)
    text('Beobachtung:', 26, 96, 9.5); [107, 117, 127, 137, 147].forEach(y => line(26, y, 194, y))
    pdf.addPage(); header(3)
    section('03', 'Zwei Würfel vergleichen', 136)
    text('Verbinde die Eckpunkte der Vorderflächen mit dem jeweiligen Punkt.', 26, 146, 9.5)
    text('Vervollständige beide Würfel mit vergleichbarer perspektivischer Tiefe.', 26, 153, 9.5)
    pdf.setDrawColor(20); pdf.setLineWidth(.35); pdf.rect(34, 194, 38, 38); pdf.rect(138, 194, 38, 38)
    pdf.setFillColor(20); pdf.circle(53, 181, .8, 'F'); pdf.circle(157, 165, .8, 'F')
    text('Vergleiche die dargestellten Oberseiten und beschreibe den Unterschied.', 26, 244, 9.5)
    ;[253, 262, 271, 280].forEach(y => line(26, y, 194, y))
    pdf.setProperties({ title: 'Grundlagen der Einpunktperspektive' }); pdf.save('Grundlagen_Einpunktperspektive.pdf')
  } catch (cause) { error.value = cause.message || 'Das Arbeitsblatt konnte nicht erstellt werden.' }
  finally { busy.value = false }
}
</script>
<template>
  <main class="worksheet-page">
    <RouterLink to="/unterricht-planen/arbeitsauftraege" class="back">← Arbeitsaufträge</RouterLink>
    <h1>Grundlagen der Einpunktperspektive</h1><p>Arbeitsblatt · 3 Seiten · DIN A4 · 10 Minuten</p>
    <button type="button" class="download" :disabled="busy" @click="downloadPdf">{{ busy ? 'PDF wird erstellt …' : 'PDF herunterladen' }}</button><p v-if="error" role="alert">{{ error }}</p>
    <div ref="container" class="paper-container">
      <div v-for="page in [1, 2, 3]" :key="page" class="paper-frame" :style="{ height: `${1122.52 * scale}px` }"><article :ref="page === 1 ? el => paper = el : undefined" class="a4-paper" :style="{ transform: `scale(${scale})` }">
        <svg viewBox="0 0 210 297" role="img" :aria-label="`Arbeitsblatt Grundlagen der Einpunktperspektive, Seite ${page} von 3`" xmlns="http://www.w3.org/2000/svg">
          <image href="/designvorlagen/chs.svg" x="87" y="5" width="36" height="12.6" />
          <g fill="#141414" font-family="Jost, sans-serif"><text class="centered" x="105" y="22" font-size="3.88" font-weight="600">GESTALTUNGS- UND MEDIENTECHNIK</text><text class="centered" x="105" y="27" font-size="2.82">Eingangsklasse | CHS | Heckel</text><path d="M14 31 H196" class="answer-line" />
            <text x="14" y="37" font-size="2.82">Sozialform  Einzelarbeit</text><text x="145" y="37" font-size="2.82">Zeitvorgabe  10 Minuten</text><text x="14" y="47" font-size="6.35" font-weight="600">Grundlagen der Einpunktperspektive</text>
            <g v-if="page === 1">
              <rect x="14" y="57.5" width="9" height="8" fill="#eee"/><text x="16" y="63" font-size="3.53" font-weight="600">01</text><text x="26" y="63" font-size="4.23" font-weight="600">Verlauf der Kanten</text>
              <g font-size="3.35"><text x="26" y="71">Verlängere die nach hinten verlaufenden Kanten mit einem Lineal. Beschreibe, was dir dabei auffällt.</text></g>
              <g class="drawing"><rect x="82" y="149" width="40" height="40"/><path d="M82 149 L97.5 143 H127.5 V173 L122 189 M122 149 L127.5 143"/></g><text x="26" y="210" font-size="3.35">Beobachtung:</text><path d="M26 221 H194 M26 231 H194 M26 241 H194 M26 251 H194 M26 261 H194" class="answer-line" />
            </g>
            <g v-else-if="page === 2">
              <rect x="14" y="57.5" width="9" height="8" fill="#eee"/><text x="16" y="63" font-size="3.53" font-weight="600">02</text><text x="26" y="63" font-size="4.23" font-weight="600">Position des Würfels</text>
              <g font-size="3.35"><text x="26" y="72">Halte den Holzwürfel frontal vor ein Auge, bewege ihn ohne Drehung auf und ab und beschreibe die sichtbare Oberseite.</text></g><text x="26" y="96" font-size="3.35">Beobachtung:</text><path d="M26 107 H194 M26 117 H194 M26 127 H194 M26 137 H194 M26 147 H194" class="answer-line" />
            </g>
            <g v-else>
              <rect x="14" y="131.5" width="9" height="8" fill="#eee"/><text x="16" y="137" font-size="3.53" font-weight="600">03</text><text x="26" y="137" font-size="4.23" font-weight="600">Zwei Würfel vergleichen</text>
              <g font-size="3.35"><text x="26" y="146">Verbinde die Eckpunkte der Vorderflächen mit dem jeweiligen Punkt.</text><text x="26" y="153">Vervollständige beide Würfel mit vergleichbarer perspektivischer Tiefe.</text></g>
              <g class="drawing"><rect x="34" y="194" width="38" height="38"/><rect x="138" y="194" width="38" height="38"/></g><circle cx="53" cy="181" r=".8"/><circle cx="157" cy="165" r=".8"/>
              <text x="26" y="244" font-size="3.35">Vergleiche die dargestellten Oberseiten und beschreibe den Unterschied.</text><path d="M26 253 H194 M26 262 H194 M26 271 H194 M26 280 H194" class="answer-line" />
            </g>
            <path d="M14 287 H196" class="answer-line"/><text x="14" y="293" font-size="2.65">3TGG1/2 · Gestaltungs- und Medientechnik</text><text x="188" y="293" font-size="2.65">{{ page }} / 3</text>
          </g>
        </svg>
      </article></div>
    </div>
  </main>
</template>
<style scoped>
.worksheet-page { max-width: 1000px; margin: auto; padding: 28px; color: #222; font-family: Jost, sans-serif; }.back { color: #345b4b; }.worksheet-page h1 { font-size: 30px; font-weight: 500; }.download { display: inline-block; margin: 12px 0 20px; padding: 10px 16px; border: 0; border-radius: 6px; background: #20553a; color: white; font: inherit; cursor: pointer; }.paper-container { width: 100%; max-width: 210mm; }.paper-frame { position: relative; overflow: hidden; margin-bottom: 24px; }.a4-paper { width: 210mm; height: 297mm; background: white; box-shadow: 0 2px 18px #0002; transform-origin: top left; }.a4-paper svg { display: block; width: 100%; height: 100%; }.a4-paper svg text { text-anchor: start; }.a4-paper svg text.centered { text-anchor: middle; }.drawing { fill: none; stroke: #141414; stroke-width: .4; }.answer-line { fill: none; stroke: #aaa; stroke-width: .18; }
</style>
