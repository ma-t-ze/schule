<script setup>
// Upload-Seite für die Klasse: zwei SVG-Fassungen eines Buchstabens hochladen, testen und zum Board schicken.
import { computed, ref } from 'vue'
import { readSvgShapes, checkArtboard, prepareMorph, segmentsToPath } from '../svgMorph.js'
import { boardEndpoint, boardEntryPayload } from '../letterBoard.js'
import { useMorphClock } from './morphClock.js'
import AnimatedLetter from './AnimatedLetter.vue'
import './praesentation.css'

const slots = [
  { key: 'before', step: '1', title: 'Buchstabe vorher', hint: 'SVG-Datei, 300 × 300. Dein Buchstabe als Kontur, noch ohne Änderung.' },
  { key: 'after', step: '2', title: 'Buchstabe mit verschobenem Punkt', hint: 'SVG-Datei, 300 × 300. Derselbe Buchstabe mit verschobenen Ankerpunkten.' }
]
const files = ref({ before: null, after: null })
const error = ref('')
const sending = ref(false)
const sent = ref(false)
const sendMessage = ref('')
// Festes Tempo: eine Bewegung dauert 2 Sekunden
const { t, playing, toggle } = useMorphClock(2)

const morph = computed(() => {
  if (!files.value.before || !files.value.after) return null
  try { return prepareMorph(files.value.before.shape, files.value.after.shape) } catch (failure) { return { error: failure.message } }
})
const ready = computed(() => morph.value && !morph.value.error)
const preview = shape => ({ box: shape.viewBox?.join(' '), paths: shape.paths.map(path => ({ d: segmentsToPath(path.segments), fill: path.fill, fillRule: path.fillRule })) })

async function upload(event, key) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  error.value = ''
  try {
    // Nur SVG-Dateien (Endung .svg, Inhalt wird als SVG geprüft) mit einer Arbeitsfläche von 300 × 300
    if (!/\.svg$/i.test(file.name) || (file.type && file.type !== 'image/svg+xml')) throw new Error('Nur SVG-Dateien sind erlaubt.')
    if (file.size > 2 * 1024 * 1024) throw new Error('Die Datei ist zu groß. Höchstens 2 MB.')
    const shape = checkArtboard(readSvgShapes(await file.text()))
    files.value = { ...files.value, [key]: { name: file.name, shape } }
    sent.value = false; sendMessage.value = ''
  } catch (failure) { error.value = `${file.name}: ${failure.message}` }
}
function reset() { files.value = { before: null, after: null }; error.value = ''; sent.value = false; sendMessage.value = '' }

async function sendToBoard() {
  if (!ready.value || sending.value) return
  sending.value = true; sendMessage.value = ''
  try {
    const response = await fetch(boardEndpoint(), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'add', entry: boardEntryPayload('', morph.value) }), signal: AbortSignal.timeout(20_000) })
    const data = (response.headers.get('content-type') || '').includes('application/json') ? await response.json() : {}
    if (!response.ok) throw new Error(data.error || 'Das Board ist gerade nicht erreichbar.')
    sent.value = true
    sendMessage.value = 'Geschafft! Dein Buchstabe ist jetzt auf dem Board.'
  } catch (failure) { sendMessage.value = failure.name === 'TimeoutError' ? 'Das Board antwortet nicht. Versuche es gleich noch einmal.' : failure.message }
  finally { sending.value = false }
}
</script>

<template>
  <main class="praesentation-page">
    <div class="shell">
      <header>
        <p class="eyebrow">UPLOAD</p>
        <h1>Dein Buchstabe bewegt sich</h1>
        <p>Lade zwei SVG-Dateien hoch. Teste die Bewegung. Schicke sie dann zum Board.</p>
      </header>

      <section class="uploads" aria-label="SVG-Dateien hochladen">
        <article v-for="slot in slots" :key="slot.key" class="upload-card" :class="{ done: files[slot.key] }">
          <span class="step">{{ slot.step }}</span>
          <div class="upload-text">
            <h2>{{ slot.title }}</h2>
            <p>{{ slot.hint }}</p>
            <label class="button primary" :for="`svg-${slot.key}`">{{ files[slot.key] ? 'Andere Datei wählen' : 'SVG-Datei wählen' }}</label>
            <input :id="`svg-${slot.key}`" class="sr-only" type="file" accept=".svg" @change="event => upload(event, slot.key)">
            <p v-if="files[slot.key]" class="file-name">{{ files[slot.key].name }}</p>
          </div>
          <svg v-if="files[slot.key]" class="thumb" :viewBox="preview(files[slot.key].shape).box" role="img" :aria-label="slot.title">
            <path v-for="(path, index) in preview(files[slot.key].shape).paths" :key="index" :d="path.d" :fill="path.fill" :fill-rule="path.fillRule" />
          </svg>
        </article>
      </section>

      <p v-if="error || morph?.error" class="message" role="alert">{{ error || morph.error }}</p>

      <section class="stage" aria-label="Test der Animation">
        <AnimatedLetter v-if="ready" class="stage-letter" :paths="morph.paths" :view-box="morph.viewBox" :t="t" />
        <p v-else class="empty">Hier erscheint dein Buchstabe, sobald beide Dateien hochgeladen sind.</p>
      </section>
      <p v-if="ready && !morph.changed" class="message info" role="status">Beide Dateien sind gleich. Verschiebe in Figma einen Ankerpunkt und exportiere noch einmal.</p>

      <div class="controls">
        <button type="button" class="button primary" :disabled="!ready" @click="toggle">{{ playing ? 'Pause' : 'Abspielen' }}</button>
        <button type="button" class="button outline" :disabled="!files.before && !files.after" @click="reset">Neu beginnen</button>
      </div>

      <section v-if="ready && morph.changed" class="send-card">
        <div>
          <button type="button" class="button primary" :disabled="sending || sent" @click="sendToBoard">{{ sending ? 'Wird hochgeladen …' : sent ? 'Hochgeladen' : 'Zum Board hochladen' }}</button>
          <p v-if="sendMessage" class="message" :class="{ info: sent }" role="status">{{ sendMessage }}</p>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.stage-letter { width: min(100%, 640px); height: 46vh; }
.send-card { margin-top: 20px; }
</style>
