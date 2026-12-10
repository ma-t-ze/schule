<script setup>
// Unterricht aus ausgewählten Sichtweisen von Codex prüfen lassen; Ergebnisse bleiben bearbeitbar.
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Textarea from 'primevue/textarea'
import { PhCaretDown } from '@phosphor-icons/vue'
import { perspectives } from '../studio.js'

defineProps({
  reviews: { type: Object, required: true },
  staleIds: { type: Array, default: () => [] },
  canReview: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  hasDesign: { type: Boolean, default: false },
  aiLocal: { type: Boolean, default: false }
})
const selected = defineModel('selected', { type: Array, default: () => [] })
const expanded = defineModel('expanded', { type: Array, default: () => [] })
const emit = defineEmits(['submit', 'update-review'])

function toggle(id) {
  expanded.value = expanded.value.includes(id) ? expanded.value.filter(item => item !== id) : [...expanded.value, id]
}
</script>

<template>
  <details class="review-details"><summary>Unterricht aus verschiedenen Sichtweisen prüfen</summary>
    <aside class="review column" aria-labelledby="review-heading">
      <div class="column-heading"><p class="eyebrow">03 · UNTERRICHT PRÜFEN</p><h2 id="review-heading">Unterricht aus bestimmten Sichtweisen prüfen</h2></div>
      <div v-for="item in perspectives" :key="item.id" class="perspective-card">
        <div class="perspective-header">
          <div class="checkbox-row"><Checkbox v-model="selected" :input-id="`perspective-${item.id}`" :value="item.id" /><label :for="`perspective-${item.id}`">{{ item.label }}</label></div>
          <Button text rounded size="small" :aria-label="`${item.label}: ${expanded.includes(item.id) ? 'zuklappen' : 'aufklappen'}`" :aria-expanded="expanded.includes(item.id)" :aria-controls="`perspective-content-${item.id}`" @click="toggle(item.id)"><PhCaretDown :size="16" :class="{ 'caret-open': expanded.includes(item.id) }" /></Button>
        </div>
        <div v-if="expanded.includes(item.id)" :id="`perspective-content-${item.id}`">
          <p class="perspective-question">{{ item.question }}</p>
          <template v-if="reviews[item.id]"><p v-if="staleIds.includes(item.id)" class="stale-note">Der Entwurf wurde seit dieser Prüfung geändert.</p><label :for="`review-${item.id}`" class="sr-only">{{ item.label }}: Prüfung bearbeiten</label><Textarea :id="`review-${item.id}`" :model-value="reviews[item.id]" rows="7" auto-resize @update:model-value="value => emit('update-review', item.id, value)" /></template>
        </div>
      </div>
      <Button label="Ausgewählte Sichtweisen prüfen" :loading="loading" :disabled="!canReview" @click="emit('submit')" /><span v-if="!aiLocal" class="local-only" title="Diese KI-Funktion benötigt den lokalen Codex-Dienst und steht online nicht zur Verfügung.">Nur lokal</span><p v-if="!hasDesign" class="help">Entwirf zuerst die Stunde.</p><p v-else-if="!selected.length" class="help">Wähle mindestens eine Sichtweise aus.</p>
    </aside>
  </details>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.review-details { margin-top: 24px; }
.review-details summary { cursor: pointer; font-weight: 500; }
.review { padding: 20px 16px; border: 1px solid #dce3d9; border-radius: 14px; background: #f0f1ed; }
.review > :deep(.p-button .p-button-label) { white-space: normal; line-height: 1.45; }
.review > :deep(.p-button) { width: 100%; }
.perspective-card { background: white; border: 1px solid #dce3d9; border-radius: 10px; padding: 14px; margin-bottom: 14px; }
.perspective-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.perspective-header .checkbox-row { flex: 1; }
.perspective-header :deep(.p-button) { flex-shrink: 0; width: 28px; height: 28px; padding: 4px; }
.caret-open { transform: rotate(180deg); }
.perspective-question { font-size: 13px; margin-bottom: 0; color: #526166; }
.perspective-card :deep(.p-textarea) { margin-top: 12px; font-size: 13px; }
.stale-note { font-size: 12px; color: #96520b; }
@media (max-width: 1100px) {
  .review { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .review .column-heading, .review > .p-button, .review > .help { grid-column: 1 / -1; }
  .perspective-card { margin-bottom: 0; }
}
@media (max-width: 700px) {
  .review { display: block; }
  .perspective-card { margin-bottom: 14px; }
}
</style>
