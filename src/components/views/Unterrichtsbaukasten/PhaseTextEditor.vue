<script setup>
// Kurzer Texteditor mit Fettschrift. Gespeichert wird Text mit **Fett**-Markierungen.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { PhListBullets, PhTextB } from '@phosphor-icons/vue'
import { boldToHtml, domToRuns, normalizeDomChars, parseBold, plainLength, runsToBold } from './richText.js'

const props = defineProps({
  modelValue: { type: String, default: '' },
  // Ohne Angabe gibt es keine Längenbegrenzung
  maxlength: { type: Number, default: Infinity },
  placeholder: { type: String, default: '' },
  label: { type: String, default: '' },
  // Präsentationsansicht: Text nur anzeigen
  readonly: Boolean
})
const emit = defineEmits(['update:modelValue'])

const editor = ref(null)
const focused = ref(false)
const boldActive = ref(false)
const length = computed(() => plainLength(props.modelValue))
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const shortcut = isMac ? '⌘B' : 'Strg+B'

// lastEmitted entspricht immer dem, was der Editor gerade zeigt.
// pending enthält eigene, noch nicht vom Baukasten bestätigte Werte in Sendereihenfolge.
let lastEmitted = null
const pending = []
let composing = false

function render(value) {
  if (!editor.value) return
  editor.value.innerHTML = boldToHtml(value)
  lastEmitted = value
  pending.length = 0
}
// Echos eigener Eingaben (auch verspätete, ältere) nie neu rendern, damit Cursor und Eingabe erhalten bleiben.
// Der Wert, den der Editor gerade zeigt, braucht nie ein Rendern; er bleibt als letzter Eintrag in pending.
// Ältere eigene Werte werden verbraucht, sobald ihr Echo eintrifft (der Kanal liefert in Sendereihenfolge).
watch(() => props.modelValue, raw => {
  const value = raw || ''
  if (value === lastEmitted) return
  const echo = pending.lastIndexOf(value, pending.length - 2)
  if (echo !== -1) { pending.splice(0, echo + 1); return }
  if (!composing) render(value)
})
onMounted(() => render(props.modelValue || ''))

function serialize() {
  if (composing) return
  normalizeInPlace()
  const runs = domToRuns(editor.value)
  const value = runsToBold(runs)
  // Sicherheitsnetz für Eingaben, die beforeinput nicht abfangen kann (Komposition, Autokorrektur)
  // Kürzen ist immer erlaubt, auch wenn ein vorhandener Text länger als die Grenze ist; abgelehnt wird nur Wachstum über die Grenze.
  const newLength = plainLength(value)
  if (newLength > props.maxlength && newLength > plainLength(lastEmitted ?? '')) { editor.value.innerHTML = boldToHtml(lastEmitted ?? ''); return }
  // Nur die Anzeige angleichen, ohne den Sendezustand zu ändern: leeres Feld für den Platzhalter,
  // und in seltenen Fällen (z. B. „**“ über zwei Textknoten) die Darstellung des gespeicherten Textes
  if (!value && editor.value.innerHTML) editor.value.innerHTML = ''
  else if (runs.map(run => run.text).join('') !== parseBold(value).map(run => run.text).join('')) editor.value.innerHTML = boldToHtml(value)
  if (value === lastEmitted) return
  lastEmitted = value
  pending.push(value)
  if (pending.length > 50) pending.shift()
  emit('update:modelValue', value)
}

// Ersetzt „*“ in Fettem und „`“ direkt in den Textknoten; Längen bleiben gleich, daher wird die Auswahl unverändert wiederhergestellt.
function normalizeInPlace() {
  const selection = window.getSelection()
  const saved = selection?.rangeCount && editor.value.contains(selection.anchorNode)
    ? [selection.anchorNode, selection.anchorOffset, selection.focusNode, selection.focusOffset]
    : null
  if (normalizeDomChars(editor.value) && saved) selection.setBaseAndExtent(...saved)
}
function selectedLength() {
  const selection = window.getSelection()
  if (!selection?.rangeCount || !editor.value.contains(selection.anchorNode)) return 0
  return selection.toString().length
}
function charsAroundCaret() {
  const selection = window.getSelection()
  if (!selection?.rangeCount) return ''
  const range = selection.getRangeAt(0)
  const before = range.startContainer.nodeType === 3 ? range.startContainer.nodeValue.slice(0, range.startOffset).slice(-1) : ''
  const after = range.endContainer.nodeType === 3 ? range.endContainer.nodeValue.slice(range.endOffset, range.endOffset + 1) : ''
  return before + after
}
function onBeforeInput(event) {
  const type = event.inputType || ''
  // Nur Fettschrift ist erlaubt
  if (type.startsWith('format') && type !== 'formatBold') { event.preventDefault(); return }
  if (type === 'insertFromPaste' || type === 'insertFromDrop' || type === 'insertCompositionText') return
  if (!type.startsWith('insert')) return
  const data = event.data ?? event.dataTransfer?.getData('text/plain') ?? ''
  // „**“ ist die Speichermarkierung und kann nicht als Text eingegeben werden
  if (data.includes('*') && (data.includes('**') || charsAroundCaret().includes('*'))) { event.preventDefault(); return }
  const added = type === 'insertText' || type === 'insertReplacementText' ? data.length : 1
  if (length.value - selectedLength() + added > props.maxlength) event.preventDefault()
}
function onKeydown(event) {
  // Enter, das eine IME-Eingabe abschließt, nicht abfangen
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === 'Enter') {
    event.preventDefault()
    const line = lineBeforeCaret()
    if (line.startsWith(BULLET)) {
      // Leerer Listenpunkt beendet die Liste, sonst beginnt die nächste Zeile mit einem Punkt
      if (line === BULLET && !selectedLength()) { for (let i = 0; i < BULLET.length; i++) document.execCommand('delete'); return }
      if (length.value - selectedLength() + 1 + BULLET.length <= props.maxlength) { document.execCommand('insertLineBreak'); document.execCommand('insertText', false, BULLET) }
      return
    }
    if (length.value - selectedLength() + 1 <= props.maxlength) document.execCommand('insertLineBreak')
    return
  }
  // „- “ am Zeilenanfang wird zum Listenpunkt
  if (event.key === ' ' && !selectedLength() && lineBeforeCaret() === '-') {
    event.preventDefault()
    document.execCommand('delete')
    document.execCommand('insertText', false, BULLET)
    return
  }
  const mod = (event.metaKey || event.ctrlKey) && !event.altKey
  if (mod && ['i', 'u'].includes(event.key.toLowerCase())) event.preventDefault()
  if (mod && event.key.toLowerCase() === 'b') { event.preventDefault(); toggleBold() }
}
function onCompositionEnd() {
  composing = false
  serialize()
}
// Zeilenweise einfügen, damit Zeilenumbrüche als <br> statt als <div> entstehen
function insertPlain(text) {
  const room = props.maxlength - length.value + selectedLength()
  const clean = text.replace(/\r\n?/g, '\n').replace(/\*{2,}/g, '*').slice(0, Math.max(0, room))
  clean.split('\n').forEach((line, index) => {
    if (index > 0) document.execCommand('insertLineBreak')
    if (line) document.execCommand('insertText', false, line)
  })
  serialize()
}
function onPaste(event) {
  event.preventDefault()
  insertPlain(event.clipboardData?.getData('text/plain') || '')
}

// Aufzählung: Zeilen beginnen mit „• “ (wird als normaler Text gespeichert)
const BULLET = '• '
// Text der aktuellen Zeile vor dem Cursor (Zeilenumbrüche sind <br>)
function lineBeforeCaret() {
  const selection = window.getSelection()
  if (!selection?.rangeCount || !editor.value?.contains(selection.anchorNode)) return ''
  const range = document.createRange()
  range.setStart(editor.value, 0)
  range.setEnd(selection.anchorNode, selection.anchorOffset)
  let textBefore = ''
  const walk = node => {
    if (node.nodeType === 3) textBefore += node.nodeValue
    else if (node.nodeName === 'BR') textBefore += '\n'
    else node.childNodes.forEach(walk)
  }
  range.cloneContents().childNodes.forEach(walk)
  return textBefore.slice(textBefore.lastIndexOf('\n') + 1)
}
// Listenpunkt am Anfang der aktuellen Zeile setzen oder entfernen
function toggleList() {
  if (document.activeElement !== editor.value) editor.value.focus()
  const selection = window.getSelection()
  if (!selection?.rangeCount) return
  selection.collapseToStart()
  const line = lineBeforeCaret()
  for (let i = 0; i < line.length; i++) selection.modify('move', 'backward', 'character')
  const rest = (() => { const range = document.createRange(); range.selectNodeContents(editor.value); range.setStart(selection.anchorNode, selection.anchorOffset); return range.toString() })()
  if (rest.startsWith(BULLET)) {
    for (let i = 0; i < BULLET.length; i++) document.execCommand('forwardDelete')
    for (let i = 0; i < line.length - BULLET.length; i++) selection.modify('move', 'forward', 'character')
  } else {
    document.execCommand('insertText', false, BULLET)
    for (let i = 0; i < line.length; i++) selection.modify('move', 'forward', 'character')
  }
  serialize()
}

function toggleBold() {
  if (document.activeElement !== editor.value) editor.value.focus()
  document.execCommand('styleWithCSS', false, false)
  document.execCommand('bold')
  updateBoldState()
  serialize()
}
function updateBoldState() {
  const selection = window.getSelection()
  boldActive.value = !!(selection?.rangeCount && editor.value?.contains(selection.anchorNode) && document.queryCommandState('bold'))
}
document.addEventListener('selectionchange', updateBoldState)
onBeforeUnmount(() => document.removeEventListener('selectionchange', updateBoldState))

defineExpose({ focus: () => nextTick(() => editor.value?.focus()) })
</script>

<template>
  <div class="phase-text-editor" :class="{ focused, readonly }">
    <div v-if="!readonly" class="toolbar" role="toolbar" :aria-label="`Formatierung für ${label}`">
      <button
        type="button"
        class="bold-button"
        :class="{ active: boldActive }"
        :aria-pressed="boldActive"
        :title="`Fett (${shortcut})`"
        aria-label="Fett"
        @mousedown.prevent
        @click="toggleBold"
      >
        <PhTextB :size="20" weight="bold" />
      </button>
      <button
        type="button"
        class="bold-button"
        title="Aufzählung (oder „- “ am Zeilenanfang)"
        aria-label="Aufzählungspunkt"
        @mousedown.prevent
        @click="toggleList"
      >
        <PhListBullets :size="20" weight="bold" />
      </button>
      <!-- Weitere Werkzeuge, z. B. Schriftgröße -->
      <slot name="toolbar" />
    </div>
    <div class="field">
      <div
        ref="editor"
        class="editable"
        :contenteditable="readonly ? 'false' : 'true'"
        :role="readonly ? undefined : 'textbox'"
        :aria-readonly="readonly || undefined"
        aria-multiline="true"
        aria-live="off"
        :aria-label="label"
        :data-placeholder="placeholder"
        spellcheck="true"
        @beforeinput="onBeforeInput"
        @input="serialize"
        @keydown="onKeydown"
        @compositionstart="composing = true"
        @compositionend="onCompositionEnd"
        @paste="onPaste"
        @drop.prevent
        @focus="focused = true; updateBoldState()"
        @blur="focused = false; boldActive = false"
      />
      <span v-if="Number.isFinite(maxlength)" class="counter" :class="{ over: length > maxlength }" aria-hidden="true">{{ length > maxlength ? `Zu lang – bitte kürzen: ${length}/${maxlength}` : `${length}/${maxlength}` }}</span>
    </div>
  </div>
</template>

<style scoped>
.phase-text-editor { flex: 1; display: flex; flex-direction: column; gap: 6px; min-height: 0; }
/* „B“ erst sichtbar, wenn im Text geklickt wurde; der Platz bleibt reserviert, damit nichts springt */
.toolbar { display: flex; justify-content: flex-end; gap: 4px; opacity: 0; pointer-events: none; transition: opacity 0.2s; }
.phase-text-editor.focused .toolbar, .toolbar:focus-within { opacity: 1; pointer-events: auto; }
.field { position: relative; flex: 1; display: flex; min-height: 0; }
.editable {
  flex: 1;
  min-height: 4.5em;
  padding: 6px 8px 24px;
  margin-left: -10px;
  border: 2px dashed transparent;
  border-radius: 4px;
  outline: 0;
  color: inherit;
  font-size: clamp(20px, 2.6vw, 34px);
  line-height: 1.35;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  cursor: text;
  transition: border-color 0.2s, background-color 0.2s;
}
.editable :deep(strong), .editable :deep(b) { font-weight: 800; }
.editable:hover { border-color: color-mix(in srgb, currentColor 35%, transparent); }
.readonly .editable, .readonly .editable:hover { border-color: transparent; cursor: default; }
.editable:focus { border-color: currentColor; background: color-mix(in srgb, currentColor 8%, transparent); }
.editable:empty::before { content: attr(data-placeholder); color: currentColor; opacity: 0.65; pointer-events: none; }
.bold-button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 4px;
  background: #ffffff2e;
  color: #fff;
  cursor: pointer;
}
.bold-button:hover { background: #ffffff4d; }
.bold-button.active { background: #fff; color: var(--color, #262626); }
.bold-button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.counter { position: absolute; right: 8px; bottom: 4px; font-size: 13px; opacity: 0; transition: opacity 0.2s; pointer-events: none; }
.phase-text-editor.focused .counter { opacity: 0.8; }
.phase-text-editor.focused .counter.over { opacity: 1; padding: 2px 8px; border-radius: 4px; background: #fff; color: var(--color, #262626); font-weight: 700; }
@media (prefers-reduced-motion: reduce) {
  .editable, .toolbar, .counter { transition: none; }
}
</style>
