<script setup>
// Vergleich bisheriger Verlaufsplan ↔ Vorschlag; übernommen wird nur, was ausgewählt ist.
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Dialog from 'primevue/dialog'
import Message from 'primevue/message'
import StoryText from '../StoryText.vue'

defineProps({
  proposal: { type: Array, required: true },
  timing: { type: Object, default: null },
  stale: { type: Boolean, default: false }
})
const visible = defineModel('visible', { type: Boolean, default: false })
const emit = defineEmits(['select', 'select-all', 'apply', 'discard'])
</script>

<template>
  <Dialog v-model:visible="visible" header="Vorschlag für den Verlaufsplan" modal :closable="false" :close-on-escape="false" :style="{ width: 'min(1100px, calc(100vw - 32px))' }">
    <p class="help">Links steht der aktuelle Text, rechts der Vorschlag aus dem Storymapping. Nur ausgewählte Felder werden übernommen; nichts wird ohne deine Bestätigung geändert.</p>
    <Message v-if="timing" :severity="timing.severity" :closable="false" style="margin-bottom: 8px">{{ timing.text }}</Message>
    <Message v-if="stale" severity="warn" :closable="false" style="margin-bottom: 8px">Das Storymapping wurde während der Anfrage geändert. Der Vorschlag beruht auf dem vorherigen Stand.</Message>
    <div class="plan-select-all">
      <Button label="Alle auswählen" text size="small" @click="emit('select-all', true)" />
      <Button label="Keine auswählen" text size="small" @click="emit('select-all', false)" />
    </div>
    <ul class="plan-changes">
      <li v-for="change in proposal" :key="change.index" class="plan-change" :class="{ off: !change.selected }">
        <label class="plan-change-head">
          <Checkbox :model-value="change.selected" binary :input-id="`plan-change-${change.index}`" @update:model-value="value => emit('select', change, value)" />
          <span>{{ change.label }}</span>
          <span v-if="change.tooLong" class="plan-too-long" :title="`Die längste Zelle dieser Spalte in der Vorlage hat ${change.max} Zeichen.`">länger als die Vorlage ({{ change.length }}/{{ change.max }} Zeichen)</span>
        </label>
        <div class="plan-change-columns">
          <div><span class="plan-change-tag">Bisher</span><p class="plan-old">{{ change.oldText || '–' }}</p></div>
          <div><span class="plan-change-tag">Vorschlag</span><p class="plan-new"><StoryText :text="change.newText" /></p></div>
        </div>
      </li>
    </ul>
    <template #footer>
      <Button label="Verwerfen" severity="secondary" outlined @click="emit('discard')" />
      <Button :label="`${proposal.filter(change => change.selected).length} übernehmen`" :disabled="!proposal.some(change => change.selected)" @click="emit('apply')" />
    </template>
  </Dialog>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.plan-select-all { display: flex; gap: 4px; margin-bottom: 8px; }
.plan-changes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.plan-change { padding: 12px; border: 1px solid var(--school-border, #dedede); border-radius: 4px; }
.plan-change.off { opacity: 0.55; }
.plan-too-long { margin-left: auto; padding: 2px 8px; border-radius: 4px; background: #fdecea; color: #a1261b; font-size: 12px; font-weight: 600; }
.plan-change-head { display: flex; align-items: center; gap: 8px; font-weight: 600; cursor: pointer; }
.plan-change-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 8px; }
.plan-change-tag { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #5f6470; }
.plan-old, .plan-new { margin: 4px 0 0; white-space: pre-line; }
.plan-old { color: #5f6470; }
.plan-new { padding: 6px 8px; border-left: 3px solid var(--school-primary, #441daf); background: #f0edf9; }
@media (max-width: 700px) { .plan-change-columns { grid-template-columns: 1fr; } }
</style>
