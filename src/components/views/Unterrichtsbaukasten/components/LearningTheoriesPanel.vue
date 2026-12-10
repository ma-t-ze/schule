<script setup>
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import Panel from 'primevue/panel'
import { learningTheoryDocuments } from '../learningTheories.js'

const selected = defineModel('selected', { type: Array, default: () => [] })
const emit = defineEmits(['open'])
</script>

<template>
  <section class="theories-area" aria-label="Lerntheorien für die Unterrichtsplanung">
    <Panel header="Lerntheorien" toggleable collapsed class="theories-panel">
      <p class="theories-intro">Lerntheorien für den Unterrichtsvorschlag auswählen. Der Name öffnet die Beschreibung.</p>
      <div class="theories-grid">
        <div v-for="document in learningTheoryDocuments" :key="document.id" class="theory-document">
          <div class="checkbox-row">
            <Checkbox v-model="selected" :input-id="`theory-${document.id}`" :value="document.id" :aria-label="`${document.name} bei der Planung verwenden`" />
            <Button v-if="document.summary" :label="document.name" text class="theory-trigger" @click="emit('open', document)" />
            <a v-else :href="document.href" target="_blank" rel="noopener noreferrer">{{ document.name }}</a>
          </div>
        </div>
      </div>
    </Panel>
    <p v-if="selected.length" class="theories-selection">{{ selected.length }} {{ selected.length === 1 ? 'Lerntheorie ausgewählt' : 'Lerntheorien ausgewählt' }}</p>
  </section>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.theories-area { margin: 0 0 28px; }
.theories-panel { border: 1px solid #d9e2d7; border-radius: 10px; background: #fff; overflow: hidden; }
.theories-panel :deep(.p-panel-header) { padding: 14px 18px; }
.theories-panel :deep(.p-panel-content) { padding: 0 18px 18px; }
.theories-intro { margin: 0 0 16px; color: #526166; font-size: 13px; line-height: 1.5; }
.theories-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 14px 24px; }
.theory-document + .theory-document { margin-top: 18px; }
.theories-grid .theory-document + .theory-document { margin-top: 0; }
.theories-selection { margin: 8px 2px 0; font-size: 13px; color: #526166; }
.theory-document a { font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; text-underline-offset: 3px; }
</style>
