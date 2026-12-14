<script setup>
// Sparte „Arbeitsauftrag“ als Register: erster Reiter Designvorlage A4 der Klasse, dann je ein Reiter pro Arbeitsauftrag der Stunde.
// Zur Stunde gehört ein Arbeitsauftrag, wenn er ihr zugeordnet wurde (assigned, im Entwurf gespeichert)
// oder wenn sein Feld lesson in assignmentClasses.js zum Stundentitel passt.
// Die Klasse kommt aus dem Seitenkopf; der gewählte Reiter wird pro Entwurf gespeichert.
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import Panel from 'primevue/panel'
import Select from 'primevue/select'
import { PhX } from '@phosphor-icons/vue'
import { assignmentDocuments, belongsToLesson, a4Template } from '../../Arbeitsauftraege/assignmentClasses.js'
import { classes as plannedClasses } from '../planning.js'
import { loadAssignmentSelection, saveAssignmentSelection } from '../assignmentSelection.js'

const props = defineProps({ classId: { type: String, default: '' }, lessonTitle: { type: String, default: '' }, draftId: { type: String, default: '' }, assigned: { type: Array, default: () => [] } })
const emit = defineEmits(['update:assigned'])
const className = computed(() => plannedClasses.find(item => item.id === props.classId)?.label || '')
const template = computed(() => className.value ? a4Template(className.value) : null)
// Arbeitsaufträge der Klasse ohne die Designvorlage A4
const classDocuments = computed(() => className.value ? assignmentDocuments(className.value).filter(item => item.title !== 'Designvorlage A4') : [])
const documents = computed(() => classDocuments.value.filter(item => belongsToLesson(item, props.lessonTitle) || props.assigned.includes(item.url)))
// Gestaltungsvorlage für alle Arbeitsblätter: „Wissenssicherung: Text und Kontur“ (3BKGD1/1 MET), für jede Klasse sichtbar
const designTemplate = { title: 'Designvorlage', url: '/3bkgd1-1-met/text-und-kontur' }
// Reiter: Designvorlage A4, Designvorlage (Arbeitsblatt-Vorlage), dann die Arbeitsaufträge der Stunde
const tabs = computed(() => [...(template.value ? [{ ...template.value, title: 'Designvorlage A4' }] : []), designTemplate, ...documents.value.filter(item => item.url !== designTemplate.url)])
// Zuordnen lassen sich nur Arbeitsaufträge, die nicht fest zu einer anderen Stunde gehören (ohne Feld lesson).
const available = computed(() => classDocuments.value.filter(item => !item.lesson && !documents.value.includes(item)))

const documentUrl = ref('')
let restoring = false
function restore() {
  restoring = true
  const stored = loadAssignmentSelection(localStorage, props.draftId)
  // Vorrang: zuletzt gewählter Reiter, sonst der erste Arbeitsauftrag der Stunde, sonst die Designvorlage
  documentUrl.value = tabs.value.some(item => item.url === stored?.documentUrl) ? stored.documentUrl : (documents.value[0] || tabs.value[0])?.url || ''
  restoring = false
}
watch([() => props.draftId, className, () => tabs.value.map(item => item.url).join('|')], restore, { immediate: true })
watch(documentUrl, () => { if (!restoring && className.value) saveAssignmentSelection(localStorage, props.draftId, { className: className.value, documentUrl: documentUrl.value }) }, { flush: 'sync' })
const shown = computed(() => tabs.value.find(item => item.url === documentUrl.value) || null)

const toAdd = ref('')
function assign() {
  if (!toAdd.value) return
  const url = toAdd.value
  documentUrl.value = url
  toAdd.value = ''
  emit('update:assigned', [...props.assigned, url])
}
function unassign(item) {
  emit('update:assigned', props.assigned.filter(url => url !== item.url))
}
</script>

<template>
  <Panel header="Arbeitsauftrag" toggleable collapsed style="margin-top: 8px">
    <p v-if="!className" class="help">Wähle oben im Seitenkopf eine Klasse. Dann erscheinen hier die Designvorlage A4 und die Arbeitsaufträge der Stunde.</p>
    <template v-else>
      <div class="assignment-tabs" role="tablist" aria-label="Designvorlage und Arbeitsaufträge der Stunde">
        <div v-for="item in tabs" :key="item.url" class="assignment-tab" :class="{ active: item.url === documentUrl }">
          <button type="button" role="tab" class="assignment-tab-label" :aria-selected="item.url === documentUrl" @click="documentUrl = item.url">{{ item.title }}</button>
          <button v-if="assigned.includes(item.url) && !belongsToLesson(item, lessonTitle)" type="button" class="assignment-tab-delete" :aria-label="`${item.title} aus dieser Stunde entfernen`" :title="`${item.title} aus dieser Stunde entfernen`" @click="unassign(item)"><PhX :size="14" weight="bold" /></button>
        </div>
      </div>
      <div class="assignment-tools">
        <a v-if="shown" :href="shown.url" target="_blank" rel="noopener noreferrer">In neuem Tab öffnen ↗</a>
        <template v-if="available.length">
          <label for="assignment-add">Arbeitsauftrag zuordnen</label>
          <Select v-model="toAdd" input-id="assignment-add" :options="available" option-label="title" option-value="url" placeholder="Arbeitsauftrag der Klasse wählen" class="assignment-select" />
          <Button label="Zuordnen" size="small" outlined :disabled="!toAdd" @click="assign" />
        </template>
      </div>
      <p v-if="!documents.length" class="help">Dieser Stunde ist noch kein Arbeitsauftrag zugeordnet.</p>
      <div v-if="shown" class="a4-frame">
        <iframe :key="shown.url" :src="shown.url" :title="shown.title" />
      </div>
    </template>
  </Panel>
</template>

<style scoped>
/* Register wie beim Verlaufsplan: aktiver Reiter weiß mit Primärfarbe */
.assignment-tabs { display: flex; flex-wrap: wrap; gap: 4px; border-bottom: 1px solid var(--school-border, #dedede); }
.assignment-tab { display: inline-flex; align-items: center; margin-bottom: -1px; border: 1px solid var(--school-border, #dedede); border-radius: 4px 4px 0 0; background: #f4f7f5; color: #262626; font-size: 14px; }
.assignment-tab.active { border-bottom-color: #fff; background: #fff; color: var(--school-primary, #441daf); font-weight: 600; }
.assignment-tab-label { padding: 6px 14px; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.assignment-tab-delete { display: grid; place-items: center; width: 24px; height: 24px; margin-right: 4px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: #5f6470; cursor: pointer; }
.assignment-tab-delete:hover { background: #fdecea; color: #a1261b; }
.assignment-tab button:focus-visible { outline: 2px solid var(--school-primary, #441daf); outline-offset: 1px; }
.assignment-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 12px; }
.assignment-tools label { font-weight: 600; }
.assignment-select { min-width: 220px; }
.a4-frame { width: min(100%, 820px); aspect-ratio: 210 / 297; margin-top: 16px; background: #fff; border: 1px solid #dce3dd; }
.a4-frame iframe { display: block; width: 100%; height: 100%; border: 0; }
.help { margin: 12px 0 0; color: #526166; }
</style>
