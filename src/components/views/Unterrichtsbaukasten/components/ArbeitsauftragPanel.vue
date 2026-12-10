<script setup>
// Sparte „Arbeitsauftrag“: Klasse wählen, dann A4-Designvorlage oder einen Arbeitsauftrag der Klasse anzeigen.
// Dokumente stammen aus der Seite „Arbeitsaufträge“ (assignmentClasses.js).
// Gehört ein Arbeitsauftrag zum geöffneten Entwurf (Feld lesson = Entwurfstitel), wird er samt Klasse direkt angezeigt.
import { computed, ref, watch } from 'vue'
import Panel from 'primevue/panel'
import Select from 'primevue/select'
import { classes as assignmentClasses, a4Template, assignmentDocuments, lessonDocument } from '../../Arbeitsauftraege/assignmentClasses.js'
import { classes as plannedClasses } from '../planning.js'

const props = defineProps({ classId: { type: String, default: '' }, lessonTitle: { type: String, default: '' } })
const options = assignmentClasses.filter(group => a4Template(group.name)).map(group => ({ label: group.name, value: group.name }))
// Vorrang: Klasse des Arbeitsauftrags zum Entwurf, sonst die im Entwurf gewählte Klasse
const fromDraft = () => lessonDocument(props.lessonTitle)?.className || plannedClasses.find(item => item.id === props.classId)?.label || ''
const selected = ref('')
watch([() => props.classId, () => props.lessonTitle], () => { const name = fromDraft(); if (options.some(option => option.value === name)) selected.value = name }, { immediate: true })

const documents = computed(() => selected.value ? assignmentDocuments(selected.value) : [])
const documentUrl = ref('')
const preferred = () => { const own = lessonDocument(props.lessonTitle); return (own && own.className === selected.value ? own.item : documents.value[0])?.url || '' }
watch([selected, () => props.lessonTitle], () => { documentUrl.value = preferred() }, { immediate: true })
const shown = computed(() => documents.value.find(item => item.url === documentUrl.value) || null)
</script>

<template>
  <Panel header="Arbeitsauftrag" toggleable style="margin-top: 24px">
    <div class="assignment-choice">
      <label for="assignment-class">Klasse</label>
      <Select v-model="selected" input-id="assignment-class" :options="options" option-label="label" option-value="value" placeholder="Klasse auswählen" class="assignment-select" />
      <template v-if="documents.length > 1">
        <label for="assignment-document">Dokument</label>
        <Select v-model="documentUrl" input-id="assignment-document" :options="documents" option-label="title" option-value="url" class="assignment-select" />
      </template>
      <a v-if="shown" :href="shown.url" target="_blank" rel="noopener noreferrer">In neuem Tab öffnen ↗</a>
    </div>
    <div v-if="shown" class="a4-frame">
      <iframe :key="shown.url" :src="shown.url" :title="`${shown.title} · ${selected}`" />
    </div>
    <p v-else class="help">Wähle eine Klasse. Dann erscheint die passende Designvorlage A4.</p>
  </Panel>
</template>

<style scoped>
.assignment-choice { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.assignment-choice label { font-weight: 600; }
.assignment-select { min-width: 220px; }
.a4-frame { width: min(100%, 820px); aspect-ratio: 210 / 297; margin-top: 16px; background: #fff; border: 1px solid #dce3dd; }
.a4-frame iframe { display: block; width: 100%; height: 100%; border: 0; }
.help { margin: 12px 0 0; color: #526166; }
</style>
