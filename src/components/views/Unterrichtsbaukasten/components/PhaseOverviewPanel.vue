<script setup>
// Phasenübersicht unter dem Storymapping; Fenster für Admin- und Präsentationsansicht öffnen.
import Button from 'primevue/button'
import Panel from 'primevue/panel'
import StoryText from '../StoryText.vue'

const props = defineProps({
  phases: { type: Array, default: () => [] },
  locked: { type: Boolean, default: false },
  // Gibt false zurück, wenn die Dauer nicht übernommen wurde
  setMinutes: { type: Function, required: true }
})
const emit = defineEmits(['open'])

function changeMinutes(event, index, phase) {
  if (!props.setMinutes(index, event.target.value)) event.target.value = phase.minutes ?? ''
}
</script>

<template>
  <Panel header="Phasenübersicht" toggleable style="margin-top: 24px">
    <div class="phase-view-buttons">
      <Button label="Admin-Ansicht öffnen" outlined size="small" title="Texte, Vorschautexte und Dauer bearbeiten" @click="emit('open', 'admin')" />
      <Button label="Präsentationsansicht öffnen" size="small" title="Für die Klasse: Texte sind schreibgeschützt, Timer und Präsentation bleiben bedienbar" @click="emit('open', 'praesentation')" />
    </div>
    <div class="phase-overview">
      <article v-for="(phase, index) in phases" :key="index" class="phase-overview-card">
        <span class="phase-overview-number">{{ index + 1 }} · {{ phase.minutes ? `${phase.minutes} Min.` : 'Dauer offen' }}</span>
        <h4>{{ phase.heading }}</h4>
        <label class="phase-duration">Dauer in Minuten
          <input type="number" min="1" max="720" step="1" :value="phase.minutes ?? ''" :disabled="locked" :aria-label="`Dauer für ${phase.heading} in Minuten`" @change="event => changeMinutes(event, index, phase)" />
        </label>
        <p v-if="phase.text"><StoryText :text="phase.text" /></p>
      </article>
    </div>
  </Panel>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.phase-view-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.phase-overview { display: flex; flex-wrap: wrap; gap: 12px; }
.phase-overview-card { flex: 1 1 160px; min-width: 0; padding: 16px; border: 1px solid var(--school-border, #dedede); border-radius: 4px; background: #f0edf9; border-top: 5px solid #6750a4; }
.phase-overview-card:nth-child(5n + 2) { background: #e8f4f5; border-top-color: #277c91; }
.phase-overview-card:nth-child(5n + 3) { background: #fcf0e9; border-top-color: #d0713d; }
.phase-overview-card:nth-child(5n + 4) { background: #edf4ee; border-top-color: #588063; }
.phase-overview-card:nth-child(5n + 5) { background: #f9edf1; border-top-color: #b15172; }
.phase-overview-card h4 { margin: 8px 0 0; font-size: 15px; }
.phase-overview-card p { margin: 8px 0 0; }
.phase-duration { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 13px; }
.phase-duration input { width: 76px; padding: 6px; border: 1px solid #aeb5bd; border-radius: 5px; font: inherit; }
.phase-overview-number { color: var(--school-primary, #441daf); font-weight: 600; }
</style>
