<script setup>
// Raster des Boards: nur die animierten Buchstaben, höchstens perPage pro Seite.
// Spalten und Reihen passen sich der Fenstergröße an, damit alle Buchstaben einer Seite sichtbar sind.
// Bei mehreren Seiten wechseln sie automatisch; Pfeiltasten blättern von Hand.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { boardPages, BOARD_PAGE_SIZE } from '../letterBoard.js'
import { bestGrid } from './boardLayout.js'
import { fitViewBox } from '../svgMorph.js'
import { useMorphClock } from './morphClock.js'
import AnimatedLetter from './AnimatedLetter.vue'

const props = defineProps({
  entries: { type: Array, required: true },
  perPage: { type: Number, default: BOARD_PAGE_SIZE },
  pageSeconds: { type: Number, default: 12 }
})
const { t } = useMorphClock()
const page = ref(0)
const pageCount = computed(() => boardPages(props.entries, props.perPage))
// Jeder Buchstabe wird auf seine eigene Größe (mit Stachel) zugeschnitten, nicht auf den Export-Rahmen.
const visible = computed(() => props.entries.slice(page.value * props.perPage, (page.value + 1) * props.perPage).map(entry => ({ ...entry, viewBox: fitViewBox(entry.paths) || entry.viewBox })))
watch(pageCount, count => { if (page.value > count - 1) page.value = count - 1 })

// Seitenverhältnis der Buchstaben aus ihren viewBoxen (Mittelwert), sonst quadratisch
const aspect = computed(() => {
  const boxes = visible.value.map(entry => entry.viewBox).filter(Boolean)
  return boxes.length ? boxes.reduce((sum, box) => sum + box[2] / box[3], 0) / boxes.length : 1
})
const board = ref(null)
const area = ref({ width: 0, height: 0 })
const grid = computed(() => bestGrid(visible.value.length, area.value.width, area.value.height, aspect.value, 12))
let observer = null

let timer = 0
function restart() { clearInterval(timer); timer = setInterval(() => { if (pageCount.value > 1) page.value = (page.value + 1) % pageCount.value }, props.pageSeconds * 1000) }
function turn(step) { page.value = (page.value + step + pageCount.value) % pageCount.value; restart() }
function key(event) { if (event.key === 'ArrowRight') turn(1); if (event.key === 'ArrowLeft') turn(-1) }
onMounted(() => {
  restart(); window.addEventListener('keydown', key)
  observer = new ResizeObserver(([item]) => { area.value = { width: item.contentRect.width, height: item.contentRect.height } })
  observer.observe(board.value)
})
onBeforeUnmount(() => { clearInterval(timer); window.removeEventListener('keydown', key); observer?.disconnect() })
</script>

<template>
  <main ref="board" class="board" aria-label="Animierte Buchstaben" :style="{ gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))` }">
    <AnimatedLetter v-for="entry in visible" :key="entry.id" class="letter" :paths="entry.paths" :view-box="entry.viewBox" :t="t" />
  </main>
</template>

<style scoped>
.board { box-sizing: border-box; height: 100vh; height: 100dvh; display: grid; gap: 12px; padding: 4vmin; background: #fff; overflow: hidden; }
.letter { width: 100%; height: 100%; min-width: 0; min-height: 0; }
</style>
