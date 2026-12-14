<script setup>
// Phasenübersicht: eigene Phasenliste, vollständig getrennt vom Storymapping (in beide Richtungen).
// Fenster für Admin- und Präsentationsansicht öffnen.
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Panel from 'primevue/panel'
import Popover from 'primevue/popover'
import PanelMenu from 'primevue/panelmenu'
import { PhCaretDown } from '@phosphor-icons/vue'
import { paletteFor } from '../phaseOverviewList.js'

const props = defineProps({
  phases: { type: Array, default: () => [] },
  locked: { type: Boolean, default: false },
  // true: eigene Liste gespeichert (nicht mehr der Grundvorschlag)
  custom: { type: Boolean, default: false },
  // Überschrift oder Text einer Phase ändern: (index, 'heading' | 'text', value)
  setField: { type: Function, required: true },
  // Gibt false zurück, wenn die Dauer nicht übernommen wurde
  setMinutes: { type: Function, required: true },
  // Zeit in der Präsentationsansicht unter dem Titel anzeigen
  setShowTime: { type: Function, required: true },
  // Countdown in der Präsentationsansicht für diese Phase anbieten
  setShowCountdown: { type: Function, required: true },
  // Neue Phase am Ende anlegen; Phase von Position from nach to verschieben
  addPhase: { type: Function, required: true },
  movePhase: { type: Function, required: true },
  removePhase: { type: Function, required: true },
  // Alle Entwürfe nach Klasse gruppiert, wie im Seitenkopf: [{ label, drafts: [{ id, title, disabled }] }]
  pastDraftGroups: { type: Array, default: () => [] }
})
const emit = defineEmits(['open', 'reset', 'copy'])
// Auswahlliste wie „Vergangene Unterrichtsentwürfe“ im Seitenkopf: Klassen klappen auf, darunter die Titel
const copyMenu = ref(null)
const copyItems = computed(() => props.pastDraftGroups.map(group => ({
  label: `${group.label} (${group.drafts.length})`,
  items: group.drafts.map(draft => ({ label: draft.title, disabled: draft.disabled, command: () => copyFrom(draft) }))
})))
function copyFrom(draft) {
  copyMenu.value?.hide()
  if (window.confirm(`Phasenübersicht aus „${draft.title}“ übernehmen?\nDie aktuellen Phasen, Dauern und Phasentexte dieser Übersicht werden ersetzt. Stundenthema und Untertitel bleiben unverändert.`)) emit('copy', draft.id)
}
function remove(index, phase) {
  if (window.confirm(`Phase ${index + 1} „${phase.heading}“ aus der Phasenübersicht löschen?`)) props.removePhase(index)
}
function reset() {
  if (window.confirm('Eigene Phasen der Übersicht verwerfen und auf den Grundvorschlag zurücksetzen?')) emit('reset')
}

function changeMinutes(event, index, phase) {
  if (!props.setMinutes(index, event.target.value)) event.target.value = phase.minutes ?? ''
}
</script>

<template>
  <Panel header="Phasenübersicht" toggleable collapsed style="margin-top: 8px">
    <div class="phase-view-buttons">
      <Button label="Admin-Ansicht öffnen" outlined size="small" title="Texte, Vorschautexte und Dauer bearbeiten" @click="emit('open', 'admin')" />
      <Button label="Präsentationsansicht öffnen" size="small" title="Für die Klasse: Texte sind schreibgeschützt, der Timer bleibt bedienbar" @click="emit('open', 'praesentation')" />
      <Button label="Phasenübersicht aus vergangenem Entwurf übernehmen" icon-pos="right" outlined size="small" aria-haspopup="dialog" aria-controls="phase-copy-menu" :disabled="locked || !copyItems.length" @click="copyMenu?.toggle($event)"><template #icon><PhCaretDown :size="14" weight="bold" aria-hidden="true" /></template></Button>
      <Popover id="phase-copy-menu" ref="copyMenu"><PanelMenu :model="copyItems" :style="{ width: 'min(380px, calc(100vw - 48px))', maxHeight: '60vh', overflowY: 'auto' }" /></Popover>
      <Button v-if="custom" label="Auf Grundvorschlag zurücksetzen" text size="small" title="Eigene Phasen verwerfen und den Grundvorschlag wiederherstellen" :disabled="locked" @click="reset" />
    </div>
    <div class="phase-overview">
      <article v-for="(phase, index) in phases" :key="index" class="phase-overview-card" :style="{ '--phase-color': paletteFor(phase, index).bg }">
        <div class="phase-card-top">
          <span class="phase-overview-number">{{ index + 1 }} · {{ phase.minutes ? `${phase.minutes} Min.` : 'Dauer offen' }}</span>
          <span class="phase-move">
            <button type="button" :disabled="locked || index === 0" :aria-label="`${phase.heading} nach links verschieben`" title="Nach links verschieben" @click="movePhase(index, index - 1)">←</button>
            <button type="button" :disabled="locked || index === phases.length - 1" :aria-label="`${phase.heading} nach rechts verschieben`" title="Nach rechts verschieben" @click="movePhase(index, index + 1)">→</button>
            <button type="button" class="phase-delete" :disabled="locked" :aria-label="`${phase.heading} löschen`" title="Phase löschen" @click="remove(index, phase)">×</button>
          </span>
        </div>
        <input class="phase-heading-input" type="text" :value="phase.heading" :disabled="locked" :aria-label="`Überschrift von Phase ${index + 1}`" placeholder="Überschrift" @input="setField(index, 'heading', $event.target.value)" />
        <textarea class="phase-text-input" rows="3" :value="phase.text" :disabled="locked" :aria-label="`Text von Phase ${index + 1}`" placeholder="Text für diese Phase (**fett** möglich)" @input="setField(index, 'text', $event.target.value)" />
        <label class="phase-duration">Dauer in Minuten
          <input type="number" min="1" max="720" step="1" :value="phase.minutes ?? ''" :disabled="locked" :aria-label="`Dauer für ${phase.heading} in Minuten`" @change="event => changeMinutes(event, index, phase)" />
        </label>
        <label class="phase-show-time">
          <input type="checkbox" :checked="phase.showTime" :disabled="locked" :aria-label="`Zeit von ${phase.heading} in der Präsentationsansicht anzeigen`" @change="setShowTime(index, $event.target.checked)" />
          Zeit anzeigen
        </label>
        <label class="phase-show-time" :title="phase.minutes ? 'Countdown in der Präsentationsansicht anbieten' : 'Für den Countdown zuerst eine Dauer eintragen'">
          <input type="checkbox" :checked="phase.showCountdown" :disabled="locked" :aria-label="`Countdown für ${phase.heading} in der Präsentationsansicht anzeigen`" @change="setShowCountdown(index, $event.target.checked)" />
          Countdown anzeigen
        </label>
        <small v-if="phase.showCountdown && !phase.minutes" class="phase-hint">Countdown braucht eine Dauer.</small>
      </article>
      <button type="button" class="add-phase" :disabled="locked" title="Neue Phase am Ende anlegen; danach mit den Pfeilen an die richtige Stelle schieben" @click="addPhase()">+ Phase einfügen</button>
    </div>
  </Panel>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.phase-view-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.phase-overview { display: flex; flex-wrap: wrap; gap: 12px; }
.phase-overview-card { flex: 1 1 160px; min-width: 0; padding: 16px; border: 1px solid var(--school-border, #dedede); border-radius: 4px; background: color-mix(in srgb, var(--phase-color) 14%, #fff); border-top: 5px solid var(--phase-color); }
.phase-heading-input, .phase-text-input { display: block; width: 100%; box-sizing: border-box; margin-top: 8px; padding: 6px 8px; border: 1px solid #aeb5bd; border-radius: 5px; background: #fff; color: #202d32; font: inherit; }
.phase-heading-input { font-size: 15px; font-weight: 600; }
.phase-text-input { font-size: 13px; line-height: 1.4; resize: vertical; }
.phase-heading-input:focus-visible, .phase-text-input:focus-visible { outline: 2px solid var(--school-primary, #441daf); outline-offset: 1px; }
.phase-duration { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 13px; }
.phase-duration input { width: 76px; padding: 6px; border: 1px solid #aeb5bd; border-radius: 5px; font: inherit; }
.phase-show-time { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-size: 13px; cursor: pointer; }
.phase-show-time input { width: 16px; height: 16px; margin: 0; accent-color: var(--school-primary, #441daf); }
.phase-hint { display: block; margin-top: 4px; color: #6a6f78; font-size: 12px; }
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
