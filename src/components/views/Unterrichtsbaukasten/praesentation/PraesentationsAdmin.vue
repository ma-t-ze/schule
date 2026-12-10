<script setup>
// Board Admin: alle hochgeladenen Buchstaben sehen und einzelne oder alle löschen.
import { computed, ref } from 'vue'
import { BOARD_PAGE_SIZE } from '../letterBoard.js'
import { useMorphClock } from './morphClock.js'
import { useBoardEntries } from './boardEntries.js'
import AnimatedLetter from './AnimatedLetter.vue'
import './praesentation.css'

const { entries, teacher, error, loaded, remove, clear } = useBoardEntries()
const { t } = useMorphClock()
const selected = ref([])
const time = value => { const date = new Date(String(value).replace(' ', 'T')); return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) }
const boardPage = index => Math.floor(index / BOARD_PAGE_SIZE) + 1
const allSelected = computed(() => entries.value.length > 0 && entries.value.every(entry => selected.value.includes(entry.id)))

async function removeOne(entry, index) {
  if (!window.confirm(`Buchstabe ${index + 1} vom Board löschen?`)) return
  await remove(entry.id)
  selected.value = selected.value.filter(id => id !== entry.id)
}
async function removeSelected() {
  if (!selected.value.length || !window.confirm(`${selected.value.length} ausgewählte Buchstaben vom Board löschen?`)) return
  for (const id of selected.value) await remove(id)
  selected.value = []
}
async function clearAll() {
  if (!window.confirm('Alle Buchstaben vom Board löschen?')) return
  await clear()
  selected.value = []
}
function toggleAll() { selected.value = allSelected.value ? [] : entries.value.map(entry => entry.id) }
</script>

<template>
  <main class="praesentation-page">
    <div class="shell">
      <header>
        <p class="eyebrow">BOARD ADMIN</p>
        <h1>Buchstaben verwalten</h1>
        <p>{{ entries.length }} {{ entries.length === 1 ? 'Buchstabe' : 'Buchstaben' }} auf dem Board. Auf dem Board stehen höchstens 8 pro Seite.</p>
      </header>

      <p v-if="error" class="message" role="alert">{{ error }}</p>
      <p v-else-if="loaded && !teacher" class="message" role="alert">Du bist nicht angemeldet. Löschen ist nur für die angemeldete Lehrkraft möglich.</p>

      <div v-if="entries.length" class="controls">
        <button type="button" class="button outline" @click="toggleAll">{{ allSelected ? 'Auswahl aufheben' : 'Alle auswählen' }}</button>
        <button type="button" class="button primary" :disabled="!selected.length" @click="removeSelected">Ausgewählte löschen ({{ selected.length }})</button>
        <button type="button" class="button outline" @click="clearAll">Board leeren</button>
      </div>

      <section class="admin-grid" aria-label="Hochgeladene Buchstaben">
        <article v-for="(entry, index) in entries" :key="entry.id" class="admin-card" :class="{ chosen: selected.includes(entry.id) }">
          <label class="choose"><input v-model="selected" type="checkbox" :value="entry.id" :aria-label="`Buchstabe ${index + 1} auswählen`"> Nr. {{ index + 1 }}</label>
          <AnimatedLetter class="admin-letter" :paths="entry.paths" :view-box="entry.viewBox" :t="t" :label="`Buchstabe ${index + 1}`" />
          <p class="meta">Board-Seite {{ boardPage(index) }}<template v-if="time(entry.createdAt)"> · {{ time(entry.createdAt) }} Uhr</template></p>
          <button type="button" class="button outline delete" @click="removeOne(entry, index)">Löschen</button>
        </article>
        <p v-if="loaded && !entries.length" class="empty">Noch keine Buchstaben hochgeladen.</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.admin-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-top: 20px; }
.admin-card { display: flex; flex-direction: column; gap: 10px; padding: 14px; background: #fff; border: 1px solid var(--school-border, #d6dfd3); border-radius: var(--school-panel-radius, 14px); }
.admin-card.chosen { border-color: #a33333; box-shadow: 0 0 0 2px #f1caca; }
.choose { display: flex; align-items: center; gap: 8px; font-weight: 600; }
.admin-letter { width: 100%; height: 150px; }
.meta { margin: 0; color: #63736b; font-size: .9rem; }
.delete { border-color: #a33333; color: #a33333; }
.empty { grid-column: 1 / -1; }
</style>
