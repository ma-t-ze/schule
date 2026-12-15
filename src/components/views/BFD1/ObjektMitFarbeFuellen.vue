<script setup>
// Arbeitsauftrag 1BFD1 BPK zur Stunde „Objekt in Photoshop mit Farbe füllen“.
// Gestaltung nach der Designvorlage „Wissenssicherung: Text und Kontur“; einfache Sprache, kurze Schritte.
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'

const imageUrl = '/1bfd1/kopfhoerer.jpg'
const busy = ref(false)
const error = ref('')
const container = ref(null)
const scale = ref(1)

const tasks = [
  { title: 'Bild öffnen', steps: [
    'Lade die Datei <b>vorlage.jpg</b> aus <b>Teams</b> herunter. Sie liegt im Ordner <b>03 Freistellen einfärben</b>.',
    'Öffne Photoshop.',
    'Klicke auf <b>Datei → Öffnen</b>.',
    'Wähle die Datei <b>vorlage.jpg</b> und klicke auf <b>Öffnen</b>.'
  ] },
  { title: 'Kopfhörer auswählen', steps: [
    'Suche links in der <b>Werkzeugleiste</b> das <b>Schnellauswahlwerkzeug</b>.',
    'Halte die Maustaste gedrückt. <b>Male</b> über den Kopfhörer.',
    'Jetzt läuft eine Linie um den Kopfhörer. Das ist die <b>Auswahl</b>.',
    'Ist Weiß mit drin, z. B. im Bügel? Klicke oben in der <b>Optionsleiste</b> auf den Pinsel mit <b>Minus</b>. Male über das Weiß. Danach wieder auf den Pinsel mit <b>Plus</b> klicken.'
  ] },
  { title: 'Kopfhörer auf neue Ebene einfügen', steps: [
    'Klicke oben im Menü auf <b>Bearbeiten → Kopieren</b>.',
    'Klicke unten im <b>Ebenen-Bedienfeld</b> auf <b>Neue Ebene erstellen</b> (das Plus-Symbol).',
    'Klicke auf <b>Bearbeiten → Einfügen</b>. Der Kopfhörer ist jetzt auf der neuen Ebene.'
  ] },
  { title: 'Weißes Bild ausblenden', steps: [
    'Schau ins <b>Ebenen-Bedienfeld</b>. Ganz unten liegt die Ebene <b>Hintergrund</b>. Das ist dein geöffnetes Bild mit dem weißen Rand.',
    'Klicke bei dieser Ebene auf das <b>Auge</b>. Das Weiß ist jetzt aus.',
    'Du siehst ein <b>Schachbrett</b> um den Kopfhörer. Das heißt: durchsichtig. Der Kopfhörer ist freigestellt.'
  ] },
  { title: 'Kopfhörer mit Farbe füllen', steps: [
    'Klicke im Ebenen-Bedienfeld auf die Ebene mit dem <b>Kopfhörer</b>. Sie ist jetzt blau markiert.',
    'Klicke auf <b>Bearbeiten → Fläche füllen</b>.',
    'Wähle bei <b>Modus</b>: <b>Aufhellen</b>.',
    'Wähle bei <b>Inhalt</b>: <b>Farbe …</b> Jetzt öffnet sich der <b>Farbwähler</b>. Klicke deine <b>eigene Farbe</b> an. Klicke auf <b>OK</b>.',
    'Setze den Haken bei <b>Transparenz erhalten</b>. Sonst wird alles farbig. Klicke auf <b>OK</b>.'
  ] },
  { title: 'Speichern', steps: [
    'Klicke auf <b>Datei → Exportieren → Exportieren als → PNG</b>. Name: <b>name-kopfhoerer</b>. PNG behält den durchsichtigen Hintergrund.',
    'Speichere auch die Arbeitsdatei: <b>Datei → Speichern unter</b> → <b>name-kopfhoerer.psd</b>.',
    'Lege beide Dateien in einen <b>Ordner mit deinem Namen</b>.',
    'Gib den Ordner in <b>Teams</b> im Ordner <b>03 Freistellen einfärben</b> ab.'
  ] },
  { title: 'Für Schnelle: drei weitere Farben', steps: [
    'Klicke auf <b>Bearbeiten → Rückgängig</b>. Der Kopfhörer ist wieder grau.',
    'Mache Schritt <b>05</b> mit einer <b>neuen Farbe</b>.',
    'Exportiere als <b>PNG</b> wie in Schritt 06 a). Name: <b>name-kopfhoerer-2</b>.',
    'Mache das noch zweimal: <b>name-kopfhoerer-3</b> und <b>name-kopfhoerer-4</b>.',
    'Speichere alle PNG-Dateien in deinem <b>Abgabeordner</b>.'
  ] }
]
// Blatt 1: Bild öffnen bis Kopfhörer auf neue Ebene; Blatt 2: Rest
const numbered = tasks.map((task, index) => ({ ...task, number: index + 1 }))
const pages = [{ tasks: numbered.slice(0, 3) }, { tasks: numbered.slice(3) }]
const letter = index => `${String.fromCharCode(97 + index)})`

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
    pdf.setProperties({ title: 'Kopfhörer freistellen und mit Farbe füllen · 1BFD1 BPK' })
    const papers = container.value.querySelectorAll('.a4-paper')
    for (let i = 0; i < papers.length; i++) {
      const canvas = await html2canvas(papers[i], { scale: 2, backgroundColor: '#ffffff', onclone(doc) {
        doc.querySelectorAll('.a4-paper').forEach(p => { p.style.transform = 'none'; p.style.boxShadow = 'none' })
      } })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
    }
    pdf.save('Kopfhoerer_mit_Farbe_fuellen_1BFD1.pdf')
  } catch { error.value = 'Die PDF konnte nicht erstellt werden. Bitte erneut versuchen.' }
  finally { busy.value = false }
}
</script>

<template>
  <main class="design-template-page">
    <div class="screen-only">
      <RouterLink to="/">← Zur Startseite</RouterLink>
      <h1>Arbeitsauftrag · Kopfhörer freistellen und mit Farbe füllen</h1>
      <div class="actions">
        <Button label="Als PDF herunterladen" :loading="busy" @click="downloadPdf" />
        <a :href="imageUrl" download="vorlage.jpg">Bild vorlage.jpg für Teams herunterladen</a>
      </div>
      <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
    </div>
    <div ref="container" class="papers">
      <div v-for="(page, pageIndex) in pages" :key="pageIndex" class="paper-frame" :style="{ height: `${1122.52 * scale}px` }">
        <article class="a4-paper" :style="{ transform: `scale(${scale})` }">
          <header class="worksheet-header">
            <img src="/designvorlagen/chs.svg" width="128" height="44" alt="CHS-Logo" />
            <h2>BF DRUCKTECHNIK MEDIENTECHNIK</h2>
            <p>Berufspraktische Kompetenz | chs | Heckel</p>
          </header>
          <div v-if="pageIndex === 0" class="worksheet-details" aria-label="Angaben zum Arbeitsauftrag">
            <div><span>Sozialform:</span><span class="write-line">Einzelarbeit am Mac</span></div>
            <div><span>Zeitvorgabe:</span><span class="write-line">ca. 20 Minuten</span></div>
          </div>
          <div class="worksheet-body">
            <h2>Kopfhörer freistellen und mit Farbe füllen{{ pageIndex ? ' · Teil 2' : '' }}</h2>
            <div v-if="pageIndex === 0" class="lead">
              <img :src="imageUrl" alt="Vorlage: Over-Ear-Kopfhörer in Dunkelgrau auf weißem Hintergrund" />
              <p><strong>Dein Ziel:</strong> Du wählst den Kopfhörer aus und stellst ihn frei. Dann füllst du ihn mit <strong>einer eigenen Farbe</strong>. Arbeite Schritt für Schritt.</p>
            </div>

            <ol class="tasks">
              <li v-for="task in page.tasks" :key="task.title">
                <span class="number">{{ String(task.number).padStart(2, '0') }}</span>
                <div>
                  <h3>{{ task.title }}</h3>
                  <p v-for="(step, stepIndex) in task.steps" :key="step" class="step"><span>{{ letter(stepIndex) }}</span><span v-html="step" /></p>
                </div>
              </li>
            </ol>
            <p v-if="pageIndex < pages.length - 1" class="next">Weiter auf der nächsten Seite →</p>
          </div>
          <footer class="worksheet-footer"><span>1BFD1 BPK · Photoshop</span><span>{{ pageIndex + 1 }} / {{ pages.length }}</span></footer>
        </article>
      </div>
    </div>
  </main>
</template>

<style scoped>
.design-template-page { max-width: 1080px; margin: auto; padding: 32px; color: #202d32; font-family: 'Jost', sans-serif; }
.design-template-page a { color: #176746; }
h1 { font-size: 28px; font-weight: 500; margin: 24px 0; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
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
.worksheet-body > h2 { font-size: 20px; line-height: 1.2; margin: 0 0 8px; }
.lead { display: flex; align-items: center; gap: 6mm; margin: 0 0 10px; }
.lead img { display: block; width: 36mm; height: auto; border: 1px solid #d3dad6; }
.lead p { margin: 0; font-size: 13.5px; }
.tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.tasks li { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
.number { display: grid; place-items: center; height: 24px; border-radius: 4px; background: #e9eceb; font-weight: 600; font-size: 12px; }
.tasks h3 { font-size: 13.5px; margin: 2px 0 2px; }
.tasks p { margin: 2px 0; }
.step { display: grid; grid-template-columns: 18px 1fr; }
.next { margin: 10px 0 0 40px; font-weight: 600; text-align: right; }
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
