<script setup>
// Vorschau und PDF-Download eines GMT-Arbeitsblatts aus der gemeinsamen Layoutbeschreibung
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { INK, RULE, exportPdf } from './arbeitsblattLayout.js'

const props = defineProps({
  title: { type: String, required: true },
  details: { type: String, required: true },
  filename: { type: String, required: true },
  pages: { type: Array, required: true },
  // Optional: Seiten mit eingetragener Lösung; dann erscheint der Button „Lösung einblenden“
  solutionPages: { type: Array, default: null }
})
const showSolution = ref(false)
const shownPages = computed(() => (showSolution.value && props.solutionPages ? props.solutionPages : props.pages))
const container = ref(null)
const paper = ref(null)
const scale = ref(1)
const busy = ref(false)
const error = ref('')
let observer
onMounted(() => { observer = new ResizeObserver(() => { if (container.value && paper.value) scale.value = Math.min(1, container.value.clientWidth / paper.value.offsetWidth) }); if (container.value) observer.observe(container.value) })
onBeforeUnmount(() => observer?.disconnect())
async function downloadPdf() {
  if (busy.value) return
  busy.value = true; error.value = ''
  try { await exportPdf(shownPages.value, showSolution.value ? { title: `${props.title} – Lösung`, filename: props.filename.replace(/\.pdf$/i, '_Loesung.pdf') } : { title: props.title, filename: props.filename }) }
  catch (cause) { error.value = cause.message || 'Das Arbeitsblatt konnte nicht erstellt werden.' }
  finally { busy.value = false }
}
const weight = w => (w === 'bold' ? 500 : 400)
</script>
<template>
  <main class="worksheet-page">
    <RouterLink to="/unterricht-planen/arbeitsauftraege" class="back">← Arbeitsaufträge</RouterLink>
    <h1>{{ title }}</h1><p>{{ details }}</p>
    <button type="button" class="download" :disabled="busy" @click="downloadPdf">{{ busy ? 'PDF wird erstellt …' : 'PDF herunterladen' }}</button>
    <button v-if="solutionPages" type="button" class="solution" :aria-pressed="showSolution" @click="showSolution = !showSolution">{{ showSolution ? 'Lösung ausblenden' : 'Lösung einblenden' }}</button><p v-if="error" role="alert">{{ error }}</p>
    <div ref="container" class="paper-container">
      <div v-for="(items, index) in shownPages" :key="index" class="paper-frame" :style="{ height: `${1122.52 * scale}px` }"><article :ref="index === 0 ? el => paper = el : undefined" class="a4-paper" :style="{ transform: `scale(${scale})` }">
        <svg viewBox="0 0 210 297" role="img" :aria-label="`Arbeitsblatt ${title}${showSolution && solutionPages ? ' (Lösung)' : ''}, Seite ${index + 1} von ${shownPages.length}`" xmlns="http://www.w3.org/2000/svg" font-family="Jost, sans-serif">
          <template v-for="(item, i) in items" :key="i">
            <text v-if="item.t === 'text'" :x="item.x" :y="item.y" :font-size="item.s" :font-weight="weight(item.w)" :text-anchor="item.anchor" :fill="item.c || INK" :transform="item.angle ? `rotate(${-item.angle} ${item.x} ${item.y})` : undefined">{{ item.v }}</text>
            <text v-else-if="item.t === 'runs'" :x="item.x" :y="item.y" :font-size="item.s" :fill="INK"><tspan v-for="part in item.parts" :key="part.v" :dx="part.gap || 0" :font-weight="weight(part.w)">{{ part.v }}</tspan></text>
            <line v-else-if="item.t === 'line'" :x1="item.x1" :y1="item.y1" :x2="item.x2" :y2="item.y2" :stroke="item.c" :stroke-width="item.sw" />
            <rect v-else-if="item.t === 'rect'" :x="item.x" :y="item.y" :width="item.w" :height="item.h" :fill="item.fill" :stroke="item.stroke" :stroke-width="item.sw" />
            <polyline v-else-if="item.t === 'poly'" :points="item.points.map(point => point.join(',')).join(' ')" fill="none" :stroke="item.c || RULE" :stroke-width="item.sw" />
            <polygon v-else-if="item.t === 'shape'" :points="item.points.map(point => point.join(',')).join(' ')" :fill="item.fill" stroke="none" />
            <polygon v-else-if="item.t === 'tri'" :points="item.points.map(point => point.join(',')).join(' ')" :fill="RULE" />
            <circle v-else-if="item.t === 'dot'" :cx="item.x" :cy="item.y" :r="item.r" :fill="item.c || RULE" />
            <image v-else-if="item.t === 'image'" :href="item.href" :x="item.x" :y="item.y" :width="item.w" :height="item.h"><title v-if="item.alt">{{ item.alt }}</title></image>
          </template>
        </svg>
      </article></div>
    </div>
  </main>
</template>
<style scoped>
.worksheet-page { max-width: 1000px; margin: auto; padding: 28px; color: #222; font-family: Jost, sans-serif; }.back { color: #345b4b; }.worksheet-page h1 { font-size: 30px; font-weight: 500; }.download { display: inline-block; margin: 12px 0 20px; padding: 10px 16px; border: 0; border-radius: 6px; background: #20553a; color: white; font: inherit; cursor: pointer; }.solution { margin: 12px 0 20px 10px; padding: 9px 15px; border: 1px solid #20553a; border-radius: 6px; background: white; color: #20553a; font: inherit; cursor: pointer; }.solution[aria-pressed="true"] { background: #e8f1ec; }.paper-container { width: 100%; max-width: 210mm; }.paper-frame { position: relative; overflow: hidden; margin-bottom: 24px; }.a4-paper { width: 210mm; height: 297mm; background: white; box-shadow: 0 2px 18px #0002; transform-origin: top left; }.a4-paper svg { display: block; width: 100%; height: 100%; }
</style>
