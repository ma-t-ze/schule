<script setup>
// Liste der gespeicherten Unterrichtsentwürfe mit Status der STRATO-Synchronisierung.
import Button from 'primevue/button'
import Panel from 'primevue/panel'

defineProps({
  drafts: { type: Array, required: true },
  activeId: { type: String, default: '' },
  busy: { type: Boolean, default: false },
  syncLabel: { type: String, default: '' },
  syncError: { type: Boolean, default: false }
})
const emit = defineEmits(['open', 'delete', 'resync'])
</script>

<template>
  <Panel header="Vergangene Unterrichtsentwürfe" toggleable collapsed class="history-panel">
    <p v-if="syncLabel" class="help sync-status" :class="{ 'sync-error': syncError }" role="status">{{ syncLabel }}<Button v-if="syncError" label="Erneut abgleichen" text size="small" @click="emit('resync')" /></p>
    <p v-if="!drafts.length" class="help">Keine gespeicherten Unterrichtsentwürfe vorhanden.</p>
    <div class="history-list">
      <div v-for="record in drafts" :key="record.id" class="history-entry">
        <div><h3>{{ record.title }}</h3><p v-if="record.isExample" class="history-caption">Beispiel · Platzhalter</p><p v-else class="history-caption">Gespeicherter Unterrichtsentwurf</p></div>
        <div class="history-actions">
          <Button :label="activeId === record.id ? 'Geöffnet' : 'Öffnen'" :disabled="busy || activeId === record.id" outlined size="small" :aria-label="`${record.title} öffnen`" @click="emit('open', record)" />
          <Button label="Löschen" severity="danger" text size="small" :disabled="busy" :aria-label="`${record.title} löschen`" @click="emit('delete', record)" />
        </div>
      </div>
    </div>
  </Panel>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.sync-status { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }
.sync-error { color: #a1301f; }
.history-panel { margin-top: 20px; }
.history-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.history-list { display: grid; gap: 14px; }
.history-entry { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px; border: 1px solid #dce3d9; border-radius: 10px; }
.history-entry h3 { font-size: 16px; overflow-wrap: anywhere; }
.history-caption { margin: 6px 0 0; color: #526166; font-size: 12px; }
.history-entry :deep(.p-button) { flex-shrink: 0; }
</style>
