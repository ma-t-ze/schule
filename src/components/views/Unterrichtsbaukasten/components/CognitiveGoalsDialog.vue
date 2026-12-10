<script setup>
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Dialog from 'primevue/dialog'
import { cognitiveGoalLevels } from '../cognitiveGoals.js'

const visible = defineModel('visible', { type: Boolean, default: false })
const selected = defineModel('selected', { type: Array, default: () => [] })
</script>

<template>
  <Dialog v-model:visible="visible" header="Kognitive Lernziele" modal dismissable-mask :style="{ width: 'min(1040px, calc(100vw - 32px))' }">
    <p class="cognitive-intro">Die sechs <strong>Taxonomiestufen nach Anderson und Krathwohl</strong> mit typischen <strong>Operatoren</strong>:</p>
    <div class="cognitive-table-scroll" tabindex="0" role="region" aria-label="Kognitive Lernziele nach Taxonomiestufen">
      <table class="cognitive-table"><thead><tr><th scope="col">Stufe</th><th scope="col">Taxonomiestufe</th><th scope="col">Typische Operatoren</th></tr></thead><tbody>
        <tr v-for="level in cognitiveGoalLevels" :key="level.id"><td>{{ level.level }}</td><th scope="row">{{ level.name }}</th><td><div class="cognitive-operators"><div v-for="goal in level.goals" :key="goal.id" class="checkbox-row cognitive-option"><Checkbox v-model="selected" :input-id="`cognitive-${goal.id}`" :value="goal.id" /><label :for="`cognitive-${goal.id}`">{{ goal.text }}</label></div></div></td></tr>
      </tbody></table>
    </div>
    <p><strong>Merksatz:</strong> Die kognitiven Anforderungen steigen vom einfachen Wiedergeben von Wissen bis zum eigenständigen Entwickeln neuer Lösungen.</p>
    <template #footer><Button label="Fertig" @click="visible = false" /></template>
  </Dialog>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.cognitive-operators { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: start; }
.cognitive-operators .cognitive-option + .cognitive-option { margin-top: 0; }
</style>
