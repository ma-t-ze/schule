<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
const colors = ['#6750a4', '#277c91', '#d0713d', '#588063', '#b15172', '#546c9c']
const state = ref({ draftId: '', phases: [] })
const phases = computed(() => state.value.phases || [])
const complete = computed(() => phases.value.length > 0 && phases.value.every(phase => phase.minutes > 0))
const total = computed(() => phases.value.reduce((sum, phase) => sum + (phase.minutes || 0), 0))
let channel
function edit(index, type, value) {
  const phase = phases.value[index]
  if (type === 'minutes') {
    if (value !== '' && (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > 720)) return
    phase.minutes = value === '' ? null : Number(value)
  } else if (type === 'heading') phase.heading = value
  else phase.text = value
  channel.postMessage({ type, draftId: state.value.draftId, index, value })
}
onMounted(() => {
  try { state.value = JSON.parse(localStorage.getItem('school-phase-overview-v1')) || state.value } catch { /* Start empty. */ }
  channel = new BroadcastChannel('school-phase-overview-v1')
  channel.onmessage = event => { if (event.data?.type === 'state') state.value = event.data }
  channel.postMessage({ type: 'request' })
})
onBeforeUnmount(() => channel?.close())
</script>
<template>
  <main class="overview"><header><h1>Phasenübersicht</h1><div class="total">{{ complete ? `${total} Minuten gesamt` : 'Dauer noch nicht vollständig festgelegt' }}</div></header>
    <div class="timeline" aria-label="Zeitlicher Ablauf der Unterrichtsphasen">
      <div v-for="(phase, index) in phases" :key="index" class="segment" :style="{ background: colors[index % colors.length], flex: `${complete ? phase.minutes : 1} 1 0%` }">
        <textarea class="segment-heading" :value="phase.heading" :aria-label="`Überschrift von Phase ${index + 1}`" @input="edit(index, 'heading', $event.target.value)" />
        <span>{{ phase.minutes ? `${phase.minutes} Min.` : '–' }}</span>
      </div>
    </div>
    <p v-if="!complete" class="note">{{ phases.length ? 'Für eine maßstabsgetreue Darstellung bitte die Dauer aller Phasen festlegen.' : 'Unterrichtsbaukasten öffnen, um Phasen anzuzeigen.' }}</p>
    <div class="legend"><article v-for="(phase, index) in phases" :key="index" class="phase" :style="{ '--color': colors[index % colors.length] }">
      <div class="meta">Phase {{ index + 1 }}</div><h2>{{ phase.heading }}</h2>
      <textarea class="phase-text" :value="phase.text || ''" placeholder="Text eingeben" :aria-label="`Text für ${phase.heading}`" @input="edit(index, 'text', $event.target.value)" />
      <label class="duration">Dauer in Minuten<input type="number" min="1" max="720" step="1" :value="phase.minutes ?? ''" :aria-label="`Dauer für ${phase.heading} in Minuten`" @input="edit(index, 'minutes', $event.target.value)" /></label>
    </article></div>
  </main>
</template>
<style scoped>

.overview, .overview *{box-sizing:border-box}.overview{min-height:100vh;background:#f4f3ef;color:#20232b;font:16px/1.5 system-ui,sans-serif;padding:clamp(24px,4vw,64px)}header{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:36px}h1{margin:0;font-size:clamp(32px,5vw,64px);line-height:1.05;letter-spacing:-.04em}.total{font-size:18px;font-weight:700;color:#555b68}.timeline{display:flex;width:100%;height:clamp(260px,38vh,420px);overflow:hidden;border-radius:18px;box-shadow:0 10px 30px #2222}.segment{min-width:0;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(6px,1.5vw,20px);color:white;font-weight:750}.segment textarea{width:100%;min-width:0;flex:1;resize:none;border:0;outline:0;background:transparent;color:white;font:inherit;font-weight:500}.segment textarea::placeholder{color:#ffffffbf}.segment textarea:focus{outline:2px solid white}.segment .segment-heading{font-weight:750}.segment span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;margin-top:24px}.phase{background:white;border-radius:14px;padding:20px;border-top:6px solid var(--color);box-shadow:0 4px 20px #20232b0d}.meta{color:var(--color);font-weight:800;font-size:13px;text-transform:uppercase}.phase h2{font-size:19px;line-height:1.25;margin:14px 0 0}.phase-text{display:block;width:100%;min-height:110px;margin-top:12px;padding:8px;border:1px solid #aeb5bd;border-radius:6px;resize:vertical;font:inherit}.duration{display:flex;align-items:center;gap:8px;margin-top:16px;font-size:14px}.duration input{width:80px;padding:8px;border:1px solid #aeb5bd;border-radius:6px;font:inherit}.note{color:#686b76}@media(max-width:600px){header{display:block}.total{margin-top:16px}.legend{grid-template-columns:1fr}}

</style>
