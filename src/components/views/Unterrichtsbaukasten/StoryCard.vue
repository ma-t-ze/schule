<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { PhInfo } from '@phosphor-icons/vue'
import { dramaturgyInfo, dramaturgyExample } from './dramaturgy.js'
import { PhPencilSimple, PhTrash, PhDotsSixVertical, PhHandGrabbing } from '@phosphor-icons/vue'
import StoryText from './StoryText.vue'
const props = defineProps({ kind: String, text: String, number: String, minutes: Number, label: String, readonly: Boolean, dropActive: Boolean })
const displayText = computed(() => String(props.text || '').replace(/\*\*/g, '').trim())
const info = computed(() => dramaturgyInfo(displayText.value))
const example = computed(() => props.kind === 'task' ? dramaturgyExample(displayText.value) : '')
const infoOpen = ref(false)
defineEmits(['edit', 'move', 'delete', 'drag-start', 'drag-end', 'drop'])
</script>
<template>
  <article :class="[`${kind}-card`, 'story-card', { 'drop-active': dropActive }]" @dragover.prevent @drop.stop.prevent="$emit('drop', $event)">
    <div class="card-header-shell"><div class="card-header-inner"><div class="card-toolbar" v-if="!readonly">
      <Button text rounded size="small" class="drag-handle" draggable="true" :aria-label="`${label} ziehen`" :title="`${label} ziehen`" @dragstart.stop="$emit('drag-start', $event)" @dragend="$emit('drag-end')"><PhDotsSixVertical :size="17" /></Button>
      <span class="card-number" v-if="number">{{ number }}<template v-if="minutes"> · {{ minutes }} Min.</template></span><span v-else class="card-toolbar-spacer"></span>
      <Button text rounded size="small" :aria-label="`${label} bearbeiten`" title="Text bearbeiten" @click="$emit('edit')"><PhPencilSimple :size="16" /></Button>
      <Button text rounded size="small" :aria-label="`${label} verschieben`" title="Verschieben" @click="$emit('move')"><PhHandGrabbing :size="16" /></Button>
      <Button text rounded size="small" :aria-label="`${label} löschen`" title="Löschen" @click="$emit('delete')"><PhTrash :size="16" /></Button>
    </div>
    <span class="card-number" v-else-if="number">{{ number }}<template v-if="minutes"> · {{ minutes }} Min.</template></span>
    <div class="card-content"><div class="card-text"><StoryText :text="displayText" /></div><Button v-if="info" text rounded size="small" :aria-label="`Information zu ${info.title}`" :title="`Information zu ${info.title}`" aria-haspopup="dialog" @click.stop="infoOpen = true"><PhInfo :size="20" /></Button></div>
    </div></div>
    <div v-if="example" class="story-example"><strong>Beispiel Farbmerkmale:</strong> {{ example }}
      <div v-if="['Exposition', 'Katastrophe / Lösung'].includes(info?.title)" class="swatches" role="img" aria-label="Fünf unterschiedliche Rottöne aus dem Einstieg">
        <span v-for="color in ['#872021', '#ff0000', '#f7a0a4', '#a65c5c', '#ad8282']" :key="color" :style="{ backgroundColor: color }"></span>
      </div>
      <div v-if="info?.title === 'Höhepunkt'" class="swatch-rows" role="img" aria-label="Oben eine Reihe von dunklem bis hellem Rot, unten eine Reihe von unbunt bis kräftig Rot">
        <div v-for="(row, index) in [['#510000', '#830000', '#ba0000', '#e00000', '#ff0000'], ['#808080', '#a15f5f', '#bf4040', '#e02020', '#ff0000']]" :key="index" class="swatches"><span v-for="color in row" :key="color" :style="{ backgroundColor: color }"></span></div>
      </div>
    </div>
    <Dialog v-if="info" v-model:visible="infoOpen" :header="info.title" modal dismissable-mask :style="{ width: 'min(560px, calc(100vw - 32px))' }"><section v-for="section in info.sections" :key="section.heading"><h3>{{ section.heading }}</h3><ul><li v-for="item in section.items" :key="item.prefix"><strong>{{ item.prefix }} </strong>{{ item.text }}</li></ul></section></Dialog>
    <slot></slot>
  </article>
</template>
<style scoped>
.story-card { box-sizing: border-box; padding: 12px 14px 14px; margin: 0; font-size: 16px; line-height: 1.6; border-radius: 6px; border: 1px solid; min-width: 0; }
.activity-card { background: #a6cd7c; border-color: #739951; }
.task-card { display: flex; flex-direction: column; background: #8cc9e8; border-color: #5d9bbd; }
.subtask-card { background: #fff4b4; border-color: #d5c873; box-shadow: 1px 3px 0 #e6e6df; }
.card-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 1px; margin: -4px -6px 8px; color: #344438; }
.card-toolbar :deep(.p-button) { width: 28px; height: 28px; padding: 4px; color: inherit; flex-shrink: 0; }
.card-toolbar .drag-handle { cursor: grab; }
.card-toolbar .drag-handle:active { cursor: grabbing; }
.card-number { font-size: 14px; font-weight: 600; margin-right: auto; }
.card-toolbar-spacer { flex: 1; }
.drop-active { outline: 3px solid #347449; outline-offset: 2px; }
.task-card .card-header-shell { min-height: var(--task-header-height, 0px); flex: none; }
.task-card .card-header-inner { display: flow-root; }
.story-example { margin: 0; padding-top: 9px; border-top: 1px solid #5d9bbd; font-size: 14px; line-height: 1.5; }
.swatch-rows { margin-top: 10px; }
.swatches { display: flex; gap: 3px; margin-top: 6px; }
.swatches span { flex: 1; min-width: 0; height: 20px; }
.task-card .card-content { margin-bottom: 12px; }
.card-content { display: flex; align-items: flex-start; gap: 8px; }
.card-text { min-height: 28px; flex: 1; }
.card-content :deep(.p-button) { flex-shrink: 0; width: 32px; height: 32px; padding: 4px; color: #294b40; }
</style>
