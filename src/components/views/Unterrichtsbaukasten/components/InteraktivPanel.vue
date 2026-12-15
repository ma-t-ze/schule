<script setup>
// Sparte „Interaktiv“: zeigt nur die Demos, die diesem Unterrichtsentwurf zugeordnet sind.
// Die Zuordnung wird mit dem Entwurf gespeichert (v-model:assigned), wie beim Arbeitsauftrag.
import { computed, ref, watch } from 'vue'
import Panel from 'primevue/panel'
import Button from 'primevue/button'
import Select from 'primevue/select'
import { PhX } from '@phosphor-icons/vue'
import { interactiveDemos } from '../interactiveDemos.js'

const props = defineProps({ assigned: { type: Array, default: () => [] } })
const emit = defineEmits(['update:assigned'])
const demos = computed(() => interactiveDemos.filter(demo => props.assigned.includes(demo.url)))
const available = computed(() => interactiveDemos.filter(demo => !props.assigned.includes(demo.url)))
const activeUrl = ref('')
watch(demos, list => { if (!list.some(demo => demo.url === activeUrl.value)) activeUrl.value = list[0]?.url || '' }, { immediate: true })
const shown = computed(() => demos.value.find(demo => demo.url === activeUrl.value) || null)
const shownUrl = computed(() => shown.value ? new URL(shown.value.url, window.location.origin).toString() : '')

const toAdd = ref('')
function assign() {
  if (!toAdd.value) return
  activeUrl.value = toAdd.value
  emit('update:assigned', [...props.assigned, toAdd.value])
  toAdd.value = ''
}
function unassign(demo) {
  if (window.confirm(`„${demo.title}“ aus dieser Stunde entfernen?`)) emit('update:assigned', props.assigned.filter(url => url !== demo.url))
}

const demoKey = ref(0)
const copied = ref(false)
async function copyDemoLink() {
  try { await navigator.clipboard.writeText(shownUrl.value); copied.value = true; setTimeout(() => { copied.value = false }, 2000) } catch { copied.value = false }
}
</script>

<template>
  <Panel header="Interaktiv" toggleable collapsed style="margin-top: 8px">
    <div v-if="demos.length" class="demo-tabs" role="tablist" aria-label="Interaktive Demos dieser Stunde">
      <div v-for="demo in demos" :key="demo.url" class="demo-tab" :class="{ active: demo.url === activeUrl }">
        <button type="button" role="tab" class="demo-tab-label" :aria-selected="demo.url === activeUrl" @click="activeUrl = demo.url">{{ demo.title }}</button>
        <button type="button" class="demo-tab-delete" :aria-label="`${demo.title} aus dieser Stunde entfernen`" :title="`${demo.title} aus dieser Stunde entfernen`" @click="unassign(demo)"><PhX :size="14" weight="bold" /></button>
      </div>
    </div>
    <p v-else class="help">Dieser Stunde ist noch keine interaktive Demo zugeordnet.</p>
    <div v-if="available.length" class="interactive-links">
      <label for="interactive-add">Demo zuordnen</label>
      <Select v-model="toAdd" input-id="interactive-add" :options="available" option-label="title" option-value="url" placeholder="Interaktive Demo wählen" class="demo-select" />
      <Button label="Zuordnen" size="small" outlined :disabled="!toAdd" @click="assign" />
    </div>
    <template v-if="shown">
      <p class="help">{{ shown.description }}</p>
      <div class="interactive-links">
        <a :href="shownUrl" target="_blank" rel="noopener noreferrer">Demo öffnen ↗</a>
        <input class="demo-link" :value="shownUrl" readonly aria-label="Link zur Demo" @focus="$event.target.select()" />
        <Button :label="copied ? 'Kopiert ✓' : 'Link kopieren'" size="small" outlined @click="copyDemoLink" />
        <Button label="Neu abspielen" size="small" text @click="demoKey++" />
      </div>
      <div class="demo-frame" :style="{ aspectRatio: shown.ratio || '16 / 9', width: shown.width ? `min(100%, ${shown.width})` : null }">
        <iframe :key="`${shown.url}-${demoKey}`" :src="shown.url" :title="shown.title" loading="lazy" />
      </div>
    </template>
  </Panel>
</template>

<style scoped>
.help { margin: 12px 0 0; color: #526166; }
.help:first-child { margin-top: 0; }
.demo-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.demo-tab { display: flex; align-items: center; border: 1px solid #c9d3cb; border-radius: 6px; background: #f7f9f7; }
.demo-tab.active { border-color: var(--school-primary, #441daf); background: #fff; }
.demo-tab-label { padding: 6px 10px; border: 0; background: none; font: inherit; font-size: 14px; color: #202d32; cursor: pointer; }
.demo-tab.active .demo-tab-label { font-weight: 600; }
.demo-tab-delete { display: grid; place-items: center; width: 26px; height: 26px; margin-right: 4px; padding: 0; border: 0; border-radius: 4px; background: none; color: #a33333; cursor: pointer; }
.demo-tab-delete:hover { background: #f6e6e6; }
.interactive-links { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 12px; }
.demo-select { flex: 0 1 320px; }
.demo-link { flex: 1 1 260px; min-width: 0; padding: 6px 10px; border: 1px solid #c9d3cb; border-radius: 6px; font: inherit; font-size: 14px; color: #33433a; background: #f7f9f7; }
.demo-frame { width: min(100%, 820px); aspect-ratio: 16 / 9; margin-top: 16px; border: 1px solid #dce3dd; border-radius: 6px; overflow: hidden; }
.demo-frame iframe { display: block; width: 100%; height: 100%; border: 0; }
</style>
