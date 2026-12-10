<script setup>
// Prompt-Zeile einer Planungsspalte: Status des lokalen Codex-Dienstes und Zugang zum Prompt.
import Button from 'primevue/button'
import Message from 'primevue/message'

defineProps({
  service: { type: String, required: true },
  stale: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false }
})
const emit = defineEmits(['check-service', 'open-prompt'])

const serviceLabels = { online: 'KI nur lokal verfügbar', ready: 'Lokaler Dienst bereit', checking: 'Verbindung wird geprüft …', missing: 'Codex nicht gefunden' }
</script>

<template>
  <div class="column-prompt"><div class="prompt-heading"><div class="prompt-status"><strong>Prompt</strong><span class="service-status" role="status">{{ serviceLabels[service] || 'Dienst nicht erreichbar' }}</span><Button v-if="service === 'missing' || service === 'offline'" label="Erneut prüfen" text size="small" @click="emit('check-service')" /></div><Button label="› Prompt öffnen" outlined size="small" aria-haspopup="dialog" :disabled="disabled" @click="emit('open-prompt')" /></div><Message v-if="stale" severity="warn" :closable="false">Die Vorgaben haben sich geändert. Bitte den Prompt prüfen.</Message></div>
</template>

<style scoped>
.column-prompt { margin: 20px 0 12px; }
.prompt-status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.prompt-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.service-status { font-size: 12px; color: #386146; }
</style>
