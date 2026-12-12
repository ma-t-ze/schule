<script setup>
// Phasenübersicht unter dem Storymapping: eigene Phasenliste, Änderungen hier ändern das Storymapping nicht.
// Fenster für Admin- und Präsentationsansicht öffnen.
import Button from 'primevue/button'
import Panel from 'primevue/panel'
import { ref } from 'vue'
import StoryText from '../StoryText.vue'

const props = defineProps({
  phases: { type: Array, default: () => [] },
  locked: { type: Boolean, default: false },
  // true: eigene Liste gespeichert (nicht mehr die Vorlage aus dem Storymapping)
  custom: { type: Boolean, default: false },
  // Gibt false zurück, wenn die Dauer nicht übernommen wurde
  setMinutes: { type: Function, required: true },
  // Link der Präsentation, die sich in der Phasenübersicht mit P öffnet
  presentationLink: { type: String, default: '' },
  // Gibt false zurück, wenn der Link nicht übernommen wurde
  setPresentationLink: { type: Function, required: true },
  // Link der Figma-Arbeitsfläche, die sich in der Phasenübersicht mit D öffnet
  workspaceLink: { type: String, default: '' },
  setWorkspaceLink: { type: Function, required: true },
  // Zeit in der Präsentationsansicht unter dem Titel anzeigen
  setShowTime: { type: Function, required: true },
  // Neue Phase am Ende anlegen; Phase von Position from nach to verschieben
  addPhase: { type: Function, required: true },
  movePhase: { type: Function, required: true },
  removePhase: { type: Function, required: true }
})
const emit = defineEmits(['open', 'reset'])
function remove(index, phase) {
  if (window.confirm(`Phase ${index + 1} „${phase.heading}“ aus der Phasenübersicht löschen?\nDas Storymapping bleibt unverändert.`)) props.removePhase(index)
}
function reset() {
  if (window.confirm('Eigene Phasen der Übersicht verwerfen und die Phasen neu aus dem Storymapping übernehmen?')) emit('reset')
}

const linkError = ref('')
function changeLink(event, set = props.setPresentationLink) {
  const ok = set(event.target.value)
  linkError.value = ok ? '' : 'Bitte einen vollständigen Link mit https:// eingeben.'
  if (ok) event.target.value = event.target.value.trim()
}

function changeMinutes(event, index, phase) {
  if (!props.setMinutes(index, event.target.value)) event.target.value = phase.minutes ?? ''
}
</script>

<template>
  <Panel header="Phasenübersicht" toggleable style="margin-top: 24px">
    <div class="phase-view-buttons">
      <Button label="Admin-Ansicht öffnen" outlined size="small" title="Texte, Vorschautexte und Dauer bearbeiten" @click="emit('open', 'admin')" />
      <Button label="Präsentationsansicht öffnen" size="small" title="Für die Klasse: Texte sind schreibgeschützt, Timer und Präsentation bleiben bedienbar" @click="emit('open', 'praesentation')" />
      <Button v-if="custom" label="Neu aus Storymapping übernehmen" text size="small" title="Eigene Phasen verwerfen und die Phasen des Storymappings übernehmen" :disabled="locked" @click="reset" />
    </div>
    <div class="presentation-links">
      <label class="presentation-link">
        <span>Präsentation <small>(Taste P · öffnet sich eingebettet)</small></span>
        <input type="url" inputmode="url" placeholder="https://www.figma.com/proto/…" :value="presentationLink" aria-describedby="presentation-link-error" @change="changeLink($event)" />
      </label>
      <label class="presentation-link">
        <span>Figma-Arbeitsfläche <small>(Taste D · öffnet sich in einem eigenen Tab)</small></span>
        <input type="url" inputmode="url" placeholder="https://www.figma.com/design/…" :value="workspaceLink" aria-describedby="presentation-link-error" @change="changeLink($event, setWorkspaceLink)" />
      </label>
    </div>
    <p id="presentation-link-error" class="presentation-link-error" role="alert">{{ linkError }}</p>
    <div class="phase-overview">
      <article v-for="(phase, index) in phases" :key="index" class="phase-overview-card">
        <div class="phase-card-top">
          <span class="phase-overview-number">{{ index + 1 }} · {{ phase.minutes ? `${phase.minutes} Min.` : 'Dauer offen' }}</span>
          <span class="phase-move">
            <button type="button" :disabled="locked || index === 0" :aria-label="`${phase.heading} nach links verschieben`" title="Nach links verschieben" @click="movePhase(index, index - 1)">←</button>
            <button type="button" :disabled="locked || index === phases.length - 1" :aria-label="`${phase.heading} nach rechts verschieben`" title="Nach rechts verschieben" @click="movePhase(index, index + 1)">→</button>
            <button type="button" class="phase-delete" :disabled="locked" :aria-label="`${phase.heading} löschen`" title="Phase löschen" @click="remove(index, phase)">×</button>
          </span>
        </div>
        <h4>{{ phase.heading }}</h4>
        <label class="phase-duration">Dauer in Minuten
          <input type="number" min="1" max="720" step="1" :value="phase.minutes ?? ''" :disabled="locked" :aria-label="`Dauer für ${phase.heading} in Minuten`" @change="event => changeMinutes(event, index, phase)" />
        </label>
        <label class="phase-show-time">
          <input type="checkbox" :checked="phase.showTime" :disabled="locked" :aria-label="`Zeit von ${phase.heading} in der Präsentationsansicht anzeigen`" @change="setShowTime(index, $event.target.checked)" />
          Zeit anzeigen
        </label>
        <p v-if="phase.text"><StoryText :text="phase.text" /></p>
      </article>
      <button type="button" class="add-phase" :disabled="locked" title="Neue Phase am Ende anlegen; danach mit den Pfeilen an die richtige Stelle schieben" @click="addPhase()">+ Phase einfügen</button>
    </div>
  </Panel>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.presentation-links { display: flex; flex-wrap: wrap; gap: 12px; }
.presentation-link { display: flex; flex: 1 1 280px; flex-direction: column; gap: 4px; max-width: 520px; font-size: 13px; font-weight: 600; }
.presentation-link small { font-weight: 400; color: #5b6670; }
.presentation-link input { padding: 8px; border: 1px solid #aeb5bd; border-radius: 5px; font: inherit; font-weight: 400; }
.presentation-link-error { min-height: 1.2em; margin: 4px 0 8px; color: #a33333; font-size: 13px; }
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
.phase-show-time { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 13px; cursor: pointer; }
.phase-show-time input { width: 16px; height: 16px; margin: 0; accent-color: var(--school-primary, #441daf); }
.phase-overview-number { color: var(--school-primary, #441daf); font-weight: 600; }
.phase-card-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.phase-move { display: flex; gap: 4px; }
.phase-move button { width: 28px; height: 28px; padding: 0; border: 1px solid #aeb5bd; border-radius: 5px; background: #fff; color: #202d32; font: inherit; cursor: pointer; }
.phase-move button:disabled { opacity: .35; cursor: default; }
.phase-move .phase-delete { border-color: #a55050; color: #a33333; font-size: 17px; line-height: 1; }
.phase-move button:focus-visible, .add-phase:focus-visible { outline: 2px solid var(--school-primary, #441daf); outline-offset: 2px; }
.add-phase { flex: 0 1 160px; min-height: 90px; padding: 16px; border: 1px dashed #8a8f99; border-radius: 4px; background: #fafafa; color: #202d32; font: inherit; font-weight: 600; cursor: pointer; }
.add-phase:disabled { opacity: .45; cursor: default; }
</style>
