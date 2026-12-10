<script setup>
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Dialog from 'primevue/dialog'
import { affectiveGoalColumns, affectiveGoalRows } from '../affectiveGoals.js'

const visible = defineModel('visible', { type: Boolean, default: false })
const selected = defineModel('selected', { type: Array, default: () => [] })
</script>

<template>
  <Dialog v-model:visible="visible" header="Affektive Lernziele" modal dismissable-mask :style="{ width: 'min(1280px, calc(100vw - 32px))' }">
    <p class="cognitive-intro">Affektive Lernziele beschreiben, welche Einstellungen, Interessen und Werte die Schülerinnen und Schüler entwickeln oder reflektieren sollen.</p>
    <div class="cognitive-table-scroll" tabindex="0" role="region" aria-label="Affektive Lernziele auswählen">
      <table class="cognitive-table affective-table"><thead><tr><th v-for="column in affectiveGoalColumns" :key="column.id" scope="col">{{ column.name }}</th></tr></thead><tbody>
        <tr v-for="(row, rowIndex) in affectiveGoalRows" :key="rowIndex"><td v-for="(goal, columnIndex) in row" :key="columnIndex"><div v-if="goal" class="checkbox-row cognitive-option"><Checkbox v-model="selected" :input-id="`affective-${goal.id}`" :value="goal.id" /><label :for="`affective-${goal.id}`">{{ goal.text }}</label></div></td></tr>
      </tbody></table>
    </div>
    <template #footer><Button label="Fertig" @click="visible = false" /></template>
  </Dialog>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.affective-table { min-width: 1000px; table-layout: fixed; }
.affective-table th, .affective-table td, .affective-table td:last-child { width: 20%; padding: 12px; }
</style>
