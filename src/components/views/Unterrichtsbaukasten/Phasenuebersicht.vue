<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { PhCaretLeft, PhCaretRight, PhCheck, PhClock, PhPause, PhPlay } from '@phosphor-icons/vue'
import PhaseTextEditor from './PhaseTextEditor.vue'

// Deutlich unterscheidbare Phasenfarben, jeweils mit ausreichendem Kontrast zu weißer Schrift.
const colors = ['#5b3fa8', '#1f7488', '#b5541f', '#3f7a4c', '#a83e63', '#3d5a96']
const HEADING_MAX = 60
const TEXT_MAX = 160
const STORAGE_KEY = 'school-phase-overview-v1'
// Eigene Texte des Phasenscreens; sie werden nur hier gespeichert und ändern das Storymapping nicht.
const TEXTS_KEY = 'school-phase-overview-texts-v1'
const CURRENT_KEY = 'school-phase-overview-current-v1'

const state = ref({ draftId: '', phases: [] })
// { [draftId]: { [Phasennummer]: { heading?, text? } } }
const ownTexts = ref({})
// Anzeige: eigener Text des Phasenscreens, sonst der Text aus dem Storymapping
const phases = computed(() => (state.value.phases || []).map((item, index) => ({ ...item, ...ownTexts.value[state.value.draftId]?.[index] })))
const complete = computed(() => phases.value.length > 0 && phases.value.every(phase => phase.minutes > 0))
const total = computed(() => phases.value.reduce((sum, phase) => sum + (phase.minutes || 0), 0))
const current = ref(0)
const phase = computed(() => phases.value[current.value])
const nextPhase = computed(() => phases.value[current.value + 1])
const colorOf = index => colors[index % colors.length]

let channel

function edit(index, type, value) {
  if (!phases.value[index]) return
  if (type === 'minutes') {
    // Die Dauer bleibt mit dem Unterrichtsbaukasten verbunden
    if (value !== '' && (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > 720)) return
    state.value.phases[index].minutes = value === '' ? null : Number(value)
    channel?.postMessage({ type, draftId: state.value.draftId, index, value })
    return
  }
  // Überschrift und Text nur im Phasenscreen speichern
  const draft = state.value.draftId
  const forDraft = { ...ownTexts.value[draft] }
  forDraft[index] = { ...forDraft[index], [type]: value }
  ownTexts.value = { ...ownTexts.value, [draft]: forDraft }
  try { localStorage.setItem(TEXTS_KEY, JSON.stringify(ownTexts.value)) } catch { /* Ohne Speicher nur für diese Sitzung. */ }
}

// Bildschirmleser nur beim Phasenwechsel informieren, nicht bei jeder Eingabe
const announcement = ref('')
watch(current, index => {
  const item = phases.value[index]
  if (item) announcement.value = `Phase ${index + 1} von ${phases.value.length}: ${item.heading}`
})

// Aktuelle Phase wechseln
function go(index) {
  if (index < 0 || index >= phases.value.length || index === current.value) return
  current.value = index
  resetTimer()
}
// Dauer-Eingabe: öffnet sich über dem Uhr-Symbol
const durationOpen = ref(false)
const durationEl = ref(null)
const durationInput = ref(null)
const durationButton = ref(null)
function openDuration() {
  durationOpen.value = true
  nextTick(() => { durationInput.value?.focus(); durationInput.value?.select() })
}
function closeDuration(returnFocus = false) {
  durationOpen.value = false
  if (returnFocus) nextTick(() => durationButton.value?.focus())
}
function onOutsidePointer(event) {
  if (durationOpen.value && !durationEl.value?.contains(event.target)) closeDuration()
}
watch(current, () => closeDuration())

function onKey(event) {
  if (event.target.closest?.('input, textarea, [contenteditable="true"], [role="slider"]')) return
  if (event.key === 'ArrowRight' || event.key === 'PageDown') { go(current.value + 1); event.preventDefault() }
  if (event.key === 'ArrowLeft' || event.key === 'PageUp') { go(current.value - 1); event.preventDefault() }
  // Leertaste startet und pausiert den Timer (auch über die meisten Presenter erreichbar)
  if (event.key === ' ' && !event.target.closest?.('button')) { toggleTimer(); event.preventDefault() }
}
watch(phases, list => { if (current.value > list.length - 1) current.value = Math.max(0, list.length - 1) })
watch([current, () => state.value.draftId], () => {
  try { localStorage.setItem(CURRENT_KEY, JSON.stringify({ draftId: state.value.draftId, index: current.value })) } catch { /* Ohne Speicher weiter. */ }
})

// Phasentimer: läuft nur auf Wunsch und wird beim Phasenwechsel zurückgesetzt.
const now = ref(Date.now())
const running = ref(false)
const startedAt = ref(0)
const elapsedBefore = ref(0)
let ticker
// Flüssige Bewegung: Position bei jedem Bildschirm-Frame als CSS-Variable setzen, ohne Vue neu rendern zu lassen
const rootEl = ref(null)
let frameId = 0
let lastP = -1
function frame() {
  const live = elapsedBefore.value + (running.value ? Date.now() - startedAt.value : 0)
  const p = phaseMs.value ? Math.min(1, live / phaseMs.value) : 0
  if (p !== lastP && rootEl.value) { rootEl.value.style.setProperty('--p', p); lastP = p }
  frameId = requestAnimationFrame(frame)
}
const elapsed = computed(() => elapsedBefore.value + (running.value ? now.value - startedAt.value : 0))
const phaseMs = computed(() => (phase.value?.minutes || 0) * 60000)
const remainingMs = computed(() => Math.max(0, phaseMs.value - elapsed.value))
const timeUp = computed(() => phaseMs.value > 0 && elapsed.value > 0 && remainingMs.value === 0)
// Minutenanzeige: Restzeit aufgerundet (die laufende Minute zählt noch), vergangene Zeit abgerundet
const remainingLabel = computed(() => `noch ${Math.ceil(remainingMs.value / 60000)} Min.`)
const elapsedMinutes = computed(() => Math.min(phase.value?.minutes || 0, Math.floor(elapsed.value / 60000)))
function toggleTimer() {
  if (!phaseMs.value) return
  if (running.value) { elapsedBefore.value = elapsed.value; running.value = false }
  else { startedAt.value = Date.now(); now.value = startedAt.value; running.value = true }
}
function resetTimer() { running.value = false; elapsedBefore.value = 0 }

// Zeitbalken verschieben: setzt die vergangene Zeit; ein laufender Timer läuft von dort weiter.
const stageEl = ref(null)
const dragging = ref(false)
function setElapsed(ms) {
  elapsedBefore.value = Math.max(0, Math.min(phaseMs.value, ms))
  if (running.value) { startedAt.value = Date.now(); now.value = startedAt.value }
}
function dragTo(event) {
  const rect = stageEl.value?.getBoundingClientRect()
  if (!rect?.width) return
  setElapsed(((event.clientX - rect.left) / rect.width) * phaseMs.value)
}
function startDrag(event) {
  if (!phaseMs.value || event.button > 0) return
  event.preventDefault()
  event.currentTarget.setPointerCapture?.(event.pointerId)
  dragging.value = true
  dragTo(event)
}
function moveDrag(event) { if (dragging.value) dragTo(event) }
function endDrag() { dragging.value = false }
function onBandKey(event) {
  const minute = 60000
  const steps = { ArrowRight: minute, ArrowUp: minute, ArrowLeft: -minute, ArrowDown: -minute }
  if (event.key in steps) setElapsed(elapsed.value + steps[event.key])
  else if (event.key === 'Home') setElapsed(0)
  else if (event.key === 'End') setElapsed(phaseMs.value)
  else return
  event.preventDefault()
}

onMounted(() => {
  document.addEventListener('pointerdown', onOutsidePointer)
  try { state.value = JSON.parse(localStorage.getItem(STORAGE_KEY)) || state.value } catch { /* Leer starten. */ }
  try { ownTexts.value = JSON.parse(localStorage.getItem(TEXTS_KEY)) || {} } catch { /* Ohne eigene Texte starten. */ }
  try {
    const saved = JSON.parse(localStorage.getItem(CURRENT_KEY))
    if (saved?.draftId === state.value.draftId && Number.isInteger(saved.index)) current.value = Math.min(saved.index, Math.max(0, phases.value.length - 1))
  } catch { /* Bei Phase 1 beginnen. */ }
  channel = new BroadcastChannel(STORAGE_KEY)
  channel.onmessage = event => {
    if (event.data?.type !== 'state') return
    const incoming = event.data
    if (incoming.draftId !== state.value.draftId) { current.value = 0; resetTimer() }
    state.value = incoming
  }
  channel.postMessage({ type: 'request' })
  window.addEventListener('keydown', onKey)
  ticker = setInterval(() => { if (running.value) now.value = Date.now() }, 500)
  frameId = requestAnimationFrame(frame)
})
onBeforeUnmount(() => {
  channel?.close()
  window.removeEventListener('keydown', onKey)
  clearInterval(ticker)
  document.removeEventListener('pointerdown', onOutsidePointer)
  cancelAnimationFrame(frameId)
})
</script>

<template>
  <main ref="rootEl" class="overview">
    <header class="top">
      <h1>Phasenüberblick</h1>
      <span class="total">{{ complete ? `${total} Min. Unterricht` : phases.length ? 'Dauer noch offen' : '' }}</span>
    </header>

    <p v-if="!phases.length" class="empty">Unterrichtsbaukasten öffnen und die Phasenübersicht von dort starten, um die Phasen anzuzeigen.</p>

    <template v-else>
      <!-- Fortschrittsleiste: erledigt · jetzt · kommt noch -->
      <nav class="timeline" aria-label="Ablauf der Unterrichtsphasen">
        <button
          v-for="(item, index) in phases"
          :key="index"
          type="button"
          class="segment"
          :class="{ done: index < current, active: index === current, upcoming: index > current }"
          :style="{ '--color': colorOf(index), flex: `${complete ? item.minutes : 1} 1 0%` }"
          :aria-current="index === current ? 'step' : undefined"
          :aria-label="`Phase ${index + 1}: ${item.heading}${index < current ? ', erledigt' : index === current ? ', aktuelle Phase' : ''}`"
          @click="go(index)"
        >
          <span v-if="index === current" class="now">Jetzt</span>
          <span class="segment-number">
            <PhCheck v-if="index < current" :size="18" weight="bold" />
            <template v-else>{{ index + 1 }}</template>
          </span>
          <span class="segment-heading">{{ item.heading }}</span>
          <span v-if="index === current && elapsed > 0" class="segment-progress" />
        </button>
      </nav>

      <!-- Aktuelle Phase -->
      <p class="sr-only" aria-live="polite">{{ announcement }}</p>
      <section
        ref="stageEl"
        class="stage"
        :style="{ '--color': colorOf(current) }"
        role="group"
        :aria-label="phase.minutes && elapsed ? `Phase ${current + 1}, ${elapsedMinutes} von ${phase.minutes} Minuten vergangen` : `Phase ${current + 1}`"
      >
        <template v-if="phase.minutes">
          <div class="time-track back" aria-hidden="true">
            <div class="time-band" :class="{ up: timeUp && !dragging, idle: !elapsed }" />
          </div>
          <div class="time-track front">
          <div
            class="time-handle"
            :class="{ dragging }"
            role="slider"
            tabindex="0"
            aria-label="Vergangene Zeit"
            :aria-valuemin="0"
            :aria-valuemax="phase.minutes"
            :aria-valuenow="elapsedMinutes"
            :aria-valuetext="`${elapsedMinutes} von ${phase.minutes} Minuten vergangen`"
            title="Ziehen, um die Zeit anzupassen"
            @pointerdown="startDrag"
            @pointermove="moveDrag"
            @pointerup="endDrag"
            @pointercancel="endDrag"
            @keydown="onBandKey"
          ><span class="time-grip" /></div>
          </div>
        </template>
        <div class="stage-meta">
          <span class="badge">Phase {{ current + 1 }} von {{ phases.length }}</span>
          <span v-if="phase.minutes" class="badge light">{{ phase.minutes }} Min.</span>
        </div>

        <input
          class="stage-heading"
          :value="phase.heading"
          :maxlength="HEADING_MAX"
          :aria-label="`Überschrift von Phase ${current + 1}`"
          @input="edit(current, 'heading', $event.target.value)"
        />

        <PhaseTextEditor
          :key="`${state.draftId}-${current}`"
          :model-value="phase.text || ''"
          :maxlength="TEXT_MAX"
          placeholder="Kurz beschreiben, was ihr in dieser Phase tut …"
          :label="`Arbeitsauftrag für Phase ${current + 1}`"
          @update:model-value="edit(current, 'text', $event)"
        />

        <div class="stage-footer">
          <div class="timer" :class="{ up: timeUp }">
            <template v-if="phase.minutes">
              <span class="time-block">
                <span class="time" aria-live="off">{{ timeUp ? 'Zeit um' : remainingLabel }}</span>
              </span>
              <button
                type="button"
                class="play"
                :aria-label="running ? 'Timer anhalten' : 'Timer starten'"
                :title="running ? 'Anhalten (Leertaste)' : 'Starten (Leertaste)'"
                @click="toggleTimer"
              >
                <PhPause v-if="running" :size="22" weight="fill" /><PhPlay v-else :size="22" weight="fill" />
              </button>
            </template>
            <!-- Dauer hinter Uhr-Symbol -->
            <div ref="durationEl" class="duration">
              <label v-if="durationOpen" class="duration-pop">
                Dauer
                <input
                  ref="durationInput"
                  type="number" min="1" max="720" step="1"
                  :value="phase.minutes ?? ''"
                  :aria-label="`Dauer für Phase ${current + 1} in Minuten`"
                  @input="edit(current, 'minutes', $event.target.value)"
                  @keydown.enter.prevent="closeDuration(true)"
                  @keydown.esc.prevent="closeDuration(true)"
                />
                Min.
              </label>
              <button
                ref="durationButton"
                type="button"
                class="clock"
                :class="{ open: durationOpen }"
                :aria-expanded="durationOpen"
                :aria-label="`Dauer festlegen${phase.minutes ? ` (${phase.minutes} Min.)` : ''}`"
                title="Dauer festlegen"
                @click="durationOpen ? closeDuration() : openDuration()"
              >
                <PhClock :size="22" weight="bold" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Steuerung und Ausblick -->
      <footer class="controls">
        <button type="button" class="nav" :disabled="current === 0" @click="go(current - 1)">
          <PhCaretLeft :size="20" weight="bold" /> Zurück
        </button>
        <button type="button" class="nav primary" :disabled="!nextPhase" :style="{ '--color': nextPhase ? colorOf(current + 1) : undefined }" @click="go(current + 1)">
          Weiter <PhCaretRight :size="20" weight="bold" />
        </button>
      </footer>
    </template>
  </main>
</template>

<style scoped>
.overview, .overview * { box-sizing: border-box; }
.overview {
  --text: #262626;
  --muted: #5f6470;
  --border: #dedede;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2.5vh, 28px);
  padding: clamp(16px, 3vw, 48px);
  background: #f4f7f5;
  color: var(--text);
  font: 16px/1.45 system-ui, sans-serif;
}
button { font: inherit; cursor: pointer; }
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
button:disabled { cursor: default; }

/* Kopfzeile */
.top { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; }
h1 { margin: 0; font-size: clamp(24px, 3vw, 36px); letter-spacing: -0.02em; }
.total { color: var(--muted); font-weight: 600; }
.empty { color: var(--muted); font-size: 18px; }

/* Fortschrittsleiste */
.timeline { display: flex; gap: 6px; padding-top: 22px; }
.segment {
  position: relative;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 0;
  border-radius: 4px;
  background: var(--color);
  color: #fff;
  text-align: left;
  transition: opacity 0.25s, transform 0.25s, box-shadow 0.25s;
}
.segment.done { opacity: 0.38; }
.segment.upcoming { opacity: 0.72; }
.segment.active { transform: translateY(-4px); box-shadow: 0 8px 18px color-mix(in srgb, var(--color) 45%, transparent); }
.segment:hover:not(.active) { opacity: 0.9; }
.segment:focus-visible { outline: 3px solid var(--text); outline-offset: 2px; }
.segment-number {
  flex: none;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #ffffff33;
  font-weight: 800;
}
.segment-heading { min-width: 0; font-weight: 650; font-size: 14px; line-height: 1.25; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.now {
  position: absolute;
  bottom: 100%;
  left: 0;
  margin-bottom: 6px;
  color: var(--color);
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.segment-progress { position: absolute; left: 0; bottom: 0; width: 100%; height: 4px; background: #fff; border-radius: 0 0 0 4px; transform: scaleX(var(--p, 0)); transform-origin: left; will-change: transform; }

/* Aktuelle Phase */
.stage {
  position: relative;
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: clamp(12px, 2vh, 24px);
  min-height: 0;
  padding: clamp(20px, 4vw, 56px);
  border-radius: 4px;
  background: var(--color);
  color: #fff;
  transition: background-color 0.4s;
}
.stage-meta { display: flex; flex-wrap: wrap; gap: 8px; }
.badge { padding: 4px 12px; border-radius: 999px; background: #fff; color: var(--color); font-weight: 800; font-size: 15px; transition: color 0.4s; }
.badge.light { background: #ffffff2e; color: #fff; }
.stage input {
  width: 100%;
  border: 2px dashed transparent;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  outline: 0;
  transition: border-color 0.2s, background-color 0.2s;
}
.stage input:hover { border-color: #ffffff55; }
.stage input:focus { border-color: #fff; background: #ffffff14; }
.stage-heading { padding: 4px 8px; margin-left: -10px; font-size: clamp(32px, 5.5vw, 72px) !important; font-weight: 800 !important; line-height: 1.1 !important; letter-spacing: -0.02em; }
.stage-footer { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
.timer { display: flex; align-items: center; gap: 8px; }
.time-block { display: flex; flex-direction: column; margin-right: 8px; }
.time { font-size: clamp(28px, 3.5vw, 44px); font-weight: 800; line-height: 1.1; font-variant-numeric: tabular-nums; }

/* Zeitbalken: senkrecht über die ganze Höhe, transparentes Weiß mit harten Kanten.
   Bewegt wird eine Spur über die volle Breite per transform (flüssig, ohne Layout-Neuberechnung). */
.stage > :not(.time-track) { position: relative; z-index: 1; }
.time-track {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transform: translate3d(calc(var(--p, 0) * 100%), 0, 0);
  will-change: transform;
}
.time-track.back { z-index: 0; }
.time-track.front { z-index: 2; }
.time-band {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: clamp(20px, 2vw, 32px);
  transform: translateX(-50%);
  background: #ffffff38;
  transition: opacity 0.3s;
}
.time-band.up { animation: pulse 1.2s ease-in-out infinite; }
.time-band.idle { opacity: 0.55; }
/* Greifbare Mitte des Balkens: schmal, damit Text daneben anklickbar bleibt */
.time-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 28px;
  transform: translateX(-50%);
  pointer-events: auto;
  cursor: ew-resize;
  touch-action: none;
  outline: 0;
}
.time-grip {
  position: absolute;
  left: 50%;
  bottom: 14px;
  width: 8px;
  height: 40px;
  transform: translateX(-50%);
  border-radius: 4px;
  background: #fff;
  opacity: 0.55;
  box-shadow: 0 1px 6px #0004;
  transition: opacity 0.2s, height 0.2s;
}
.time-handle:hover .time-grip, .time-handle.dragging .time-grip { opacity: 1; height: 56px; }
.time-handle:focus-visible .time-grip { opacity: 1; outline: 3px solid #fff; outline-offset: 3px; }
.timer.up .time { animation: pulse 1.2s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.45; } }
.duration { position: relative; }
.play { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: #ffffff2e; color: #fff; transition: background-color 0.2s; }
.play:hover { background: #ffffff4d; }
.play:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.clock { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: #ffffff2e; color: #fff; transition: background-color 0.2s; }
.clock:hover, .clock.open { background: #ffffff4d; }
.clock:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.duration-pop {
  position: absolute;
  left: 0;
  bottom: calc(100% + 8px);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 4px;
  background: #fff;
  color: var(--text);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 6px 20px #0003;
}
.stage .duration-pop input { width: 72px; padding: 4px 6px; border: 1px solid var(--border); border-radius: 4px; background: #fff; color: var(--text); text-align: center; }
.stage .duration-pop input:hover, .stage .duration-pop input:focus { border-color: var(--color); background: #fff; }

/* Steuerung */
.controls { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.nav {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: #fff;
  color: var(--text);
  font-weight: 650;
}
.nav:disabled { opacity: 0.4; }
.nav.primary { border-color: var(--color, #441daf); background: var(--color, #441daf); color: #fff; }
.nav:focus-visible { outline: 3px solid var(--text); outline-offset: 2px; }

@media (max-width: 700px) {
  .timeline { flex-wrap: wrap; }
  .segment { flex: 1 1 100% !important; }
  .segment.active { transform: none; }
  .now { position: static; margin: 0 0 0 auto; order: 3; color: #fff; }
  .timeline { padding-top: 0; }
  .controls { flex-wrap: wrap; }
}
@media (prefers-reduced-motion: reduce) {
  .overview * { transition: none !important; animation: none !important; }
}
</style>
