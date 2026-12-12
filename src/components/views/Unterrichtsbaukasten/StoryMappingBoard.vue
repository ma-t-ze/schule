<script setup>
import { computed, ref, reactive, watch, nextTick, onBeforeUnmount } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import RadioButton from 'primevue/radiobutton'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import Panel from 'primevue/panel'
import Checkbox from 'primevue/checkbox'
import { entryTemplates } from './studio.js'
import { classes, learningArrangements } from './planning.js'
import StoryText from './StoryText.vue'
import StoryCard from './StoryCard.vue'
import { displayDramaturgyTask, dramaturgyInfo } from './dramaturgy.js'
import { applyStoryTiming, isTimingRow, timeForTask } from './storyTiming.js'
import { parseStoryMapping, storyMappingGrid, storyPhaseHeading, storyPhaseContent } from './storyMapping.js'
import { phaseDetails, serializeStoryMapping, changeStoryCard, addStoryCard, deleteStoryCard, moveStoryCard } from './storyMappingEditor.js'
const props = defineProps({ text: { type: String, default: '' }, expanded: Boolean, readonly: Boolean, history: { type: Array, default: null }, entryIds: { type: Array, default: () => [] }, entryGuidance: { type: String, default: '' }, taskGuidance: { type: Object, default: () => ({}) }, classIds: { type: Array, default: () => [] }, arrangement: { type: String, default: '' }, arrangementDescriptions: { type: Object, default: () => ({}) } })
const emit = defineEmits(['update:text', 'update:entryIds', 'update:entryGuidance', 'adjust-entry', 'update:taskGuidance', 'adjust-task', 'update:classIds', 'update:arrangement'])
const map = computed(() => parseStoryMapping(props.text))
const grid = computed(() => storyMappingGrid(map.value))
const exportBusy = ref(false)
const exportError = ref('')
async function exportPdf() {
  if (!map.value || exportBusy.value) return
  exportBusy.value = true; exportError.value = ''
  try { const { exportLessonStoryMapping } = await import('./exportLessonStoryMapping.js'); await exportLessonStoryMapping(map.value) }
  catch (error) { exportError.value = error.message || 'Das Storymapping konnte nicht exportiert werden.' }
  finally { exportBusy.value = false }
}
const timingTitles = ['Exposition', 'Steigende Handlung (Erarbeitung)', 'Höhepunkt', 'Sicherung', 'Katastrophe / Lösung']
function timingLabel(index) { return timingTitles[index] || `Phase ${index + 1}` }
function setPhaseMinutes(index, value) {
  const minutes = Number(value)
  if (value !== '' && (!Number.isInteger(minutes) || minutes < 1 || minutes > 720)) return false
  const slot = ownTaskSlots.value.filter(isActivityStart)[index]
  if (!slot || props.readonly) return false
  const next = structuredClone(map.value)
  const label = `Unterrichtsdauer · ${timingLabel(index)}`
  next.extraRows = next.extraRows.filter(row => row.label !== label)
  if (value !== '') next.extraRows.push({ label, values: [{ phase: next.phases[slot.phase].title, text: String(minutes) }] })
  commit(next)
  return true
}
function setPhaseText(index, value) {
  const slot = ownTaskSlots.value.filter(isActivityStart)[index]
  if (!slot || props.readonly) return false
  setOwnTask(slot, value, 'activity')
  return true
}
function setPhaseHeading(index, value) {
  const slot = ownTaskSlots.value.filter(isActivityStart)[index]
  if (!slot || props.readonly) return false
  const next = structuredClone(map.value)
  const label = `Phasenüberschrift · ${index + 1}`
  next.extraRows = next.extraRows.filter(row => row.label !== label)
  next.extraRows.push({ label, values: [{ phase: next.phases[slot.phase].title, text: JSON.stringify(value) }] })
  commit(next)
  return true
}
defineExpose({ exportPdf, setPhaseMinutes, setPhaseText, setPhaseHeading, phaseOverview: computed(() => ownTaskSlots.value.filter(isActivityStart).map(slot => {
  const heading = ['Exposition: Der Einstieg', 'Steigende Handlung: Erarbeitung', 'Höhep.: Erkenntnis vgl.', 'Festigung, Lernzielkontrolle', 'Abschluss & Ausblick'][activityOrdinal(slot)]
  const text = ownTaskText(slot, 'activity')
  const ordinal = activityOrdinal(slot)
  const stored = map.value.extraRows.find(row => row.label === `Unterrichtsdauer · ${timingLabel(ordinal)}`)?.values?.[0]?.text
  const minutes = Number(stored) > 0 ? Number(stored) : null
  let customHeading
  try { customHeading = JSON.parse(map.value.extraRows.find(row => row.label === `Phasenüberschrift · ${ordinal + 1}`)?.values?.[0]?.text) } catch { /* No custom heading. */ }
  return { heading: typeof customHeading === 'string' ? customHeading : (heading || `Phase ${ordinal + 1}`), text: text && text !== 'Aktivität' ? text : '', minutes }
})) })
const boardElement = ref(null)
const boardViewportWidth = ref(0)
const scrollPosition = ref(0)
const scrollMaximum = ref(0)
function updateScrollMetrics() {
  const board = boardElement.value
  if (!board) return
  boardViewportWidth.value = board.clientWidth
  scrollMaximum.value = Math.max(0, board.scrollWidth - board.clientWidth)
  scrollPosition.value = board.scrollLeft
}
function syncBoardScroll(event) { scrollPosition.value = event.currentTarget.scrollLeft }
function setBoardScroll(event) { if (boardElement.value) boardElement.value.scrollLeft = Number(event.target.value) }

const taskHeaderHeight = ref(0)
const exampleColumnWidth = ref(180)
let headerObserver
watch(grid, async () => {
  await nextTick()
  headerObserver?.disconnect()
  const headers = [...(boardElement.value?.querySelectorAll('.example-task-card .card-header-inner') || [])]
  const measure = () => {
    taskHeaderHeight.value = Math.max(0, ...headers.map(header => header.getBoundingClientRect().height))
    updateScrollMetrics()
    const exampleCard = boardElement.value?.querySelector('.example-task-card')
    if (exampleCard) exampleColumnWidth.value = Math.max(180, exampleCard.getBoundingClientRect().width)
  }
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    headerObserver = new ResizeObserver(measure)
    headers.forEach(header => headerObserver.observe(header))
    if (boardElement.value) headerObserver.observe(boardElement.value)
    const exampleCard = boardElement.value?.querySelector('.example-task-card')
    if (exampleCard) headerObserver.observe(exampleCard)
  }
}, { immediate: true, flush: 'post' })
onBeforeUnmount(() => headerObserver?.disconnect())
const timeline = computed(() => {
  const tasks = grid.value.phases.flatMap(phase => phase.tasks.map(task => ({ ...task, phase: storyPhaseHeading(phase.title), minutes: timeForTask(map.value, task.title) })))
  const widthTasks = grid.value.phases.flatMap(phase => phase.tasks.length ? phase.tasks : [null])
  const columns = widthTasks.map(() => 180)
  const total = columns.reduce((sum, width) => sum + width, 0) + Math.max(0, columns.length - 1) * 16
  const peakIndex = tasks.findIndex(task => dramaturgyInfo(task.title)?.title === 'Höhepunkt')
  const peak = peakIndex < 0 ? total * 0.6 : columns.slice(0, peakIndex).reduce((sum, width) => sum + width, 0) + peakIndex * 16 + columns[peakIndex] / 2
  return { columns, total, peak }
})
const activeEntry = ref(null)
const activeArrangement = ref(null)
const arrangementInfoOpen = ref(false)
function showArrangementInfo(name) { activeArrangement.value = name; arrangementInfoOpen.value = true }
const entryInfoOpen = ref(false)
const selectedClasses = computed({ get: () => props.classIds, set: value => emit('update:classIds', value) })
const selectedEntries = computed({ get: () => props.entryIds, set: value => emit('update:entryIds', value) })
function showEntryInfo(item) { activeEntry.value = item; entryInfoOpen.value = true }
const durationDialog = ref(false)
const durationMinutes = ref(null)
const durationError = ref('')
const visibleExtraRows = computed(() => (map.value?.extraRows || []).filter(row => !isTimingRow(row) && !row.label.startsWith('Phasenüberschrift · ') && !['Eigene Taskkarten', 'Eigene Aktivitätskarten', 'Eigene zusätzliche Subtasks', 'Eigene Spaltenstruktur'].includes(row.label)))
watch(() => props.text, () => {
  const timingRows = (map.value?.extraRows || []).filter(isTimingRow)
  if (timingRows.length !== 5) { durationMinutes.value = null; return }
  const values = timingRows.map(row => Number(row.values[0]?.text))
  durationMinutes.value = values.every(value => Number.isInteger(value) && value > 0) ? values.reduce((sum, value) => sum + value, 0) : null
}, { immediate: true })
function applyDuration() {
  if (props.readonly) return
  try { commit(applyStoryTiming(map.value, durationMinutes.value)); durationError.value = '' }
  catch (error) { durationError.value = error.message }
}


const fullscreen = ref(false)
const titleDialog = ref(false)
const editedTitle = ref('')
const titleSource = ref('')
const titleError = ref('')
function editTitle() {
  editedTitle.value = map.value.title
  titleSource.value = props.text
  titleError.value = ''
  titleDialog.value = true
}
function saveTitle() {
  if (props.text !== titleSource.value) { titleError.value = 'Der Entwurf wurde inzwischen geändert. Bitte öffne den Titel erneut.'; return }
  const title = editedTitle.value.trim().replace(/[\r\n]+/g, ' ')
  if (!title) { titleError.value = 'Bitte einen Titel eingeben.'; return }
  commit({ ...map.value, title })
  titleDialog.value = false
}
const localHistory = ref([])
const historyStack = computed(() => props.history || localHistory.value)
let expectedText = props.text
watch(() => props.text, text => { if (!props.history && text !== expectedText) localHistory.value = []; expectedText = text })
function forwardText(text) { expectedText = text; emit('update:text', text) }
function commit(next) {
  if (props.readonly) return
  const text = serializeStoryMapping(next)
  if (text === props.text) return
  historyStack.value.push(props.text)
  if (historyStack.value.length > 30) historyStack.value.shift()
  forwardText(text)
}
function undo() { if (!props.readonly && historyStack.value.length) forwardText(historyStack.value.pop()) }
function formatCardHeading(target, inputId) {
  const field = document.getElementById(inputId)
  const text = target.text || ''
  let start = field?.selectionStart ?? 0, end = field?.selectionEnd ?? 0
  if (start === end) { start = 0; const newline = text.indexOf('\n'); end = newline < 0 ? text.length : newline }
  if (start === end) { target.text = text + '**Überschrift**\n'; nextTick(() => field?.focus()); return }
  const selected = text.slice(start, end)
  target.text = text.slice(0, start) + (selected.startsWith('**') && selected.endsWith('**') ? selected.slice(2, -2) : `**${selected}**`) + text.slice(end)
  nextTick(() => field?.focus())
}
const ownTaskEditor = reactive({ open: false, mode: 'edit', index: 0, target: 0, text: '', kind: 'task' })
const extraSubtaskEditor = reactive({ open: false, phase: 0, task: 0, index: -1, text: '' })
const columnToDelete = ref(null)
const ownTaskDrag = ref(null)
function columnStructure(phaseIndex, source = map.value) {
  const phase = source.phases[phaseIndex]
  const count = Math.max(1, phase.tasks.length)
  const row = source.extraRows?.find(item => item.label === 'Eigene Spaltenstruktur')
  try {
    const saved = JSON.parse(row?.values.find(item => item.phase === phase.title)?.text || 'null')
    if (Array.isArray(saved) && saved.length && saved.every(item => Number.isInteger(item.activity))) return saved
  } catch { /* Older drafts have no explicit structure. */ }
  const length = Math.max(count, ownTasksForPhase(phaseIndex, source).length)
  return Array.from({ length }, (_, index) => ({ activity: Math.min(index, count - 1), original: index < phase.tasks.length ? index : null }))
}
const ownTaskSlots = computed(() => {
  let column = 1
  return grid.value.phases.flatMap(phase => columnStructure(phase.phaseIndex).map((item, task) => ({ phase: phase.phaseIndex, task, activity: item.activity, column: column++, original: item.original == null ? null : phase.tasks[item.original] || null })))
})
function activityGroup(slot) { return ownTaskSlots.value.filter(item => item.phase === slot.phase && item.activity === slot.activity) }
function isActivityStart(slot) { return activityGroup(slot)[0]?.column === slot.column }
function activityOrdinal(slot) { return ownTaskSlots.value.filter(item => isActivityStart(item) && item.column < slot.column).length }
function lowerTaskNumber(slot) { return `${activityOrdinal(slot) + 1}.${activityGroup(slot).findIndex(item => item.column === slot.column) + 1}` }
const lowerColumns = computed(() => ownTaskSlots.value.map(() => exampleColumnWidth.value))
watch(lowerColumns, async () => { await nextTick(); updateScrollMetrics() }, { flush: 'post' })
function setOwnRow(next, label, phase, data) {
  let row = next.extraRows.find(item => item.label === label)
  if (!row) { row = { label, values: [] }; next.extraRows.push(row) }
  let entry = row.values.find(item => item.phase === phase.title)
  if (!entry) { entry = { phase: phase.title, text: '' }; row.values.push(entry) }
  entry.text = JSON.stringify(data)
}
function changeColumn(slot, remove) {
  if (!slot || props.readonly || (remove && slot.original)) return
  const next = JSON.parse(JSON.stringify(map.value)), phase = next.phases[slot.phase]
  const structure = columnStructure(slot.phase).map(item => ({ ...item }))
  const at = remove ? slot.task : structure.reduce((last, item, index) => item.activity === slot.activity ? index : last, slot.task) + 1
  const entries = ownTasksForPhase(slot.phase).slice(), activities = ownTasksForPhase(slot.phase, map.value, 'activity').slice()
  while (entries.length < structure.length) entries.push('Task')
  while (activities.length < structure.length) activities.push('Aktivität')
  if (remove) { structure.splice(at, 1); entries.splice(at, 1); activities.splice(at, 1) }
  else { structure.splice(at, 0, { activity: slot.activity, original: null }); entries.splice(at, 0, 'Task'); activities.splice(at, 0, 'Aktivität') }
  setOwnRow(next, 'Eigene Spaltenstruktur', phase, structure)
  setOwnRow(next, 'Eigene Taskkarten', phase, entries)
  setOwnRow(next, 'Eigene Aktivitätskarten', phase, activities)
  const entry = next.extraRows.find(row => row.label === 'Eigene zusätzliche Subtasks')?.values.find(value => value.phase === phase.title)
  if (entry) {
    try { const values = JSON.parse(entry.text), shifted = {}; for (const [key, value] of Object.entries(values)) { const index = Number(key); if (!remove || index !== at) shifted[remove ? (index > at ? index - 1 : index) : (index >= at ? index + 1 : index)] = value } entry.text = JSON.stringify(shifted) } catch { /* Preserve unrelated data. */ }
  }
  commit(next); columnToDelete.value = null
}
function removeOwnColumn(slot) { changeColumn(slot, true) }
function addOwnColumn(slot) { changeColumn(slot, false) }

function extraSubtasks(slot) {
  const row = map.value.extraRows?.find(item => item.label === 'Eigene zusätzliche Subtasks')
  try { const values = JSON.parse(row?.values.find(item => item.phase === map.value.phases[slot.phase].title)?.text || '{}'); return Array.isArray(values[slot.task]) ? values[slot.task] : [] } catch { return [] }
}
function saveExtraSubtask() {
  if (!extraSubtaskEditor.text.trim()) return
  const next = JSON.parse(JSON.stringify(map.value)), phase = next.phases[extraSubtaskEditor.phase]
  let row = next.extraRows.find(item => item.label === 'Eigene zusätzliche Subtasks')
  if (!row) { row = { label: 'Eigene zusätzliche Subtasks', values: [] }; next.extraRows.push(row) }
  let entry = row.values.find(item => item.phase === phase.title)
  if (!entry) { entry = { phase: phase.title, text: '{}' }; row.values.push(entry) }
  let values; try { values = JSON.parse(entry.text) } catch { values = {} }
  const items = Array.isArray(values[extraSubtaskEditor.task]) ? values[extraSubtaskEditor.task] : []
  if (extraSubtaskEditor.index < 0) items.push(extraSubtaskEditor.text.trim()); else items[extraSubtaskEditor.index] = extraSubtaskEditor.text.trim()
  values[extraSubtaskEditor.task] = items; entry.text = JSON.stringify(values); commit(next); extraSubtaskEditor.open = false
}
function removeExtraSubtask(slot, index) {
  const next = JSON.parse(JSON.stringify(map.value)), row = next.extraRows.find(item => item.label === 'Eigene zusätzliche Subtasks')
  const entry = row?.values.find(item => item.phase === next.phases[slot.phase].title)
  if (!entry) return
  const values = JSON.parse(entry.text); values[slot.task].splice(index, 1); entry.text = JSON.stringify(values); commit(next)
}
function openExtraSubtask(slot, index = -1) { Object.assign(extraSubtaskEditor, { open: true, phase: slot.phase, task: slot.task, index, text: index < 0 ? '' : extraSubtasks(slot)[index] }) }

function ownTasksForPhase(phaseIndex, source = map.value, kind = 'task') {
  const phase = source.phases[phaseIndex]
  const value = source.extraRows?.find(row => row.label === (kind === 'activity' ? 'Eigene Aktivitätskarten' : 'Eigene Taskkarten'))?.values.find(item => item.phase === phase.title)?.text
  try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed : [] } catch { return [] }
}
function ownTaskText(slot, kind = 'task') { const value = ownTasksForPhase(slot.phase, map.value, kind)[slot.task]; return value === undefined ? (kind === 'activity' ? 'Aktivität' : 'Task') : value }
function saveOwnTaskValues(changes, kind = 'task') {
  const next = JSON.parse(JSON.stringify(map.value))
  applyOwnTaskValues(next, changes, kind)
  commit(next)
}
function applyOwnTaskValues(next, changes, kind = 'task') {
  const rowLabel = kind === 'activity' ? 'Eigene Aktivitätskarten' : 'Eigene Taskkarten'
  let row = next.extraRows.find(item => item.label === rowLabel)
  if (!row) { row = { label: rowLabel, values: [] }; next.extraRows.push(row) }
  for (const [phaseIndex, values] of Object.entries(changes)) {
    const title = next.phases[Number(phaseIndex)].title
    const entry = row.values.find(item => item.phase === title)
    if (entry) entry.text = JSON.stringify(values)
    else row.values.push({ phase: title, text: JSON.stringify(values) })
  }
}
// Subtasks einer Spalte im unteren Storymapping: bei Original-Tasks im Markdown, sonst als eigene zusätzliche Subtasks
function lowerSubtaskTexts(slot) {
  return slot.original ? (map.value.phases[slot.phase].tasks[slot.original.taskIndex]?.subtasks || []).slice() : extraSubtasks(slot).slice()
}
function writeLowerSubtasks(next, slot, items) {
  if (slot.original) { next.phases[slot.phase].tasks[slot.original.taskIndex].subtasks = items; return }
  const title = next.phases[slot.phase].title
  let row = next.extraRows.find(item => item.label === 'Eigene zusätzliche Subtasks')
  if (!row) { row = { label: 'Eigene zusätzliche Subtasks', values: [] }; next.extraRows.push(row) }
  let entry = row.values.find(item => item.phase === title)
  if (!entry) { entry = { phase: title, text: '{}' }; row.values.push(entry) }
  let values; try { values = JSON.parse(entry.text) } catch { values = {} }
  if (items.length) values[slot.task] = items; else delete values[slot.task]
  entry.text = JSON.stringify(values)
}
function moveLowerSubtask(source, target, after = false) {
  if (!source || !target || props.readonly) return
  const slots = ownTaskSlots.value, from = slots[source.slot], to = slots[target.slot]
  if (!from || !to) return
  const fromItems = lowerSubtaskTexts(from)
  const [moved] = fromItems.splice(source.sub, 1)
  if (moved === undefined) return
  const sameColumn = source.slot === target.slot
  const toItems = sameColumn ? fromItems : lowerSubtaskTexts(to)
  let at = target.sub == null ? toItems.length : target.sub + (after ? 1 : 0)
  if (sameColumn && target.sub != null && source.sub < at) at -= 1
  toItems.splice(at, 0, moved)
  const next = JSON.parse(JSON.stringify(map.value))
  writeLowerSubtasks(next, from, fromItems)
  if (!sameColumn) writeLowerSubtasks(next, to, toItems)
  commit(next)
}
function setOwnTask(slot, value, kind = 'task') { const values = ownTasksForPhase(slot.phase, map.value, kind).slice(); values[slot.task] = value; saveOwnTaskValues({ [slot.phase]: values }, kind) }
function openOwnTask(index, mode, kind = 'task') { const slot = ownTaskSlots.value[index]; Object.assign(ownTaskEditor, { open: true, mode, kind, index, target: index, text: kind === 'activity' && activityOrdinal(slot) < 5 && ownTaskText(slot, kind) === 'Aktivität' ? '' : (ownTaskText(slot, kind) || '') }) }
// Tasks wandern mit ihren Subtasks; swap = in eine leere Spalte legen
function moveOwnTask(from, to, after = false, kind = 'task', swap = false) {
  if (from == null || to == null || from === to || props.readonly) return
  const slots = ownTaskSlots.value
  if (!slots[from] || !slots[to]) return
  const order = slots.map((_, index) => index)
  if (swap) { order[from] = to; order[to] = from }
  else {
    const [moved] = order.splice(from, 1)
    const insertAt = to + (after ? 1 : 0) - (from < to + (after ? 1 : 0) ? 1 : 0)
    order.splice(insertAt, 0, moved)
  }
  const texts = slots.map(slot => ownTaskText(slot, kind))
  const subtasks = kind === 'task' ? slots.map(slot => lowerSubtaskTexts(slot)) : null
  const next = JSON.parse(JSON.stringify(map.value))
  const changes = {}
  slots.forEach((slot, index) => {
    if (!changes[slot.phase]) changes[slot.phase] = ownTasksForPhase(slot.phase, map.value, kind).slice()
    changes[slot.phase][slot.task] = texts[order[index]]
  })
  applyOwnTaskValues(next, changes, kind)
  if (subtasks) slots.forEach((slot, index) => { if (order[index] !== index) writeLowerSubtasks(next, slot, subtasks[order[index]]) })
  commit(next)
}
function saveOwnTask() {
  if (ownTaskEditor.mode === 'move') moveOwnTask(ownTaskEditor.index, Number(ownTaskEditor.target), false, ownTaskEditor.kind)
  else if (ownTaskEditor.text.trim()) setOwnTask(ownTaskSlots.value[ownTaskEditor.index], ownTaskEditor.text.trim(), ownTaskEditor.kind)
  else return
  ownTaskEditor.open = false
}

const editor = reactive({ open: false, mode: 'edit', kind: 'task', address: null, phase: 0, task: 0, position: 0, name: '', minutes: null, text: '', source: '', error: '' })
const kindOptions = computed(() => [
  { id: 'phase', label: 'Aktivität', disabled: false },
  { id: 'task', label: 'Task', disabled: !map.value?.phases.length },
  { id: 'subtask', label: 'Subtask', disabled: !map.value?.phases.some(phase => phase.tasks.length) }
])
const phaseOptions = computed(() => (map.value?.phases || []).map((phase, index) => ({ id: index, label: storyPhaseHeading(phase.title), disabled: editor.kind === 'subtask' && !phase.tasks.length })))
const taskOptions = computed(() => (grid.value.phases[editor.phase]?.tasks || []).map((task, index) => ({ id: index, label: `${task.displayNumber}. ${task.title.replace(/\*\*/g, '').slice(0, 75)}` })))
const positionOptions = computed(() => {
  if (!map.value) return []
  let count
  if (editor.kind === 'phase') count = map.value.phases.length - 1
  else if (editor.kind === 'task') count = (map.value.phases[editor.phase]?.tasks.length || 0) - (editor.address?.phase === editor.phase ? 1 : 0)
  else count = (map.value.phases[editor.phase]?.tasks[editor.task]?.subtasks.length || 0) - (editor.address?.phase === editor.phase && editor.address?.task === editor.task ? 1 : 0)
  return Array.from({ length: Math.max(0, count) + 1 }, (_, index) => ({ id: index, label: `Position ${index + 1}` }))
})
const editorTitle = computed(() => `${kindOptions.value.find(item => item.id === editor.kind)?.label || 'Karte'} ${editor.mode === 'add' ? 'hinzufügen' : editor.mode === 'move' ? 'verschieben' : 'bearbeiten'}`)
watch(() => editor.phase, () => { editor.task = 0; editor.position = 0 }, { flush: 'sync' })
watch(() => editor.task, () => { editor.position = 0 }, { flush: 'sync' })
watch(() => editor.kind, kind => {
  if (kind === 'subtask' && !map.value?.phases[editor.phase]?.tasks.length) editor.phase = map.value?.phases.findIndex(phase => phase.tasks.length) || 0
})
function openEditor(mode, address = { kind: map.value?.phases.length ? 'task' : 'phase', phase: 0 }) {
  if (props.readonly || !map.value) return
  const values = { open: true, mode, kind: address.kind, address: { ...address }, phase: address.phase || 0, task: address.task || 0, position: 0, name: '', minutes: null, text: '', source: props.text, error: '' }
  if (mode === 'add') values.name = 'Weitere Phase'
  else if (address.kind === 'phase') {
    const details = phaseDetails(map.value.phases[address.phase])
    Object.assign(values, details, { minutes: details.minutes ? Number(details.minutes.replace(',', '.')) : null })
  } else if (address.kind === 'task') values.text = grid.value.phases[address.phase].tasks[address.task].title
  else values.text = grid.value.phases[address.phase].tasks[address.task].subtasks[address.subtask].text
  Object.assign(editor, values)
}
function saveEditor() {
  if (props.text !== editor.source) { editor.error = 'Der Entwurf wurde inzwischen geändert. Bitte schließe dieses Fenster und öffne die Karte erneut.'; return }
  try {
    const address = { ...editor.address, kind: editor.kind, phase: editor.phase, task: editor.task }
    if (editor.mode === 'move') commit(moveStoryCard(map.value, editor.address, { phase: editor.phase, task: editor.task, position: editor.position }))
    else {
      if (editor.kind !== 'phase' && !editor.text.trim()) { editor.error = 'Bitte einen Kartentext eingeben.'; return }
      if (editor.kind === 'subtask' && !map.value.phases[editor.phase]?.tasks[editor.task]) { editor.error = 'Bitte zuerst einen Ziel-Task auswählen.'; return }
      const values = { text: editor.text, name: editor.name, minutes: editor.minutes }
      commit(editor.mode === 'add' ? addStoryCard(map.value, address, values) : changeStoryCard(map.value, editor.address, values))
    }
    editor.open = false
  } catch (cause) { editor.error = cause.message }
}
function remove(address) { if (!props.readonly) commit(deleteStoryCard(map.value, address)) }
const dragging = ref(null)
const dropPreview = ref(null)
function sameAddress(a, b) { return a && b && a.kind === b.kind && a.phase === b.phase && a.task === b.task && a.subtask === b.subtask && a.index === b.index && a.slot === b.slot && a.sub === b.sub }
const dropTargets = { 'own-task': ['own-task', 'own-task-empty'], 'lower-subtask': ['lower-subtask', 'lower-subtask-end'] }
function accepts(source, target) { return source && (dropTargets[source.kind] || [source.kind]).includes(target.kind) && !sameAddress(source, target) }
function previewDrag(event, target) {
  const source = dragging.value
  if (!accepts(source, target)) { dropPreview.value = null; event.dataTransfer.dropEffect = 'none'; return }
  const rect = event.currentTarget.getBoundingClientRect()
  const after = ['subtask', 'lower-subtask'].includes(target.kind) ? event.clientY > rect.top + rect.height / 2 : event.clientX > rect.left + rect.width / 2
  dropPreview.value = { ...target, after }
  event.dataTransfer.dropEffect = 'move'
}
function previewPosition(target) { return sameAddress(dropPreview.value, target) ? (dropPreview.value.after ? 'after' : 'before') : null }
function endDrag() { dragging.value = null; dropPreview.value = null; ownTaskDrag.value = null }
function dragAllowed(target) { return accepts(dragging.value, target) }
function dropLower(target) {
  const source = dragging.value, preview = dropPreview.value
  endDrag()
  if (!source || !preview || !sameAddress(preview, target) || source.source !== props.text) return
  if (source.kind === 'own-task') moveOwnTask(source.index, target.index, preview.after, 'task', target.kind === 'own-task-empty')
  else if (source.kind === 'lower-subtask') moveLowerSubtask(source, target, preview.after)
}

function startDrag(event, address) {
  if (props.readonly) return
  dragging.value = { ...address, source: props.text }
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('application/x-school-story-card', JSON.stringify(address))
  event.dataTransfer.setData('text/plain', 'Storymapping-Karte')
}
function dropCard(target) {
  const source = dragging.value
  const preview = dropPreview.value
  endDrag()
  if (!source || !preview || !sameAddress(preview, target) || source.kind !== target.kind || props.readonly || source.source !== props.text) return
  const after = preview.after ? 1 : 0
  let destination
  if (source.kind === 'phase') {
    destination = { position: target.phase + after - (source.phase < target.phase + after ? 1 : 0) }
  } else if (source.kind === 'task') {
    const targetIndex = target.kind === 'phase' ? map.value.phases[target.phase].tasks.length : target.task + after
    destination = { phase: target.phase, position: targetIndex - (source.phase === target.phase && source.task < targetIndex ? 1 : 0) }
  } else {
    if (target.kind === 'phase') return
    const targetIndex = target.kind === 'task' ? map.value.phases[target.phase].tasks[target.task].subtasks.length : target.subtask + after
    destination = { phase: target.phase, task: target.task, position: targetIndex - (source.phase === target.phase && source.task === target.task && source.subtask < targetIndex ? 1 : 0) }
  }
  commit(moveStoryCard(map.value, source, destination))
}
</script>
<template>
  <section v-if="map" class="story-mapping" aria-label="Unterricht als Storymapping">
    <header class="story-header"><div class="story-title-area"><div class="story-title-row"></div><p v-for="(line, index) in map.summary" :key="index"><StoryText :text="line" /></p></div></header>
    <div class="legend"><span class="legend-activity">Aktivität · Unterrichtsphase</span><span class="legend-task">Task · Aufgabe</span><span class="legend-subtask">Subtask · Handlungsschritt</span></div>
    <p v-if="exportError" class="editor-error" role="alert">{{ exportError }}</p>
    <h3 class="example-heading">Beispiel</h3>
    <p v-if="durationError" class="editor-error" role="alert">{{ durationError }}</p>
    <Dialog v-model:visible="durationDialog" header="Unterrichtsdauer" modal dismissable-mask :style="{ width: 'min(460px, calc(100vw - 32px))' }"><fieldset class="duration-choices"><legend>Dauer in Minuten</legend><div v-for="minutes in [45, 90, 135, 180]" :key="minutes" class="duration-choice"><RadioButton v-model="durationMinutes" :input-id="`story-duration-${minutes}`" name="story-duration" :value="minutes" /><label :for="`story-duration-${minutes}`">{{ minutes }} Minuten</label></div></fieldset><template #footer><Button label="Fertig" @click="durationDialog = false" /></template></Dialog>
    <div v-if="grid.columnCount" ref="boardElement" class="board-scroll" @scroll="syncBoardScroll" :style="{ '--task-header-height': `${taskHeaderHeight}px` }" tabindex="0" role="region" aria-label="Storymapping von links nach rechts">
      <div class="phase-track" :style="{ gridTemplateColumns: timeline.columns.map(width => `minmax(${width}px, ${width}fr)`).join(' '), minWidth: `${timeline.total}px` }">
        <section v-for="phase in grid.phases" :key="phase.id" class="story-phase">
          <div class="phase-heading-cell" :style="{ gridColumn: `${phase.start} / span ${phase.span}`, gridRow: 1 }"><h4 class="phase-label">{{ storyPhaseHeading(phase.title) }}</h4></div>
          <StoryCard kind="activity" :text="storyPhaseContent(phase.title) || storyPhaseHeading(phase.title)" :label="`Aktivität ${phase.phaseIndex + 1}`" :readonly="readonly" :style="{ gridColumn: `${phase.start} / span ${phase.span}`, gridRow: 2 }" @edit="openEditor('edit', { kind: 'phase', phase: phase.phaseIndex })" @move="openEditor('move', { kind: 'phase', phase: phase.phaseIndex })" @delete="remove({ kind: 'phase', phase: phase.phaseIndex })" @drag-start="startDrag($event, { kind: 'phase', phase: phase.phaseIndex })" :drop-position="previewPosition({ kind: 'phase', phase: phase.phaseIndex })" :dragging="sameAddress(dragging, { kind: 'phase', phase: phase.phaseIndex })" @drag-over="previewDrag($event, { kind: 'phase', phase: phase.phaseIndex })" @drag-end="endDrag" @drop="dropCard({ kind: 'phase', phase: phase.phaseIndex })" />
          <div v-if="!phase.tasks.length" class="empty-task" :style="{ gridColumn: phase.start, gridRow: 3 }"><Button v-if="!readonly" label="Task hinzufügen" text @click="openEditor('add', { kind: 'task', phase: phase.phaseIndex })" /></div>
          <div class="task-track"><section v-for="task in phase.tasks" :key="task.id" class="story-task">
            <StoryCard class="example-task-card" kind="task" :text="displayDramaturgyTask(task.title)" :number="task.displayNumber" :minutes="timeForTask(map, task.title)" :label="`Task ${task.displayNumber}`" :readonly="readonly" :style="{ gridColumn: task.column, gridRow: 3 }" @edit="openEditor('edit', { kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" @move="openEditor('move', { kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" @delete="remove({ kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" @drag-start="startDrag($event, { kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" :drop-position="previewPosition({ kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" :dragging="sameAddress(dragging, { kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" @drag-over="previewDrag($event, { kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" @drag-end="endDrag" @drop="dropCard({ kind: 'task', phase: phase.phaseIndex, task: task.taskIndex })" />
            <div v-if="dramaturgyInfo(task.title)?.title === 'Exposition'" class="entry-selection" :style="{ gridColumn: task.column, gridRow: 4 }">
              <Panel header="Einstieg" toggleable collapsed>
                <div v-for="item in entryTemplates" :key="item.id" class="entry-option"><Checkbox v-model="selectedEntries" :input-id="`story-entry-${item.id}`" :value="item.id" :disabled="readonly" /><Button :label="item.label" text class="entry-info" aria-haspopup="dialog" @click="showEntryInfo(item)" /></div>
              </Panel>
              <p class="entry-caption">{{ entryTemplates.filter(item => selectedEntries.includes(item.id)).map(item => item.label).join(', ') || 'Einstieg frei vorschlagen lassen' }}</p>

            </div>
            <div v-if="dramaturgyInfo(task.title)?.title === 'Steigende Handlung (Erarbeitung)'" class="entry-selection" :style="{ gridColumn: `${task.column} / ${phase.start + phase.span}`, gridRow: 4 }">
              <Panel header="Lehr-Lern-Arrangement" toggleable collapsed>
                <div v-for="(name, index) in learningArrangements" :key="name" class="entry-option"><Checkbox :input-id="`story-arrangement-${index}`" :model-value="arrangement === name" binary :disabled="readonly" :aria-label="`${name} auswählen`" @update:model-value="selected => emit('update:arrangement', selected ? name : '')" /><Button :label="name" text class="entry-info" aria-haspopup="dialog" @click="showArrangementInfo(name)" /></div>
              </Panel>
              <p class="entry-caption">{{ arrangement || 'Noch kein Arrangement ausgewählt' }}</p>

            </div>

          </section></div>
        </section>
        <div class="timeline-curve" role="img" aria-label="Spannungsbogen mit Höhepunkt bei der Erkenntnis">
          <svg :viewBox="`0 0 ${timeline.total} 240`" preserveAspectRatio="none" aria-hidden="true">
            <path :d="`M 0 230 C ${timeline.peak * 0.42} 230, ${timeline.peak * 0.72} 12, ${timeline.peak} 12 C ${timeline.peak + (timeline.total - timeline.peak) * 0.4} 12, ${timeline.peak + (timeline.total - timeline.peak) * 0.32} 230, ${timeline.total} 230 L ${timeline.total} 240 L 0 240 Z`" fill="#e8f3f8" />
            <path :d="`M 0 230 C ${timeline.peak * 0.42} 230, ${timeline.peak * 0.72} 12, ${timeline.peak} 12 C ${timeline.peak + (timeline.total - timeline.peak) * 0.4} 12, ${timeline.peak + (timeline.total - timeline.peak) * 0.32} 230, ${timeline.total} 230`" fill="none" stroke="#579bb9" stroke-width="4" vector-effect="non-scaling-stroke" />
          </svg>
          <span class="peak-dot" :style="{ left: `${timeline.peak / timeline.total * 100}%` }" aria-hidden="true"></span>
          <span :style="{ left: `${timeline.peak / timeline.total * 100}%` }">Höhepunkt</span>
        </div>
      </div>
      <div class="curve-scrollbar" :style="{ width: `${boardViewportWidth}px` }"><input type="range" min="0" :max="Math.max(1, scrollMaximum)" :value="scrollPosition" :disabled="scrollMaximum === 0" aria-label="Storymapping horizontal scrollen" @input="setBoardScroll" /></div>
      <div class="phase-track lower-track" :style="{ gridTemplateColumns: lowerColumns.map(width => `minmax(${width}px, ${width}fr)`).join(' '), minWidth: `${lowerColumns.reduce((sum, width) => sum + width, 0) + Math.max(0, lowerColumns.length - 1) * 16}px` }">
        <div class="mapping-title-between"><h3><StoryText :text="map.title" /></h3><div class="class-selection"><Panel :header="classes.filter(item => selectedClasses.includes(item.id)).map(item => item.label).join(', ') || 'Klasse'" toggleable collapsed><div v-for="item in classes" :key="item.id" class="entry-option"><Checkbox v-model="selectedClasses" :input-id="`story-class-${item.id}`" :value="item.id" :disabled="readonly" /><label :for="`story-class-${item.id}`">{{ item.label }}</label></div></Panel></div><Button v-if="!readonly" label="Titel bearbeiten" text size="small" @click="editTitle" /></div>
        <template v-for="(slot, index) in ownTaskSlots" :key="`activity-below-${slot.column}`">
          <StoryCard v-if="isActivityStart(slot) && (activityOrdinal(slot) < 5 || ownTaskText(slot, 'activity') !== null)" kind="activity" compact :fixed-heading="activityOrdinal(slot) === 0 ? 'Exposition: Der Einstieg' : activityOrdinal(slot) === 1 ? 'Steigende Handlung: Erarbeitung' : activityOrdinal(slot) === 2 ? 'Höhep.: Erkenntnis vgl.' : activityOrdinal(slot) === 3 ? 'Festigung, Lernzielkontrolle' : activityOrdinal(slot) === 4 ? 'Abschluss & Ausblick' : undefined" :text="activityOrdinal(slot) < 5 && (ownTaskText(slot, 'activity') === 'Aktivität' || ownTaskText(slot, 'activity') === null) ? '' : ownTaskText(slot, 'activity')" :label="`Eigene Aktivität ${index + 1}`" :readonly="readonly" :style="{ gridColumn: `${slot.column} / span ${activityGroup(slot).length}`, gridRow: 2 }" @edit="openOwnTask(index, 'edit', 'activity')" @move="openOwnTask(index, 'move', 'activity')" @delete="setOwnTask(slot, null, 'activity')" :drop-position="previewPosition({ kind: 'own-activity', index })" :dragging="sameAddress(dragging, { kind: 'own-activity', index })" @drag-start="startDrag($event, { kind: 'own-activity', index })" @drag-over="previewDrag($event, { kind: 'own-activity', index })" @drag-end="endDrag" @drop="moveOwnTask(dragging?.index, index, dropPreview?.after, 'activity'); endDrag()" />
          <button v-else-if="isActivityStart(slot) && !readonly" type="button" class="empty-own-activity" :style="{ gridColumn: `${slot.column} / span ${activityGroup(slot).length}`, gridRow: 2 }" @click="openOwnTask(index, 'edit', 'activity')">+ Aktivität hinzufügen</button>
        </template>
        <template v-for="(slot, index) in ownTaskSlots" :key="`task-below-${slot.column}`">
          <StoryCard v-if="ownTaskText(slot) !== null" kind="task" compact :number="lowerTaskNumber(slot)" :text="ownTaskText(slot)" :label="`Eigener Task ${index + 1}`" :readonly="readonly" :style="{ gridColumn: slot.column, gridRow: 3 }" @edit="openOwnTask(index, 'edit')" @move="openOwnTask(index, 'move')" @delete="setOwnTask(slot, null)"  :drop-position="previewPosition({ kind: 'own-task', index })" :dragging="sameAddress(dragging, { kind: 'own-task', index })" @drag-start="startDrag($event, { kind: 'own-task', index })" @drag-over="previewDrag($event, { kind: 'own-task', index })" @drag-end="endDrag" @drop="dropLower({ kind: 'own-task', index })" />
          <button v-else-if="!readonly" type="button" class="empty-own-task" :class="{ 'drop-target': previewPosition({ kind: 'own-task-empty', index }) }" :style="{ gridColumn: slot.column, gridRow: 3 }" @click="openOwnTask(index, 'edit')" @dragover.prevent="previewDrag($event, { kind: 'own-task-empty', index })" @drop.prevent="dropLower({ kind: 'own-task-empty', index })">+ Task hinzufügen</button>
        </template>
        <template v-for="(slot, index) in ownTaskSlots" :key="`lower-subtasks-${slot.column}`">
          <template v-if="slot.original">
            <StoryCard v-for="subtask in slot.original.subtasks" :key="subtask.number" kind="subtask" :text="subtask.text" :number="`${lowerTaskNumber(slot)}.${subtask.subtaskIndex + 1}`" :label="`Subtask ${lowerTaskNumber(slot)}.${subtask.subtaskIndex + 1}`" :readonly="readonly" :style="{ gridColumn: slot.column, gridRow: subtask.row - 1 }" @edit="openEditor('edit', { kind: 'subtask', phase: slot.phase, task: slot.original.taskIndex, subtask: subtask.subtaskIndex })" @move="openEditor('move', { kind: 'subtask', phase: slot.phase, task: slot.original.taskIndex, subtask: subtask.subtaskIndex })" @delete="remove({ kind: 'subtask', phase: slot.phase, task: slot.original.taskIndex, subtask: subtask.subtaskIndex })" @drag-start="startDrag($event, { kind: 'lower-subtask', slot: index, sub: subtask.subtaskIndex })" :drop-position="previewPosition({ kind: 'lower-subtask', slot: index, sub: subtask.subtaskIndex })" :dragging="sameAddress(dragging, { kind: 'lower-subtask', slot: index, sub: subtask.subtaskIndex })" @drag-over="previewDrag($event, { kind: 'lower-subtask', slot: index, sub: subtask.subtaskIndex })" @drag-end="endDrag" @drop="dropLower({ kind: 'lower-subtask', slot: index, sub: subtask.subtaskIndex })" />
            <button v-if="!readonly" type="button" class="add-subtask" :class="{ 'drop-target': previewPosition({ kind: 'lower-subtask-end', slot: index }) }" @dragover.prevent="previewDrag($event, { kind: 'lower-subtask-end', slot: index })" @drop.prevent="dropLower({ kind: 'lower-subtask-end', slot: index })" :style="{ gridColumn: slot.column, gridRow: slot.original.subtasks.length + 4 }" @click="openEditor('add', { kind: 'subtask', phase: slot.phase, task: slot.original.taskIndex })">+ Subtask hinzufügen</button>
          </template>
          <template v-else>
            <StoryCard v-for="(text, subindex) in extraSubtasks(slot)" :key="subindex" kind="subtask" :text="text" :number="`${lowerTaskNumber(slot)}.${subindex + 1}`" :label="`Subtask ${lowerTaskNumber(slot)}.${subindex + 1}`" :readonly="readonly" :style="{ gridColumn: slot.column, gridRow: subindex + 4 }" @edit="openExtraSubtask(slot, subindex)" @delete="removeExtraSubtask(slot, subindex)" @drag-start="startDrag($event, { kind: 'lower-subtask', slot: index, sub: subindex })" :drop-position="previewPosition({ kind: 'lower-subtask', slot: index, sub: subindex })" :dragging="sameAddress(dragging, { kind: 'lower-subtask', slot: index, sub: subindex })" @drag-over="previewDrag($event, { kind: 'lower-subtask', slot: index, sub: subindex })" @drag-end="endDrag" @drop="dropLower({ kind: 'lower-subtask', slot: index, sub: subindex })" />
            <button v-if="!readonly" type="button" class="add-subtask" :class="{ 'drop-target': previewPosition({ kind: 'lower-subtask-end', slot: index }) }" @dragover.prevent="previewDrag($event, { kind: 'lower-subtask-end', slot: index })" @drop.prevent="dropLower({ kind: 'lower-subtask-end', slot: index })" :style="{ gridColumn: slot.column, gridRow: extraSubtasks(slot).length + 4 }" @click="openExtraSubtask(slot)">+ Subtask hinzufügen</button>
          </template>
          <button v-if="!readonly && !slot.original" type="button" class="delete-task-column" :style="{ gridColumn: slot.column, gridRow: 3 }" :aria-label="`Zusätzliche Task-Spalte ${index + 1} löschen`" title="Spalte löschen" @click="columnToDelete = slot">×</button>
          <button v-if="!readonly" type="button" class="add-task-column" :style="{ gridColumn: slot.column, gridRow: 3 }" :aria-label="`Weitere Task-Spalte im Aktivitätsbereich ${slot.phase + 1} hinzufügen`" @click="addOwnColumn(slot)">+</button>
        </template>
      </div>
    </div>
    <p v-else class="empty-board">Noch keine Aktivitäten vorhanden. Füge über „Neue Karte“ eine Aktivität hinzu.</p>
    <details v-if="visibleExtraRows.length" class="story-notes"><summary>Ergänzende Angaben</summary><section v-for="row in visibleExtraRows" :key="row.label"><h4>{{ row.label }}</h4><p v-for="value in row.values" :key="value.phase"><strong>{{ value.phase }}: </strong><StoryText :text="value.text" /></p></section></details>
    <section v-if="map.remainder" class="story-notes" aria-label="Ergänzungen zum Storymapping"><template v-for="(line, index) in map.remainder.split('\n').filter(line => line.trim())" :key="index"><h4 v-if="/^#{1,6}\s/.test(line)"><StoryText :text="line.replace(/^#{1,6}\s+/, '')" /></h4><p v-else><StoryText :text="line" /></p></template></section>

    <Dialog :visible="!!columnToDelete" header="Task-Spalte löschen" modal dismissable-mask :style="{ width: 'min(460px, calc(100vw - 32px))' }" @update:visible="value => { if (!value) columnToDelete = null }"><p>Die Taskkarte und ihre Subtasks werden gelöscht.</p><template #footer><Button label="Abbrechen" text @click="columnToDelete = null" /><Button label="Spalte löschen" severity="danger" @click="removeOwnColumn(columnToDelete)" /></template></Dialog>
    <Dialog v-model:visible="extraSubtaskEditor.open" header="Subtask bearbeiten" modal dismissable-mask :style="{ width: 'min(560px, calc(100vw - 32px))' }"><label for="extra-subtask-text">Kartentext</label><Button type="button" label="Überschrift fett" outlined size="small" @click="formatCardHeading(extraSubtaskEditor, 'extra-subtask-text')" /><Textarea id="extra-subtask-text" v-model="extraSubtaskEditor.text" rows="4" fluid /><template #footer><Button label="Abbrechen" text @click="extraSubtaskEditor.open = false" /><Button label="Speichern" :disabled="!extraSubtaskEditor.text.trim()" @click="saveExtraSubtask" /></template></Dialog>
    <Dialog v-model:visible="ownTaskEditor.open" :header="`${ownTaskEditor.kind === 'activity' ? 'Aktivität' : 'Task'} ${ownTaskEditor.mode === 'move' ? 'verschieben' : 'bearbeiten'}`" modal dismissable-mask :style="{ width: 'min(560px, calc(100vw - 32px))' }">
      <template v-if="ownTaskEditor.mode === 'move'"><label for="own-task-target">Zielspalte</label><select id="own-task-target" v-model="ownTaskEditor.target"><option v-for="(slot, index) in ownTaskSlots" :key="slot.column" :value="index">Spalte {{ index + 1 }}</option></select></template>
      <template v-else><label for="own-task-text">Kartentext</label><Button type="button" label="Überschrift fett" outlined size="small" @click="formatCardHeading(ownTaskEditor, 'own-task-text')" /><Textarea id="own-task-text" v-model="ownTaskEditor.text" rows="4" fluid autofocus /></template>
      <template #footer><Button label="Abbrechen" text @click="ownTaskEditor.open = false" /><Button label="Speichern" :disabled="readonly || (ownTaskEditor.mode === 'edit' && !ownTaskEditor.text.trim())" @click="saveOwnTask" /></template>
    </Dialog>
    <Dialog v-model:visible="arrangementInfoOpen" :header="activeArrangement || 'Lehr-Lern-Arrangement'" modal dismissable-mask :style="{ width: 'min(560px, calc(100vw - 32px))' }"><p>{{ arrangementDescriptions[activeArrangement] }}</p></Dialog>
    <Dialog v-model:visible="entryInfoOpen" :header="activeEntry?.title || 'Einstieg'" modal dismissable-mask :style="{ width: 'min(560px, calc(100vw - 32px))' }"><p>{{ activeEntry?.description }}</p></Dialog>
    <Dialog v-model:visible="titleDialog" header="Unterrichtstitel bearbeiten" modal :style="{ width: 'min(560px, calc(100vw - 32px))' }">
      <label for="story-title">Titel</label>
      <InputText id="story-title" v-model="editedTitle" fluid autofocus @keydown.enter.prevent="saveTitle" />
      <p v-if="titleError" role="alert">{{ titleError }}</p>
      <template #footer><Button label="Abbrechen" outlined @click="titleDialog = false" /><Button label="Speichern" :disabled="readonly || !editedTitle.trim()" @click="saveTitle" /></template>
    </Dialog>
    <Dialog v-if="!expanded" v-model:visible="fullscreen" header="Storymapping · Großansicht" modal dismissable-mask :style="{ width: 'calc(100vw - 32px)', maxWidth: '1900px' }"><StoryMappingBoard v-if="fullscreen" :text="text" :readonly="readonly" :history="historyStack" :entry-ids="entryIds" :class-ids="classIds" :arrangement="arrangement" :arrangement-descriptions="arrangementDescriptions" expanded @update:text="forwardText" @update:entry-ids="emit('update:entryIds', $event)" @update:class-ids="emit('update:classIds', $event)" @update:arrangement="emit('update:arrangement', $event)" /></Dialog>
    <Dialog v-model:visible="editor.open" :header="editorTitle" modal dismissable-mask :style="{ width: 'min(640px, calc(100vw - 32px))' }">
      <form id="story-card-editor" class="editor-form" @submit.prevent="saveEditor">
        <template v-if="editor.mode === 'add'"><label for="story-card-kind">Kartentyp</label><Select v-model="editor.kind" input-id="story-card-kind" :options="kindOptions" option-label="label" option-value="id" option-disabled="disabled" /></template>
        <template v-if="(editor.mode === 'add' || editor.mode === 'move') && editor.kind !== 'phase'"><label for="story-target-phase">Aktivität</label><Select v-model="editor.phase" input-id="story-target-phase" :options="phaseOptions" option-label="label" option-value="id" option-disabled="disabled" /></template>
        <template v-if="(editor.mode === 'add' || editor.mode === 'move') && editor.kind === 'subtask'"><label for="story-target-task">Task</label><Select v-model="editor.task" input-id="story-target-task" :options="taskOptions" option-label="label" option-value="id" /></template>
        <template v-if="editor.mode === 'move'"><label for="story-target-position">Position</label><Select v-model="editor.position" input-id="story-target-position" :options="positionOptions" option-label="label" option-value="id" /></template>
        <template v-else><template v-if="editor.kind === 'phase'"><label for="story-phase-name">Phasenüberschrift</label><InputText id="story-phase-name" v-model="editor.name" required /><label for="story-phase-minutes">Dauer in Minuten</label><InputNumber v-model="editor.minutes" input-id="story-phase-minutes" :min="1" :max="720" :use-grouping="false" /></template><label for="story-card-text">Kartentext</label><Button type="button" label="Überschrift fett" outlined size="small" @click="formatCardHeading(editor, 'story-card-text')" /><Textarea id="story-card-text" v-model="editor.text" rows="5" auto-resize :required="editor.kind !== 'phase'" placeholder="Als Schüler will ich …" /></template>
        <p v-if="editor.mode === 'move' && editor.kind !== 'subtask'" class="editor-help">Zugehörige Karten werden mitverschoben.</p>
        <p v-if="editor.error" class="editor-error" role="alert">{{ editor.error }}</p>
      </form>
      <template #footer><Button label="Abbrechen" text @click="editor.open = false" /><Button :label="editor.mode === 'move' ? 'Verschieben' : 'Speichern'" type="submit" form="story-card-editor" /></template>
    </Dialog>
  </section>
  <p v-else class="story-fallback">Dieser Entwurf lässt sich noch nicht als Storymapping darstellen. Du kannst den vollständigen Text darunter bearbeiten oder ihn mit der aktuellen Storymapping-Vorgabe neu entwerfen.</p>
</template>
<style scoped>
.story-mapping { min-width: 0; max-width: 100%; box-sizing: border-box; margin-top: 24px; background: white; border: 1px solid #d6dfd3; border-radius: 14px; padding: 20px; }
.story-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.story-title-area { min-width: 0; flex: 1; }
.story-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; }
.class-selection { width: min(180px, 100%); }
.class-selection :deep(.p-panel-header) { padding: 9px 12px; }
.class-selection :deep(.p-panel-content) { padding: 0 12px 10px; }
.story-header h3 { margin: 0; font-size: 22px; font-weight: 500; }
.story-header p { font-size: 16px; line-height: 1.6; margin: 6px 0; }
.story-header :deep(.p-button) { flex-shrink: 0; }
.legend { display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0; font-size: 14px; }
.legend span { padding: 7px 10px; border-radius: 5px; }
.legend-activity { background: #d9edc4; }
.legend-task { background: #c8e5f5; }
.legend-subtask { background: #fff3b0; }
.entry-selection { align-self: start; min-width: 0; }
.entry-guidance-label { display: flex; align-items: end; min-height: 2.8em; font-size: 13px; font-weight: 500; margin: 0 0 6px; }
.entry-selection :deep(.p-textarea) { width: 100%; box-sizing: border-box; }
.entry-adjust { margin-top: 8px; }
.entry-option { display: flex; align-items: center; gap: 9px; margin: 10px 0; }
.entry-info { padding: 0; text-decoration: underline; text-align: left; }
.entry-caption { font-size: 13px; color: #526166; margin: 8px 0 0; }
.duration-choices { border: 0; padding: 0; margin: 0; }
.duration-choices legend { font-weight: 500; margin-bottom: 14px; }
.duration-choice { display: flex; align-items: center; gap: 10px; margin: 12px 0; }
.duration-choice label { cursor: pointer; }
.duration-actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 14px; }
.dramaturgy-scroll { overflow-x: auto; margin: 12px 0 20px; }
.dramaturgy-overview { min-width: 700px; }
.overview-phases, .overview-steps { display: flex; gap: 4px; }
.overview-phase, .overview-step { min-width: 0; text-align: center; border-radius: 5px; padding: 10px 4px; overflow-wrap: anywhere; }
.overview-phase { background: #a8ca80; }
.overview-step { background: #91c9df; margin-top: 5px; }
.overview-step small { display: block; margin-top: 5px; }
.tension-curve { display: block; width: 100%; height: 150px; }
.curve-caption { color: #527684; font-size: 13px; text-align: center; }
.board-scroll { max-width: 100%; min-width: 0; overflow-x: auto; padding: 4px 2px 14px; }
.curve-scrollbar { position: sticky; left: 0; max-width: 100%; height: 22px; display: flex; align-items: center; }.curve-scrollbar input { display: block; width: 100%; height: 12px; margin: 0; appearance: none; -webkit-appearance: none; border-radius: 999px; background: #d7e2e8; cursor: ew-resize; }.curve-scrollbar input::-webkit-slider-thumb { -webkit-appearance: none; width: min(500px, 70%); height: 20px; border-radius: 999px; background: #579bb9; }.curve-scrollbar input::-moz-range-thumb { width: min(500px, 70%); height: 20px; border: 0; border-radius: 999px; background: #579bb9; }.curve-scrollbar input:disabled { opacity: .5; cursor: default; }.lower-track { margin-top: 16px; }.delete-task-column { z-index: 4; align-self: start; justify-self: end; margin: 4px; width: 26px; height: 26px; border: 1px solid #a55050; border-radius: 50%; background: white; color: #a33333; font-size: 19px; line-height: 1; cursor: pointer; }.add-task-column { z-index: 3; align-self: center; justify-self: end; transform: translateX(50%); width: 28px; height: 28px; border: 1px solid #5d9bbd; border-radius: 50%; background: white; color: #20526a; font-size: 20px; cursor: pointer; }
.phase-track { display: grid; column-gap: 16px; row-gap: 16px; align-items: stretch; }
.story-phase, .task-track, .story-task, .subtask-stack { display: contents; }
.example-task-card { align-self: stretch; }
.phase-label { margin: 0; text-align: center; font-size: 18px; font-weight: 600; line-height: 1.5; text-transform: capitalize; }
.example-heading { margin: 18px 0 12px; font-size: 19px; font-weight: 600; }.mapping-title-between { grid-column: 1 / -1; grid-row: 1; display: flex; align-items: center; gap: 12px; }.mapping-title-between h3 { margin: 0; font-size: 22px; font-weight: 500; }
.timeline-curve { grid-column: 1 / -1; grid-row: 6; height: 240px; position: relative; }
.empty-own-activity { padding: 12px; border: 1px dashed #739951; border-radius: 6px; background: #e8f3dd; cursor: pointer; font: inherit; }.empty-own-task { padding: 12px; border: 1px dashed #5d9bbd; border-radius: 6px; background: #e8f3f8; cursor: pointer; font: inherit; }.task-below-curve { box-sizing: border-box; min-width: 0; padding: 12px 14px; border: 1px solid #5d9bbd; border-radius: 6px; background: #8cc9e8; color: #203d4b; font-size: 16px; }
.timeline-curve svg { display: block; width: 100%; height: 100%; }
.timeline-curve span { position: absolute; top: 30px; transform: translateX(-50%); font-size: 14px; }
.timeline-curve .peak-dot { top: 6px; width: 12px; height: 12px; border-radius: 50%; background: #579bb9; }
.phase-heading-cell { display: flex; flex-direction: column; justify-content: space-between; align-items: center; gap: 10px; }
.phase-heading-cell :deep(.p-button) { font-size: 13px; }
.empty-task { padding: 18px; border: 1px dashed #aab9a2; border-radius: 6px; display: grid; place-items: center; }
.add-subtask { align-self: start; width: 100%; min-height: 48px; padding: 12px 14px; border: 1px dashed #b3a654; border-radius: 6px; background: #fff4b4; color: #4f4821; font: inherit; font-size: 14px; text-align: left; cursor: pointer; }
.add-subtask:hover { background: #f9e994; }
.add-subtask.drop-target, .empty-own-task.drop-target { outline: 3px solid #176f98; outline-offset: 2px; }
.add-subtask:focus-visible { outline: 3px solid #347449; outline-offset: 2px; }
.board-actions { display: flex; flex-wrap: wrap; gap: 8px; flex-shrink: 0; }
.editor-form { display: grid; gap: 12px; }
.editor-form label { font-size: 14px; font-weight: 500; }
.editor-form :deep(.p-select), .editor-form :deep(.p-inputnumber), .editor-form :deep(.p-inputtext), .editor-form :deep(.p-textarea) { width: 100%; }
.editor-error { color: #a92121; font-size: 14px; }
.editor-help { color: #526166; font-size: 14px; line-height: 1.6; }
.empty-board { padding: 20px 0; color: #526166; }
.output-placeholder { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
.output-selection { width: min(440px, 100%); }
.output-selection .entry-option { flex-wrap: wrap; }
.story-notes { margin-top: 18px; border-top: 1px solid #dce3d9; padding-top: 16px; font-size: 16px; line-height: 1.7; }
.story-notes summary { cursor: pointer; font-size: 14px; font-weight: 500; }
.story-notes h4 { margin-bottom: 8px; }
.story-fallback { margin-top: 24px; font-size: 14px; line-height: 1.6; color: #526166; }
@media (max-width: 600px) { .story-mapping { padding: 14px; } .story-header { flex-direction: column; } }
</style>
