<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { PhCheck, PhFigmaLogo, PhClock, PhArrowsIn, PhDeviceMobile, PhEye, PhPresentation, PhEyeSlash, PhPause, PhPlay } from '@phosphor-icons/vue'
import { useRoute } from 'vue-router'
import PhaseTextEditor from './PhaseTextEditor.vue'
import { isFigmaEmbed } from './presentationLink.js'

// Zwei Ansichten: Admin (Texte und Dauer bearbeitbar) und Präsentation (nur anzeigen und Timer bedienen)
const route = useRoute()
const presenting = computed(() => route.query.ansicht === 'praesentation')

// Deutlich unterscheidbare Phasenfarben, jeweils mit ausreichendem Kontrast zu weißer Schrift.
// Farbbogen über die Stunde: Anfang und Schluss hell, Mitte kräftig. ink = Schriftfarbe mit ausreichendem Kontrast.
const palette = [
  { bg: '#9ed2c6', ink: '#12332d' }, // Seegrün, hell
  { bg: '#2f8a7c', ink: '#ffffff' }, // Petrol
  { bg: '#2b4c8c', ink: '#ffffff' }, // Tiefblau, am kräftigsten
  { bg: '#b23a63', ink: '#ffffff' }, // Himbeere
  { bg: '#f3b784', ink: '#4a2a12' } // Aprikose, hell
]
const STORAGE_KEY = 'school-phase-overview-v1'
// Eigene Texte des Phasenscreens; sie werden nur hier gespeichert und ändern das Storymapping nicht.
const TEXTS_KEY = 'school-phase-overview-texts-v1'
const CURRENT_KEY = 'school-phase-overview-current-v1'

const state = ref({ draftId: '', phases: [] })
// { [draftId]: { [Phasennummer]: { heading?, label?, text? } } }
// label: eigener Text der kleinen Vorschau oben; ohne eigenen Text wird die Überschrift angezeigt.
const ownTexts = ref({})
// Anzeige: eigener Text des Phasenscreens, sonst der Text aus dem Storymapping
const phases = computed(() => (state.value.phases || []).map((item, index) => ({ ...item, ...ownTexts.value[state.value.draftId]?.[index] })))
const complete = computed(() => phases.value.length > 0 && phases.value.every(phase => phase.minutes > 0))
const current = ref(0)
const phase = computed(() => phases.value[current.value])
// Phasen werden über den Farbbogen verteilt: erste Phase hell, mittlere kräftig, letzte hell
const paletteOf = index => {
  const count = phases.value.length
  return palette[count > 1 ? Math.round((index * (palette.length - 1)) / (count - 1)) : 2]
}
const colorOf = index => paletteOf(index).bg
const inkOf = index => paletteOf(index).ink
const labelOf = item => item.label ?? item.heading
// Vorschaufeld nur so hoch wie sein Text (höchstens zwei Zeilen), damit darunter kein leerer Raum bleibt
const labelInput = ref(null)
function fitLabel() {
  const element = Array.isArray(labelInput.value) ? labelInput.value[0] : labelInput.value
  if (!element) return
  element.style.height = 'auto'
  // Rahmen mitrechnen (box-sizing: border-box)
  element.style.height = `${element.scrollHeight + element.offsetHeight - element.clientHeight}px`
}

let channel

// Handy-Erinnerung: rot mit Frage; nach dem Bestätigen kurz grün, danach nur noch das graue Symbol.
const phonesState = ref('open') // open | confirmed | done
let phonesTimer
function togglePhones() {
  clearTimeout(phonesTimer)
  if (phonesState.value === 'open') {
    phonesState.value = 'confirmed'
    phonesTimer = setTimeout(() => { phonesState.value = 'done' }, 1500)
  } else phonesState.value = 'open'
}

// Figma-Präsentation: bildschirmfüllend; nach dem ersten Öffnen bleibt der iframe geladen, damit Minimieren die Folienposition behält.
// Ohne eigenen Link aus dem Unterrichtsbaukasten bleibt die bisherige Präsentation.
const DEFAULT_PRESENTATION_URL = 'https://embed.figma.com/proto/NYB9Ik4q7y072VLaMjUBZ9/05_3TGG1_GMT_Gestaltgesetze?node-id=6241-437&scaling=contain&footer=false&hotspot-hints=false&device-frame=false&viewport-controls=false&embed-host=share'
// Zwei Ansichten mit demselben iframe: 'full' (ganzes Fenster) oder 'stage' (im großen Phasenfeld).
// Es wird nur die Position geändert, nicht der iframe verschoben, damit Figma nicht neu lädt.
const presentationUrl = computed(() => state.value.presentationUrl || DEFAULT_PRESENTATION_URL)
// Figma-Arbeitsfläche (Taste D) direkt im Bearbeitungsmodus in einem eigenen Tab öffnen;
// Figma erlaubt das Bearbeiten nicht im iframe. Derselbe Tab wird wiederverwendet.
const workspaceUrl = computed(() => state.value.workspaceUrl || '')
function openWorkspace() {
  if (workspaceUrl.value) window.open(workspaceUrl.value, 'unterricht-figma-arbeitsflaeche')
}
// Figmas Bedienleisten werden abgeschnitten; andere Seiten werden ganz gezeigt
const presentationIsFigma = computed(() => isFigmaEmbed(presentationUrl.value))
const presentationMode = ref(null)
const presentationOpen = computed(() => presentationMode.value !== null)
const presentationLoaded = ref(false)
const stagePresentationButton = ref(null)
const minimizeButton = ref(null)
const stageEl = ref(null)
const stageRect = ref(null)
let stageObserver
let openedFrom = null
function measureStage() {
  const rect = stageEl.value?.getBoundingClientRect()
  stageRect.value = rect ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height } : null
}
// Präsentation direkt im Vollbildmodus des Browsers öffnen (muss im Klick selbst angefordert werden)
const presentationEl = ref(null)
function openPresentation(mode = 'full', origin = stagePresentationButton) {
  openedFrom = origin
  presentationLoaded.value = true
  presentationMode.value = mode === 'stage' && stageEl.value ? 'stage' : 'full'
  if (presentationMode.value === 'full' && presentationEl.value) {
    const element = presentationEl.value
    element.style.display = ''
    const request = element.requestFullscreen?.() ?? element.webkitRequestFullscreen?.()
    // Ohne Vollbild-Erlaubnis bleibt die fensterfüllende Ansicht
    request?.catch?.(() => {})
  }
  if (presentationMode.value === 'stage') {
    measureStage()
    stageObserver?.disconnect()
    stageObserver = new ResizeObserver(measureStage)
    stageObserver.observe(stageEl.value)
  }
  nextTick(() => minimizeButton.value?.focus())
}
function minimizePresentation() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
  else if (document.webkitFullscreenElement) document.webkitExitFullscreen?.()
  presentationMode.value = null
  stageObserver?.disconnect()
  nextTick(() => openedFrom?.value?.focus())
}
// Vollbild per Esc oder Browser verlassen: Präsentation schließen
function onFullscreenChange() {
  if (!document.fullscreenElement && !document.webkitFullscreenElement && presentationMode.value === 'full') minimizePresentation()
}
function onViewportChange() { if (presentationMode.value === 'stage') measureStage() }
// Phasenwechsel kann die Lage des Phasenfelds verschieben
watch(current, () => { if (presentationMode.value === 'stage') nextTick(measureStage) })
// Rand, in dem die Phasenfarbe um die Präsentation sichtbar bleibt
const STAGE_INSET = 24
const presentationStyle = computed(() => presentationMode.value === 'stage' && stageRect.value
  ? (() => {
      // Bildfüllend über den Phasenspalten; der Rand zeigt die Farbe der aktuellen Phase
      const { top, left, width, height } = stageRect.value
      return { top: `${top}px`, left: `${left}px`, width: `${width}px`, height: `${height}px`, right: 'auto', bottom: 'auto', borderWidth: `${STAGE_INSET}px`, borderColor: colorOf(current.value) }
    })()
  : {})

// Stundenthema und Untertitel in der Kopfzeile: je Entwurf gespeichert wie die eigenen Texte
const topic = computed(() => ownTexts.value[state.value.draftId]?.topic || '')
const subtitle = computed(() => ownTexts.value[state.value.draftId]?.subtitle || '')
// Eingabefelder wachsen mit dem Text (keine Längen- oder Breitenbegrenzung)
const topicInput = ref(null)
const subtitleInput = ref(null)
function fitField(element) {
  if (!element) return
  element.style.height = 'auto'
  element.style.height = `${element.scrollHeight + element.offsetHeight - element.clientHeight}px`
}
function fitTopic() { fitField(topicInput.value); fitField(subtitleInput.value) }
watch([topic, subtitle], () => nextTick(fitTopic), { flush: 'post' })
function editTopic(value, key = 'topic') {
  const draft = state.value.draftId
  ownTexts.value = { ...ownTexts.value, [draft]: { ...ownTexts.value[draft], [key]: value } }
  try { localStorage.setItem(TEXTS_KEY, JSON.stringify(ownTexts.value)) } catch { /* Ohne Speicher nur für diese Sitzung. */ }
}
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
  // Vorschau und große Überschrift sind getrennt: Wird die Überschrift geändert, behält die Vorschau ihren bisherigen Text.
  if (type === 'heading' && forDraft[index].label === undefined) forDraft[index].label = labelOf(phases.value[index])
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
watch([current, phases], () => nextTick(fitLabel), { flush: 'post' })

function onKey(event) {
  if (presentationOpen.value && event.key === 'Escape') { minimizePresentation(); return }
  // Tastenkürzel: P öffnet die Präsentation, S schließt sie, D öffnet die Figma-Arbeitsfläche (nicht beim Tippen in Eingabefeldern)
  const plainKey = !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest?.('input, textarea, [contenteditable="true"]')
  if (plainKey && event.key.toLowerCase() === 's' && presentationOpen.value) { minimizePresentation(); event.preventDefault(); return }
  if (plainKey && event.key.toLowerCase() === 'd' && workspaceUrl.value) { openWorkspace(); event.preventDefault(); return }
  if (plainKey && event.key.toLowerCase() === 'p' && !presentationOpen.value && phases.value.length) { openPresentation('full', stagePresentationButton); event.preventDefault(); return }
  // Im ganzen Fenster steuern die Tasten nur die Präsentation; im Phasenfeld bleiben Phasen und Timer bedienbar.
  if (presentationMode.value === 'full') return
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
// Restzeit als Minuten:Sekunden, aufgerundet (die laufende Sekunde zählt noch)
const remainingClock = computed(() => {
  const seconds = Math.ceil(remainingMs.value / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
})
// Timer nur in Phase 2 und Phase 4 (Index 1 und 3), unabhängig von den Titeln
const TIMER_PHASES = [1, 3]
const hasTimer = computed(() => Boolean(phase.value) && TIMER_PHASES.includes(current.value))
// Textfeld in jeder Phase, direkt unter Titel und Zeit
const hasText = computed(() => Boolean(phase.value))
// Letzte Minute: dezente Warnung in der Timer-Kapsel
const lastMinute = computed(() => elapsed.value > 0 && remainingMs.value > 0 && remainingMs.value <= 60000)
const elapsedMinutes = computed(() => Math.min(phase.value?.minutes || 0, Math.floor(elapsed.value / 60000)))
function toggleTimer() {
  if (!phaseMs.value || !hasTimer.value) return
  if (running.value) { elapsedBefore.value = elapsed.value; running.value = false }
  else { startedAt.value = Date.now(); now.value = startedAt.value; running.value = true }
}
function resetTimer() { running.value = false; elapsedBefore.value = 0 }

// Zeitbalken am unteren Rand der aktiven Phase: wächst mit der Zeit und lässt sich verschieben.
// Ein laufender Timer läuft von der neuen Position weiter.
const dragging = ref(false)
function setElapsed(ms) {
  elapsedBefore.value = Math.max(0, Math.min(phaseMs.value, ms))
  if (running.value) { startedAt.value = Date.now(); now.value = startedAt.value }
}
function dragTo(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  if (rect.width) setElapsed(((event.clientX - rect.left) / rect.width) * phaseMs.value)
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
function onTrackKey(event) {
  const minute = 60000
  const steps = { ArrowRight: minute, ArrowUp: minute, ArrowLeft: -minute, ArrowDown: -minute }
  if (event.key in steps) setElapsed(elapsed.value + steps[event.key])
  else if (event.key === 'Home') setElapsed(0)
  else if (event.key === 'End') setElapsed(phaseMs.value)
  else return
  event.preventDefault()
}

// Zeitanzeige je Phase ein- und ausblenden; zu Beginn überall verborgen.
const timeVisibility = ref({})
const timeVisible = computed(() => timeVisibility.value[current.value] ?? false)
function toggleTimeVisible() { timeVisibility.value = { ...timeVisibility.value, [current.value]: !timeVisible.value } }
watch(() => state.value.draftId, () => { timeVisibility.value = {} })

// Schriftgröße des Phasentexts: ein Wert für alle Phasenübersichten (alle Entwürfe und Fenster)
const TEXT_SIZE_KEY = 'school-phase-overview-text-size-v1'
const TEXT_SIZES = [0.6, 0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2]
const readTextSize = value => (TEXT_SIZES.includes(Number(value)) ? Number(value) : 1)
const textSize = ref(1)
function changeTextSize(step) {
  const index = TEXT_SIZES.indexOf(textSize.value) + step
  if (index < 0 || index >= TEXT_SIZES.length) return
  textSize.value = TEXT_SIZES[index]
  try { localStorage.setItem(TEXT_SIZE_KEY, String(textSize.value)) } catch { /* Ohne Speicher nur für diese Sitzung. */ }
}

// Änderungen aus dem anderen Fenster (z. B. Admin-Ansicht) sofort übernehmen
function onStorage(event) {
  if (event.key === TEXT_SIZE_KEY) { textSize.value = readTextSize(event.newValue); return }
  if (event.key !== TEXTS_KEY) return
  try { ownTexts.value = JSON.parse(event.newValue) || {} } catch { /* Bisherige Texte behalten. */ }
}
onMounted(() => {
  // Seite als feste Bildschirmansicht: Scrollen des Dokuments sperren
  document.documentElement.style.overflow = 'hidden'
  document.addEventListener('fullscreenchange', onFullscreenChange)
  document.addEventListener('webkitfullscreenchange', onFullscreenChange)
  window.addEventListener('storage', onStorage)
  window.addEventListener('resize', fitLabel)
  window.addEventListener('resize', fitTopic)
  nextTick(fitTopic)
  window.addEventListener('resize', onViewportChange)
  window.addEventListener('scroll', onViewportChange, { passive: true })
  document.addEventListener('pointerdown', onOutsidePointer)
  try { state.value = JSON.parse(localStorage.getItem(STORAGE_KEY)) || state.value } catch { /* Leer starten. */ }
  try { ownTexts.value = JSON.parse(localStorage.getItem(TEXTS_KEY)) || {} } catch { /* Ohne eigene Texte starten. */ }
  try { textSize.value = readTextSize(localStorage.getItem(TEXT_SIZE_KEY)) } catch { /* Standardgröße. */ }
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
  document.documentElement.style.overflow = ''
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', onFullscreenChange)
  window.removeEventListener('storage', onStorage)
  window.removeEventListener('resize', fitLabel)
  window.removeEventListener('resize', fitTopic)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange)
  stageObserver?.disconnect()
  channel?.close()
  window.removeEventListener('keydown', onKey)
  clearInterval(ticker)
  document.removeEventListener('pointerdown', onOutsidePointer)
  cancelAnimationFrame(frameId)
  clearTimeout(phonesTimer)
})
</script>

<template>
  <main ref="rootEl" class="overview">
    <header class="top">
      <h1 class="sr-only">Phasenüberblick</h1>
      <!-- Stundenthema und Untertitel links, Handy-Erinnerung am rechten Rand -->
      <div class="heading-block">
        <p v-if="presenting" v-show="topic" class="lesson-topic">{{ topic }}</p>
        <textarea
          v-else
          ref="topicInput"
          class="lesson-topic lesson-topic-input"
          rows="1"
          :value="topic"
          placeholder="Stundenthema eingeben …"
          aria-label="Stundenthema"
          @input="editTopic($event.target.value); fitTopic()"
          @keydown.enter.prevent="$event.target.blur()"
        />
        <p v-if="presenting" v-show="subtitle" class="lesson-subtitle">{{ subtitle }}</p>
        <textarea
          v-else
          ref="subtitleInput"
          class="lesson-subtitle lesson-topic-input"
          rows="1"
          :value="subtitle"
          placeholder="Untertitel eingeben …"
          aria-label="Untertitel"
          @input="editTopic($event.target.value, 'subtitle'); fitTopic()"
          @keydown.enter.prevent="$event.target.blur()"
        />
      </div>
      <button
        type="button"
        class="phones"
        :class="phonesState"
        :aria-pressed="phonesState !== 'open'"
        :aria-label="phonesState === 'open' ? 'Alle Handys in der Garage? Bestätigen' : 'Handys sind in der Garage. Erinnerung wieder anzeigen'"
        :title="phonesState === 'open' ? 'Bestätigen' : 'Erinnerung wieder anzeigen'"
        @click="togglePhones"
      >
        <span class="icon-button phones-icon"><PhDeviceMobile :size="22" weight="bold" /></span>
        <span v-if="phonesState === 'open'" class="phones-question">Alle Handys in der Garage?</span>
      </button>
    </header>

    <p v-if="!phases.length" class="empty">Unterrichtsbaukasten öffnen und die Phasenübersicht von dort starten, um die Phasen anzuzeigen.</p>

    <template v-else>
      <!-- Fortschrittsleiste: erledigt · jetzt · kommt noch -->
      <nav ref="stageEl" class="timeline" aria-label="Ablauf der Unterrichtsphasen">
        <template v-for="(item, index) in phases" :key="index">
          <!-- Aktive Phase: Vorschautext direkt bearbeitbar, unabhängig von der großen Überschrift -->
          <div
            v-if="index === current"
            class="segment active"
            :style="{ '--color': colorOf(index), '--ink': inkOf(index), flex: `${complete ? item.minutes : 1} 1 0%` }"
            aria-current="step"
          >
            <span class="segment-top"><span class="segment-number">{{ index + 1 }}</span></span>
            <span v-if="presenting" class="segment-heading">{{ labelOf(item) }}</span>
            <textarea
              v-else
              class="segment-heading segment-input"
              ref="labelInput"
              rows="1"
              :value="labelOf(item)"
              :aria-label="`Vorschautext von Phase ${index + 1}`"
              title="Vorschautext bearbeiten"
              @input="edit(index, 'label', $event.target.value); fitLabel()"
              @keydown.enter.prevent="$event.target.blur()"
            />
            <span v-if="item.showTime && item.minutes" class="segment-time">{{ item.minutes }} Min.</span>
              <PhaseTextEditor
                v-if="hasText && (!presenting || phase.text)"
                :key="`${state.draftId}-${current}`"
                class="segment-text"
                :style="{ '--text-size': textSize }"
                :model-value="phase.text || ''"
                :label="`Text für Phase ${current + 1}`"
                :placeholder="presenting ? '' : 'Text für diese Phase eingeben …'"
                :readonly="presenting"
                @update:model-value="edit(current, 'text', $event)"
              >
                <template #toolbar>
                  <button type="button" class="text-size-button" :disabled="textSize === TEXT_SIZES[0]" title="Schrift kleiner (gilt für alle Phasenübersichten)" aria-label="Schrift kleiner" @mousedown.prevent @click="changeTextSize(-1)">A−</button>
                  <span class="text-size-value" aria-live="polite">{{ Math.round(textSize * 100) }} %</span>
                  <button type="button" class="text-size-button" :disabled="textSize === TEXT_SIZES[TEXT_SIZES.length - 1]" title="Schrift größer (gilt für alle Phasenübersichten)" aria-label="Schrift größer" @mousedown.prevent @click="changeTextSize(1)">A+</button>
                </template>
              </PhaseTextEditor>
            <!-- Unterer Bereich der aktiven Phase: Timer links, Dauer und Präsentation rechts -->
            <div class="segment-bottom">
                <!-- Timer-Kapsel direkt in der Phase, nur in Phase 2 und 4 -->
                <div
                  v-if="phase.minutes && hasTimer"
                  class="timer-capsule"
                  :class="{ running, 'last-minute': lastMinute && !timeUp, up: timeUp }"
                  role="group"
                  aria-label="Timer"
                >
                  <button
                    type="button"
                    class="capsule-button"
                    :aria-label="running ? 'Timer anhalten' : 'Timer starten'"
                    :title="running ? 'Anhalten (Leertaste)' : 'Starten (Leertaste)'"
                    @click="toggleTimer"
                  >
                    <PhPause v-if="running" :size="22" weight="fill" /><PhPlay v-else :size="22" weight="fill" />
                  </button>
                  <span v-if="timeVisible" class="capsule-time" aria-live="off">
                    <template v-if="timeUp">Zeit um</template>
                    <template v-else><span class="sr-only">noch </span>{{ remainingClock }}<small> Min.</small></template>
                  </span>
                  <button
                    type="button"
                    class="capsule-button"
                    :aria-pressed="timeVisible"
                    :aria-label="timeVisible ? 'Zeit ausblenden' : 'Zeit einblenden'"
                    :title="timeVisible ? 'Zeit ausblenden' : 'Zeit einblenden'"
                    @click="toggleTimeVisible"
                  >
                    <PhEye v-if="timeVisible" :size="20" weight="bold" /><PhEyeSlash v-else :size="20" weight="bold" />
                  </button>
                  <span v-if="elapsed > 0" class="capsule-progress" aria-hidden="true" />
                </div>
                <div class="tools"><!-- Dauer und Präsentation direkt in der aktiven Phase -->
                  <!-- Dauer hinter Uhr-Symbol -->
                  <div v-if="!presenting" ref="durationEl" class="duration">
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
                  <button
                    v-if="workspaceUrl"
                    type="button"
                    class="clock"
                    aria-label="Figma-Arbeitsfläche zum Bearbeiten in einem eigenen Tab öffnen"
                    title="Figma-Arbeitsfläche öffnen (D)"
                    @click="openWorkspace"
                  >
                    <PhFigmaLogo :size="22" weight="bold" />
                  </button>
                  <button
                    ref="stagePresentationButton"
                    type="button"
                    class="clock"
                    aria-label="Präsentation in dieser Phase öffnen"
                    title="Präsentation öffnen (P)"
                    @click="openPresentation('full', stagePresentationButton)"
                  >
                    <PhPresentation :size="22" weight="bold" />
                  </button>
                </div>
            </div>
            <div
              v-if="phase.minutes && hasTimer"
              class="time-track"
              :class="{ dragging, up: timeUp && !dragging }"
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
              @keydown="onTrackKey"
            ><span class="time-fill" /></div>
          </div>
          <button
            v-else
            type="button"
            class="segment"
            :class="{ done: index < current, upcoming: index > current }"
            :style="{ '--color': colorOf(index), '--ink': inkOf(index), flex: `${complete ? item.minutes : 1} 1 0%` }"
            :aria-label="`Phase ${index + 1}: ${labelOf(item)}${index < current ? ', erledigt' : ''}`"
            @click="go(index)"
          >
            <span class="segment-number">
              <PhCheck v-if="index < current" :size="20" weight="bold" />
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span class="segment-heading">{{ labelOf(item) }}</span>
            <span v-if="item.showTime && item.minutes" class="segment-time">{{ item.minutes }} Min.</span>
          </button>
        </template>
      </nav>

      <!-- Aktuelle Phase -->
      <p class="sr-only" aria-live="polite">{{ announcement }}</p>
    </template>

    <!-- Figma-Präsentation -->
    <div
      v-show="presentationOpen"
      ref="presentationEl"
      class="presentation"
      :class="{ 'in-stage': presentationMode === 'stage' }"
      :style="presentationStyle"
      role="dialog"
      :aria-modal="presentationMode === 'full'"
      aria-label="Präsentation"
    >
      <div class="presentation-bar" :style="{ background: colorOf(current) }">
        <button
          ref="minimizeButton"
          type="button"
          class="icon-button"
          aria-label="Präsentation minimieren"
          title="Präsentation schließen (S oder Esc)"
          @click="minimizePresentation"
        >
          <PhArrowsIn :size="22" weight="bold" />
        </button>
      </div>
      <!-- Figmas Vollbild-Symbol oben rechts und Seitenzähler unten mittig liegen außerhalb des sichtbaren Ausschnitts -->
      <div class="presentation-viewport"><iframe v-if="presentationLoaded" class="presentation-frame" :class="{ figma: presentationIsFigma }" :src="presentationUrl" title="Präsentation" allowfullscreen /></div>
    </div>
  </main>
</template>

<style scoped>
.overview, .overview * { box-sizing: border-box; }
.overview {
  --text: #262626;
  --muted: #5f6470;
  --border: #dedede;
  /* Genau eine Bildschirmhöhe, ohne Scrollen */
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: clamp(8px, 1.4vh, 14px);
  padding: clamp(16px, 3vw, 48px);
  padding-top: clamp(32px, 5vh, 64px);
  background: #f4f7f5;
  color: var(--text);
  font: 16px/1.45 system-ui, sans-serif;
}
button { font: inherit; cursor: pointer; }
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
button:disabled { cursor: default; }

/* Kopfzeile */
.top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; padding-bottom: 8px; }
.heading-block { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.top .phones { flex: none; margin-top: clamp(4px, 0.9vw, 12px); } /* mittig zur ersten Zeile des Stundenthemas */
.lesson-topic { margin: 0; color: #111; font-size: clamp(34px, 3.8vw, 52px); font-weight: 800; line-height: 1.15; letter-spacing: -0.02em; }
.lesson-subtitle { margin: 0; color: #333; font-size: clamp(26px, 2.8vw, 40px); font-weight: 500; line-height: 1.25; }
.lesson-topic-input { display: block; width: calc(100% + 8px); resize: none; overflow: hidden; padding: 2px 6px; margin-left: -8px; border: 2px dashed transparent; border-radius: 4px; background: transparent; font-family: inherit; outline: 0; }
.lesson-topic-input::placeholder { color: var(--muted); opacity: 0.6; }
.lesson-topic-input:hover { border-color: var(--border); }
.lesson-topic-input:focus { border-color: var(--muted); background: #fff; }
h1 { margin: 0; font-size: clamp(22px, 2.2vw, 30px); letter-spacing: -0.01em; }
.title { display: flex; align-items: center; gap: 12px; }
.icon-button { display: grid; place-items: center; width: 40px; height: 40px; border: 1px solid var(--border); border-radius: 50%; background: #fff; color: var(--text); transition: background-color 0.2s; }
.icon-button:hover { background: #eef1ef; }
.icon-button:focus-visible { outline: 3px solid var(--text); outline-offset: 2px; }

/* Handy-Erinnerung */
.phones { display: inline-flex; align-items: center; gap: 10px; padding: 0; border: 0; background: none; color: var(--text); font-weight: 700; }
.phones:focus-visible { outline: 3px solid var(--text); outline-offset: 2px; border-radius: 999px; }
.phones .phones-icon { transition: background-color 0.3s, border-color 0.3s, color 0.3s; }
.phones.open .phones-icon { border-color: #c62828; background: #c62828; color: #fff; }
.phones-question { font-size: clamp(22px, 2.2vw, 30px); letter-spacing: -0.01em; }
.phones.open .phones-question { color: #c62828; }
.phones.confirmed .phones-icon { border-color: #2e7d32; background: #2e7d32; color: #fff; }
.phones.done .phones-icon { color: #9aa0a6; }

/* Präsentation: füllt den ganzen Bildschirm, oben nur die Minimieren-Leiste */
.presentation { position: fixed; inset: 0; z-index: 100; display: flex; flex-direction: column; background: #1e1e1e; }
.presentation-bar { flex: none; display: flex; align-items: center; gap: 12px; padding: 6px 8px; transition: background-color 0.4s; }
.presentation.in-stage { box-sizing: border-box; border-style: solid; border-radius: 4px; overflow: hidden; z-index: 50; transition: border-color 0.4s; }
.presentation.in-stage .presentation-bar { justify-content: flex-end; }
.presentation-viewport { position: relative; flex: 1; min-height: 0; overflow: hidden; }
.presentation-frame { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }
.presentation-frame.figma { top: -48px; height: calc(100% + 104px); }
.empty { color: var(--muted); font-size: 18px; }

/* Fortschrittsleiste */
.timeline { flex: 1; min-height: 0; display: flex; align-items: stretch; gap: 6px; padding-top: 18px; } /* Platz für die nach oben versetzte aktive Phase */
.segment {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden; /* zu viel Inhalt wird abgeschnitten statt die Seite zu verlängern */
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  /* oben Platz für den Balken der aktiven Phase, in allen Spalten gleich für eine gemeinsame Kante */
  padding: 20px 12px 8px;
  border: 0;
  border-radius: 4px;
  background: var(--color);
  color: var(--ink);
  text-align: left;
  transition: background-color 0.4s, color 0.4s, box-shadow 0.4s, transform 0.4s;
}
/* Aktive Phase: ruhiges Leuchten außen und ein Stück nach oben versetzt */
.segment.active {
  z-index: 1;
  transform: translateY(-14px);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color) 35%, transparent), 0 0 28px 6px color-mix(in srgb, var(--color) 55%, transparent);
}
/* Schmaler Balken oben: gleiche Farbe, aber gesättigter (mehr Buntheit, kaum dunkler) */
.segment.active::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 8px; border-radius: 4px 4px 0 0; background: color-mix(in srgb, var(--color) 60%, #000); background: oklch(from var(--color) calc(l - 0.2) calc(c * 2.6) h); }
/* Vergangene Phasen: eigene Farbe, nur etwas heller, mit Häkchen */
.segment.done { background: color-mix(in srgb, var(--color) 75%, #fff); }
.segment:hover:not(.active) { filter: brightness(1.06); }
.segment:focus-visible { outline: 3px solid var(--text); outline-offset: 2px; }
.segment-number {
  flex: none;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  /* Nummernkreis: halbtransparent, in der aktiven Phase weiß mit farbiger Ziffer */
  background: color-mix(in srgb, var(--ink) 20%, transparent);
  color: var(--ink);
  font-weight: 800;
  font-size: 17px;
  transition: background-color 0.4s, color 0.4s;
}
.segment.active .segment-number { background: var(--ink); color: var(--color); }
.segment-time { display: block; margin-top: 4px; font-size: clamp(15px, 1.3vw, 20px); font-weight: 600; line-height: 1.2; opacity: 0.85; font-variant-numeric: tabular-nums; }
.segment-heading { min-width: 0; max-width: 100%; font-weight: 700; font-size: clamp(18px, 1.7vw, 26px); line-height: 1.2; overflow-wrap: anywhere; }
.segment-top { display: flex; align-items: center; gap: 10px; }
.segment-input { flex: none; line-height: 1.2; width: calc(100% + 12px); padding: 2px 6px; margin: -2px -6px; border: 2px dashed transparent; border-radius: 4px; background: transparent; color: inherit; font-family: inherit; resize: none; outline: 0; display: block; overflow: hidden; }
.segment-input:hover { border-color: color-mix(in srgb, var(--ink) 35%, transparent); }
.segment-input:focus { border-color: var(--ink); background: color-mix(in srgb, var(--ink) 8%, transparent); }
.segment.active:has(.time-track) { padding-bottom: 30px; }
/* Text direkt unter der Überschrift, linksbündig mit ihr; der Fett-Button liegt rechts darüber statt Platz zu belegen */
.segment-text { position: relative; flex: 0 1 auto; width: 100%; margin-top: 14px; }
.segment-text :deep(.toolbar) { position: absolute; right: 0; bottom: 100%; margin-bottom: 2px; z-index: 2; }
.segment-text :deep(.editable) { min-height: 2.6em; padding-top: 2px; padding-bottom: 8px; margin-left: -8px; font-size: calc(clamp(23px, 2.25vw, 34px) * var(--text-size, 1)); }
.text-size-button { display: grid; place-items: center; min-width: 38px; height: 38px; padding: 0 6px; border: 0; border-radius: 4px; background: #ffffff2e; color: #fff; font: inherit; font-weight: 800; font-size: 15px; cursor: pointer; }
.text-size-button:hover:not(:disabled) { background: #ffffff4d; }
.text-size-button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.text-size-button:disabled { opacity: .35; cursor: default; }
.text-size-value { align-self: center; min-width: 44px; color: #fff; text-align: center; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
.segment-text.readonly :deep(.editable) { margin-left: -10px; }
.time-track { position: absolute; left: 0; right: 0; bottom: 0; height: 18px; overflow: hidden; border-radius: 0 0 4px 4px; background: color-mix(in srgb, var(--ink) 20%, transparent); cursor: ew-resize; touch-action: none; outline: 0; }
.time-fill { position: absolute; inset: 0; background: var(--ink); transform: scaleX(var(--p, 0)); transform-origin: left; will-change: transform; }
.time-track:hover, .time-track.dragging { background: color-mix(in srgb, var(--ink) 30%, transparent); }
.time-track:focus-visible { outline: 3px solid var(--text); outline-offset: 2px; }
.time-track.up .time-fill { animation: pulse 1.2s ease-in-out infinite; }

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
  padding-top: clamp(10px, 1.5vw, 20px);
  border-radius: 4px;
  background: var(--color);
  color: #fff;
  transition: background-color 0.4s;
}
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
.stage-heading.static { margin: 0 0 0 -10px; border: 2px dashed transparent; overflow-wrap: anywhere; }
.stage-heading { padding: 4px 8px; margin-left: -10px; font-size: clamp(22px, 3.85vw, 50px) !important; font-weight: 800 !important; line-height: 1.1 !important; letter-spacing: -0.02em; }
.stage-header { display: flex; align-items: flex-start; gap: 16px; }
.stage-header .stage-heading { flex: 1; min-width: 0; }
.stage-footer { display: flex; justify-content: flex-end; align-items: center; margin-top: auto; }
.segment-bottom { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 8px; width: 100%; margin-top: auto; padding-top: 8px; }
.tools { display: flex; align-items: center; gap: 8px; margin-left: auto; }

/* Timer-Kapsel */
.timer-capsule {
  position: relative;
  flex: none;
  max-width: 100%;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ink) 18%, transparent);
  color: var(--ink);
  transition: background-color 0.3s, color 0.3s;
}
.capsule-button { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: transparent; color: inherit; transition: background-color 0.2s; }
.capsule-button:hover { background: color-mix(in srgb, var(--ink) 20%, transparent); }
.capsule-button:focus-visible { outline: 3px solid currentColor; outline-offset: -3px; }
.capsule-time { padding: 0 6px; font-size: clamp(26px, 3vw, 40px); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap; }
.capsule-time small { font-size: 0.5em; font-weight: 700; opacity: 0.85; }
.capsule-progress { position: absolute; left: 0; bottom: 0; width: 100%; height: 3px; background: currentColor; opacity: 0.7; transform: scaleX(var(--p, 0)); transform-origin: left; will-change: transform; }
.timer-capsule.last-minute { background: var(--ink); color: var(--color); }
.timer-capsule.last-minute .capsule-button:hover { background: color-mix(in srgb, var(--color) 12%, transparent); }
.timer-capsule.up .capsule-time { animation: pulse 1.2s ease-in-out infinite; }

@keyframes pulse { 50% { opacity: 0.45; } }
.duration { position: relative; }
.clock { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: color-mix(in srgb, var(--ink) 18%, transparent); color: var(--ink); transition: background-color 0.2s; }
.clock:hover, .clock.open { background: color-mix(in srgb, var(--ink) 30%, transparent); }
.clock:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
.duration-pop {
  position: absolute;
  right: 0;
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
.segment .duration-pop input { width: 72px; padding: 4px 6px; border: 1px solid var(--border); border-radius: 4px; background: #fff; color: var(--text); text-align: center; }
.segment .duration-pop input:hover, .segment .duration-pop input:focus { border-color: var(--color); background: #fff; }

@media (max-width: 700px) {
  .timeline { flex-wrap: wrap; }
  .segment { flex: 1 1 100% !important; flex-direction: row; align-items: center; }
  .timeline { padding-top: 0; }
  .segment.active { transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .overview * { transition: none !important; animation: none !important; }
}
</style>
