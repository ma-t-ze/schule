<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { PhInfo } from '@phosphor-icons/vue'
import { dramaturgyInfo, dramaturgyExample } from './dramaturgy.js'
import { PhPencilSimple, PhTrash, PhDotsSixVertical } from '@phosphor-icons/vue'
import StoryText from './StoryText.vue'
const props = defineProps({ kind: String, text: String, number: String, minutes: Number, label: String, readonly: Boolean, dropActive: Boolean, dropPosition: String, dragging: Boolean, compact: Boolean, fixedHeading: String })
const displayText = computed(() => String(props.text || '').trim())
const plainText = computed(() => displayText.value.replace(/\*\*/g, ''))
const info = computed(() => dramaturgyInfo(plainText.value))
const example = computed(() => props.kind === 'task' ? dramaturgyExample(plainText.value) : '')
const infoOpen = ref(false)
const fullTextOpen = ref(false)
function showFullText(event) { if ((props.kind === 'subtask' || props.compact) && !event.target.closest('a, button')) fullTextOpen.value = true }
defineEmits(['edit', 'move', 'delete', 'drag-start', 'drag-end', 'drag-over', 'drop'])
</script>
<template>
  <article :class="[`${kind}-card`, 'story-card', { 'drop-active': dropActive, 'drop-before': dropPosition === 'before', 'drop-after': dropPosition === 'after', 'card-dragging': dragging, 'compact-card': compact }]" @dragover.prevent.stop="$emit('drag-over', $event)" @drop.stop.prevent="$emit('drop', $event)">
    <div class="card-header-shell"><div class="card-header-inner"><div class="card-toolbar" v-if="!readonly">
      <span class="drag-handle" draggable="true" role="img" :aria-label="`${label} ziehen`" :title="`${label} ziehen`" @dragstart.stop="$emit('drag-start', $event)" @dragend="$emit('drag-end')"><PhDotsSixVertical :size="17" /></span>
      <strong v-if="fixedHeading" class="fixed-card-heading">{{ fixedHeading }}</strong><span class="card-number" v-if="number">{{ number }}<template v-if="minutes"> · {{ minutes }} Min.</template></span><span v-else-if="!fixedHeading" class="card-toolbar-spacer"></span>
      <Button text rounded size="small" :aria-label="`${label} bearbeiten`" title="Text bearbeiten" @click="$emit('edit')"><PhPencilSimple :size="16" /></Button>
      <Button text rounded size="small" :aria-label="`${label} löschen`" title="Löschen" @click="$emit('delete')"><PhTrash :size="16" /></Button>
    </div>
    <strong v-if="readonly && fixedHeading" class="fixed-card-heading">{{ fixedHeading }}</strong><span class="card-number" v-if="readonly && number">{{ number }}<template v-if="minutes"> · {{ minutes }} Min.</template></span>
    <div class="card-content"><div class="card-text" :class="{ 'subtask-preview': (kind === 'subtask' || compact) }" :tabindex="(kind === 'subtask' || compact) ? 0 : undefined" :role="(kind === 'subtask' || compact) ? 'button' : undefined" :aria-label="(kind === 'subtask' || compact) ? `${label} vollständig anzeigen` : undefined" @click="showFullText" @keydown.enter.prevent="showFullText" @keydown.space.prevent="showFullText"><StoryText :text="displayText" /></div><Button v-if="info" text rounded size="small" :aria-label="`Information zu ${info.title}`" :title="`Information zu ${info.title}`" aria-haspopup="dialog" @click.stop="infoOpen = true"><PhInfo :size="20" /></Button></div>
    </div></div>
    <div v-if="example" class="story-example"><strong>Beispiel Farbmerkmale:</strong> {{ example }}
      <div v-if="['Exposition', 'Katastrophe / Lösung'].includes(info?.title)" class="swatches" role="img" aria-label="Fünf unterschiedliche Rottöne aus dem Einstieg">
        <span v-for="color in ['#872021', '#ff0000', '#f7a0a4', '#a65c5c', '#ad8282']" :key="color" :style="{ backgroundColor: color }"></span>
      </div>
      <div v-if="info?.title === 'Höhepunkt'" class="swatch-rows" role="img" aria-label="Oben eine Reihe von dunklem bis hellem Rot, unten eine Reihe von unbunt bis kräftig Rot">
        <div v-for="(row, index) in [['#510000', '#830000', '#ba0000', '#e00000', '#ff0000'], ['#808080', '#a15f5f', '#bf4040', '#e02020', '#ff0000']]" :key="index" class="swatches"><span v-for="color in row" :key="color" :style="{ backgroundColor: color }"></span></div>
      </div>
    </div>
    <Dialog v-if="kind === 'subtask' || compact" v-model:visible="fullTextOpen" :header="label || 'Subtask'" modal dismissable-mask :style="{ width: 'min(560px, calc(100vw - 32px))' }"><p class="full-card-text"><strong v-if="fixedHeading">{{ fixedHeading }}</strong><br v-if="fixedHeading && displayText" /><StoryText :text="displayText" /></p></Dialog>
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
.card-toolbar .drag-handle { cursor: grab; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; flex-shrink: 0; border-radius: 50%; user-select: none; -webkit-user-drag: element; }
.card-toolbar .drag-handle:hover { background: rgb(0 0 0 / .06); }
.card-toolbar .drag-handle:active { cursor: grabbing; }
.card-number { font-size: 14px; font-weight: 600; margin-right: auto; }
.fixed-card-heading { flex: 1 1 auto; font-size: 15px; line-height: 1.3; }.card-toolbar-spacer { flex: 1; }
.story-card { position: relative; }.card-dragging { opacity: .45; }.drop-before::before, .drop-after::after { content: ""; position: absolute; z-index: 8; background: #176f98; border-radius: 3px; pointer-events: none; }.subtask-card.drop-before::before, .subtask-card.drop-after::after { left: 0; right: 0; height: 4px; }.subtask-card.drop-before::before { top: -10px; }.subtask-card.drop-after::after { bottom: -10px; }.story-card:not(.subtask-card).drop-before::before, .story-card:not(.subtask-card).drop-after::after { top: 0; bottom: 0; width: 4px; }.story-card:not(.subtask-card).drop-before::before { left: -10px; }.story-card:not(.subtask-card).drop-after::after { right: -10px; }
.task-card .card-header-shell { min-height: var(--task-header-height, 0px); flex: none; }
.compact-card .card-header-shell { min-height: 0; }.task-card .card-header-inner { display: flow-root; }
.story-example { margin: 0; padding-top: 9px; border-top: 1px solid #5d9bbd; font-size: 14px; line-height: 1.5; }
.swatch-rows { margin-top: 10px; }
.swatches { display: flex; gap: 3px; margin-top: 6px; }
.swatches span { flex: 1; min-width: 0; height: 20px; }
.task-card .card-content { margin-bottom: 12px; }
.card-content { display: flex; align-items: flex-start; gap: 8px; }
.card-text { min-height: 28px; flex: 1; }.subtask-preview { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5; height: 8em; overflow: hidden; cursor: pointer; }.subtask-preview:focus-visible { outline: 2px solid #347449; outline-offset: 3px; }.full-card-text { margin: 0; line-height: 1.6; }
.card-content :deep(.p-button) { flex-shrink: 0; width: 32px; height: 32px; padding: 4px; color: #294b40; }
</style>
