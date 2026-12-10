<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import DocxVorschau from './DocxVorschau.vue'

const endpoint = '/__local-draft'
const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag']
const draft = ref(null)
const status = ref('Wird geladen …')
const view = ref('form')
let saveTimer, pollTimer, saving = false, dirty = false, lastJson = ''

async function load() {
  if (dirty || saving || document.activeElement?.closest?.('.draft-form')) return
  try {
    const response = await fetch(endpoint, { cache: 'no-store' })
    if (!response.ok) throw new Error()
    const json = await response.text()
    if (json !== lastJson) { lastJson = json; draft.value = JSON.parse(json); if (status.value === 'Wird geladen …') status.value = 'Gespeichert' }
  } catch { status.value = 'Entwurf nicht erreichbar. Läuft der lokale Server (npm run dev)?' }
}
function changed() {
  dirty = true; status.value = 'Ungespeichert …'
  clearTimeout(saveTimer); saveTimer = setTimeout(save, 700)
}
async function save() {
  if (saving) { saveTimer = setTimeout(save, 300); return }
  saving = true; dirty = false
  try {
    const body = JSON.stringify(draft.value, null, 1) + '\n'
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error)
    lastJson = body; status.value = 'Gespeichert · Word-Datei aktualisiert'
  } catch (error) { dirty = true; status.value = error.message || 'Speichern fehlgeschlagen.' }
  finally { saving = false }
}
function addTopic() { draft.value.topics.push({ datum: '', tag: '', dauer: '90', thema: '', pruefung: false }); changed() }
function removeTopic(i) { draft.value.topics.splice(i, 1); changed() }
function onBlur() { if (dirty) { clearTimeout(saveTimer); save() } }
onMounted(() => { load(); pollTimer = setInterval(load, 2000) })
onBeforeUnmount(() => { clearInterval(pollTimer); clearTimeout(saveTimer) })
</script>

<template>
  <main class="draft-page">
    <header class="draft-header">
      <div><h1>Themenverteilungs- und Stundenplan · PZR 1</h1><p class="status" role="status">{{ status }}</p></div>
      <div class="header-actions">
        <Button :label="view === 'form' ? 'Word-Vorschau' : 'Zum Formular'" outlined @click="view = view === 'form' ? 'preview' : 'form'" />
        <Button as="a" :href="`${endpoint}/docx`" label="Word-Datei herunterladen" outlined />
        <Button as="a" :href="`${endpoint}/pdf`" label="Als PDF herunterladen" title="Wird mit Microsoft Word erzeugt und sieht aus wie die Word-Datei" />
      </div>
    </header>

    <DocxVorschau v-if="view === 'preview'" :src="`${endpoint}/docx`" title="Themenverteilungs- und Stundenplan" />

    <form v-else-if="draft" class="draft-form" @input="changed" @change="changed" @focusout="onBlur" @submit.prevent>
      <section class="sheet">
        <h2>Themenverteilungsplan</h2>
        <div class="grid">
          <label>Kurs D<input v-model="draft.kurs" /></label>
          <label>Prüfungszeitraum<input v-model="draft.pzr" /></label>
          <label>Name<input v-model="draft.name" /></label>
          <label>Vorname<input v-model="draft.vorname" /></label>
          <label class="wide">Ausbildungsschule<input v-model="draft.schule" /></label>
          <label>Ausbildungsfach<input v-model="draft.fach" /></label>
          <label>Klasse<input v-model="draft.klasse" /></label>
          <label>Berufsfeld<input v-model="draft.berufsfeld" /></label>
          <label>Einzelberuf<input v-model="draft.einzelberuf" /></label>
          <label class="wide">Bemerkungen<textarea v-model="draft.bemerkungen" rows="2" maxlength="300" @input="draft.bemerkungen2 = ''" /></label>
        </div>
        <fieldset class="form-type"><legend>Unterrichtsform</legend>
          <label><input v-model="draft.unterrichtsform" type="radio" value="voll" /> Vollzeitunterricht</label>
          <label><input v-model="draft.unterrichtsform" type="radio" value="teil" /> Teilzeitunterricht</label>
          <label><input v-model="draft.unterrichtsform" type="radio" value="block" /> Blockunterricht</label>
        </fieldset>
        <label class="wide">Lehrbuch / Lektüreausgabe<input v-model="draft.lehrbuch" /></label>

        <h3>Unterrichtsstunden im Prüfungszeitraum</h3>
        <p class="hint">Alle Stunden im Prüfungszeitraum angeben. Die 6 besuchbaren Prüfungsstunden mit * markieren.</p>
        <table class="topics">
          <thead><tr><th>*</th><th>Datum</th><th>Tag</th><th>Dauer (min)</th><th>Thema</th><th></th></tr></thead>
          <tbody>
            <tr v-for="(topic, i) in draft.topics" :key="i">
              <td><input v-model="topic.pruefung" type="checkbox" :aria-label="`Stunde ${i + 1} als Prüfungsstunde markieren`" /></td>
              <td><input v-model="topic.datum" placeholder="13.01.2027" /></td>
              <td><input v-model="topic.tag" placeholder="Mi" /></td>
              <td><input v-model="topic.dauer" /></td>
              <td><textarea v-model="topic.thema" rows="2" /></td>
              <td><button type="button" class="remove" :aria-label="`Zeile ${i + 1} löschen`" @click="removeTopic(i)">×</button></td>
            </tr>
          </tbody>
        </table>
        <Button type="button" label="＋ Stunde hinzufügen" text @click="addTopic" />
        <p class="hint">{{ draft.topics.filter(t => t.pruefung).length }} von 6 Prüfungsstunden markiert</p>
      </section>

      <section class="sheet">
        <h2>Stundenplan</h2>
        <div class="timetable-wrap">
          <table class="timetable">
            <thead>
              <tr><th rowspan="2">Std.</th><th rowspan="2">Beginn</th><th v-for="day in days" :key="day" colspan="3">{{ day }}</th></tr>
              <tr><template v-for="day in days" :key="day"><th>Klasse</th><th>Fach</th><th>Raum</th></template></tr>
            </thead>
            <tbody>
              <tr v-for="(row, r) in draft.timetable" :key="r">
                <th>{{ r + 1 }}</th>
                <td><input v-model="row.beginn" :aria-label="`Beginn Stunde ${r + 1}`" /></td>
                <template v-for="(cell, d) in row.days" :key="d">
                  <td class="day-start"><input v-model="cell.klasse" :aria-label="`${days[d]} Stunde ${r + 1} Klasse`" /></td>
                  <td><input v-model="cell.fach" :aria-label="`${days[d]} Stunde ${r + 1} Fach`" /></td>
                  <td><input v-model="cell.raum" :aria-label="`${days[d]} Stunde ${r + 1} Raum`" /></td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </form>
  </main>
</template>

<style scoped>
.draft-page { max-width: 1200px; margin: auto; padding: 24px 32px 48px; font-family: 'Jost', sans-serif; color: var(--school-text); }
.draft-header { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 0; background: var(--school-background); }
.header-actions { display: flex; gap: 8px; }
h1 { font-size: 22px; font-weight: 500; margin: 0; }
.status { margin: 2px 0 0; font-size: 13px; color: #647168; }
.sheet { background: var(--school-surface); border: 1px solid var(--school-border); border-radius: var(--school-panel-radius); padding: 20px 24px; margin-bottom: 20px; }
h2 { font-size: 18px; font-weight: 600; margin: 0 0 14px; }
h3 { font-size: 15px; font-weight: 600; margin: 20px 0 4px; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px 16px; }
label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; font-weight: 500; }
.wide { grid-column: span 2; }
input, textarea { font: inherit; font-size: 14px; font-weight: 400; padding: 6px 8px; border: 1px solid #c9d2cd; border-radius: 4px; background: #fff; color: inherit; box-sizing: border-box; width: 100%; }
input:focus, textarea:focus { outline: 2px solid var(--school-primary); outline-offset: -1px; border-color: transparent; }
.form-type { display: flex; gap: 20px; border: 0; padding: 0; margin: 16px 0; }
.form-type legend { font-size: 13px; font-weight: 500; margin-bottom: 6px; }
.form-type label { flex-direction: row; align-items: center; font-weight: 400; font-size: 14px; }
.form-type input, .topics input[type="checkbox"] { width: auto; }
.hint { font-size: 13px; color: #647168; margin: 4px 0 8px; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 1px solid var(--school-border); padding: 3px; font-size: 13px; text-align: left; }
th { background: #f4f7f5; font-weight: 500; padding: 5px; }
.topics td:nth-child(1) { width: 30px; text-align: center; }
.topics td:nth-child(2) { width: 120px; }
.topics td:nth-child(3) { width: 60px; }
.topics td:nth-child(4) { width: 90px; }
.topics td:nth-child(6) { width: 32px; }
.topics input, .topics textarea, .timetable input { border-color: transparent; }
.remove { border: 0; background: none; font-size: 20px; cursor: pointer; color: inherit; }
.remove:hover { color: #b42318; }
.timetable-wrap { overflow-x: auto; }
.timetable { min-width: 1100px; }
.timetable input { padding: 4px; font-size: 13px; }
.timetable .day-start { border-left: 2px solid #9aa8a0; }
@media (max-width: 800px) { .grid { grid-template-columns: 1fr 1fr; } .draft-page { padding: 16px; } }
</style>
