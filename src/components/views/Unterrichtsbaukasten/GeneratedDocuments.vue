<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import Button from 'primevue/button'
import InlinePlanField from './InlinePlanField.vue'
const props = defineProps({ documents: { type: Array, default: () => [] }, currentSource: { type: String, default: '' } })
const emit = defineEmits(['delete'])
const active = ref('')
const documentRoot = ref(null)
const exporting = ref('')
const exportError = ref('')
watch(() => props.documents.map(item => item.id), (ids, previous = []) => { if (ids.length > previous.length || !ids.includes(active.value)) active.value = ids.at(-1) || '' }, { immediate: true })
const document = computed(() => props.documents.find(item => item.id === active.value))
const headers = [['name', 'Name'], ['klasse', 'Klasse'], ['fach', 'Fach'], ['datum', 'Datum'], ['stunde', 'Stunde'], ['ausbilder', 'Ausbilder/-in'], ['mentor', 'Mentor'], ['lernziele', 'Lernziele']]
const columns = [['phase', 'Phase / Zeit', 'col-phase'], ['schueler', 'Schüler-Aktivität', 'col-sus'], ['lehrkraft', 'Lehrer-Aktivität', 'col-lk'], ['methode', 'Methode', 'col-methode'], ['medien', 'Medien', 'col-medien']]
async function download(format) {
  if (exporting.value || !document.value) return
  exporting.value = format; exportError.value = ''
  let temporary
  try {
    if (window.document.activeElement?.isContentEditable) window.document.activeElement.blur()
    await nextTick()
    const source = documentRoot.value?.querySelector('.doc')
    if (!source) throw new Error('Der Verlaufsplan ist nicht verfügbar.')
    const clone = source.cloneNode(true)
    const fields = source.querySelectorAll('.plan-edit')
    clone.querySelectorAll('.plan-edit').forEach((field, index) => {
      const text = fields[index].innerText.replace(/\r/g, '')
      field.replaceChildren()
      text.split('\n').forEach((part, line) => { if (line) field.append(window.document.createElement('br')); field.append(window.document.createTextNode(part)) })
      field.removeAttribute('contenteditable')
    })
    temporary = window.document.createElement('div')
    temporary.style.cssText = 'position:fixed;left:-100000px;top:0;width:1100px;background:white;'
    temporary.append(clone); window.document.body.append(temporary)
    const title = document.value.data.titel || 'Unterricht'
    if (format === 'pdf') {
      const { exportKopierstempelPlan } = await import('../Verlaufsplaene/exportKopierstempelPlan.js')
      await exportKopierstempelPlan(temporary, 'verlauf', { title, filenamePrefix: 'Unterricht' })
    } else {
      const { exportPlanWord } = await import('../Verlaufsplaene/exportPlanWord.js')
      await exportPlanWord(temporary, 'verlauf', title, 'Unterricht')
    }
  } catch (error) { exportError.value = error.message || 'Das Dokument konnte nicht heruntergeladen werden.' }
  finally { temporary?.remove(); exporting.value = '' }
}
</script>
<template>
  <section v-if="documents.length" class="generated" aria-label="Erstellte Ausgabedokumente">
    <h3>Erstellte Ausgabedokumente</h3>
    <div class="tabs" role="tablist" aria-label="Ausgabedokumente"><button v-for="(item, index) in documents" :key="item.id" :id="`doc-tab-${item.id}`" type="button" role="tab" :aria-selected="active === item.id" :aria-controls="`doc-panel-${item.id}`" @click="active = item.id">Verlaufsplan {{ documents.length > 1 ? index + 1 : '' }}</button></div>
    <section v-if="document" :id="`doc-panel-${document.id}`" role="tabpanel" :aria-labelledby="`doc-tab-${document.id}`" class="document-panel">
      <button type="button" class="delete-document" @click="emit('delete', document.id)">Diesen Verlaufsplan löschen</button>
      <div class="download-actions"><Button label="Als PDF herunterladen" outlined size="small" :loading="exporting === 'pdf'" :disabled="!!exporting" @click="download('pdf')" /><Button label="Als Word herunterladen" outlined size="small" :loading="exporting === 'word'" :disabled="!!exporting" @click="download('word')" /></div>
      <p v-if="exportError" class="export-error" role="alert">{{ exportError }}</p>
      <p v-if="document.source !== currentSource" class="stale">Das Storymapping wurde seit der Erstellung geändert.</p>
      <p class="edit-hint">Zum Bearbeiten direkt in eine Tabellenzelle klicken.</p>
      <div ref="documentRoot" class="document-scroll" tabindex="0" role="region" aria-label="Bearbeitbarer Verlaufsplan, horizontal scrollbar"><div class="doc"><div class="page">
        <table class="header-table"><thead><tr><th v-for="[, title] in headers" :key="title" scope="col">{{ title }}</th></tr></thead><tbody><tr><td v-for="[key, title] in headers" :key="key"><InlinePlanField v-model="document.data[key]" :label="title" /></td></tr><tr><td :colspan="headers.length"><strong>Thema der Stunde:</strong> <InlinePlanField v-model="document.data.titel" label="Thema der Stunde" class="topic-field" /></td></tr></tbody></table>
        <table class="verlauf-table"><thead><tr><th v-for="[, title, css] in columns" :key="title" :class="css" scope="col">{{ title }}</th></tr></thead><tbody><tr v-for="(row, index) in document.data.phasen" :key="index"><td v-for="[key, title] in columns" :key="key"><InlinePlanField v-model="row[key]" :label="`${title}, Phase ${index + 1}`" /></td></tr></tbody></table>
        <p class="ai-note">Texte wurden mit KI optimiert.</p>
      </div></div></div>
    </section>
  </section>
</template>
<style scoped>
@import '../Verlaufsplaene/kopierstempelVerlauf.css';
.download-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.export-error { color: #a22c25; }
.topic-field { display: inline-block; vertical-align: top; min-width: 20em; max-width: 90%; }
.generated { margin-top: 24px; } .generated h3 { font: 500 19px 'Jost', sans-serif; } .tabs { display:flex; gap:4px; flex-wrap:wrap; border-bottom:1px solid #bac9bd; } .tabs button { border:1px solid #bac9bd; border-bottom:0; border-radius:6px 6px 0 0; padding:9px 14px; background:#f2f6f1; font:inherit; cursor:pointer; } .tabs button[aria-selected="true"] { background:white; color:var(--school-primary); font-weight:600; } .document-panel { border:1px solid #bac9bd; border-top:0; background:white; padding:16px; } .delete-document { border:0; background:none; color:#a22c25; padding:0; margin-bottom:12px; font:inherit; cursor:pointer; text-decoration:underline; } .stale { color:#8a5a08; } .edit-hint { margin:0 0 10px; font: 14px 'Jost', sans-serif; color:#526166; } .document-scroll { overflow:auto; max-width:100%; border:1px solid #dce3dd; background:white; } .page { margin:12mm auto; } .header-table th,.verlauf-table th { text-align:center; }
</style>
