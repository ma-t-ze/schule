<script setup>
import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, reactive, ref, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { PhCaretDown, PhCheckCircle, PhX } from '@phosphor-icons/vue'
import Checkbox from 'primevue/checkbox'
import Message from 'primevue/message'
import Panel from 'primevue/panel'
import Textarea from 'primevue/textarea'
import { classes, endings, templates, basicPreparationFields, basicPreparationContext, learningArrangements, socialForms, lessonDesignContext, makePrompt, initialForm, lessonDurations, distributeDuration } from './planning.js'
import { entryTemplates, perspectives, designPrompt, parseDesign, lessonText, reviewPrompt, parseReview } from './studio.js'
import { learningTheoryDocuments, theoryContext } from './learningTheories.js'
import { exampleDrafts, draftTitle, restoreHistory } from './draftHistory.js'
import { cognitiveGoalLevels, validCognitiveGoalIds, selectedCognitiveGoals, cognitiveGoalContext } from './cognitiveGoals.js'
import { affectiveGoalColumns, affectiveGoalRows, validAffectiveGoalIds, selectedAffectiveGoals, affectiveGoalContext } from './affectiveGoals.js'
import { outputDocuments, validOutputDocumentIds, outputDocumentContext, storyMappingTemplate, storyMappingInstruction, ensureStoryMappingPrompt } from './outputDocuments.js'
import MaterialsDialog from './MaterialsDialog.vue'
import GmtFortschritt from './GmtFortschritt.vue'
import StoryMappingBoard from './StoryMappingBoard.vue'
import StoryText from './StoryText.vue'
import { planProposalPrompt, parsePlanProposal, planChanges, planLimits, planSchedule, formatClock } from './verlaufsplanProposal.js'
import { TEMPLATE_TAB, loadPlanVersions, savePlanVersions, addPlanVersion, removePlanVersion, removeAllPlanVersions, versionLabel, versionsKey } from './planVersions.js'
import { addSuggestedSubtasks, replaceEntrySubtasks, replaceTaskSubtasks } from './lessonSubtasks.js'
import { materialDocumentContext, restoreMaterialDocuments } from './materialDocuments.js'
import { SYNCED_KEY, PENDING_DELETES_KEY, isSyncable, mergeDrafts, changedDrafts } from './lessonDraftSync.js'

const workflowStep = ref('goal')
const designMode = ref('new')
const arrangementDescriptions = {
  'Direkte Instruktion': 'Die Lehrkraft erklärt und demonstriert Inhalte; die Lernenden üben anschließend angeleitet und zunehmend selbstständig.',
  'Lernen durch Lehren': 'Lernende bereiten Inhalte auf und vermitteln sie anderen; dabei vertiefen sie ihr eigenes Verständnis.',
  'Selbstorganisiertes Lernen': 'Lernende planen und steuern ihre Arbeit innerhalb eines vorgegebenen Rahmens zunehmend selbstständig.',
  'Projektunterricht': 'Lernende bearbeiten über mehrere Schritte eine komplexe Fragestellung und erstellen ein Ergebnis oder Produkt.',
  'Planspiel': 'Lernende übernehmen Rollen und treffen Entscheidungen in einer nachgebildeten Situation.',
  'Fallstudie': 'Lernende untersuchen einen konkreten Fall, beurteilen ihn und entwickeln begründete Lösungen.',
  'Lernen aus Lösungsbeispielen': 'Lernende untersuchen ausgearbeitete Lösungswege und übertragen deren Prinzipien auf eigene Aufgaben.',
  'Angeleitetes Experimentieren': 'Lernende erkunden eine Fragestellung durch Versuche, die durch Hinweise oder Arbeitsaufträge unterstützt werden.'
}
const activeTheory = ref(null)
const theoryDialogOpen = ref(false)
const affectiveDialogOpen = ref(false)
const epaDialogOpen = ref(false)
const selectedAffectiveGoalIds = ref([])
const affectiveSelection = computed(() => selectedAffectiveGoals(selectedAffectiveGoalIds.value))
const cognitiveDialogOpen = ref(false)
const selectedCognitiveGoalIds = ref([])
const cognitiveSelection = computed(() => selectedCognitiveGoals(selectedCognitiveGoalIds.value))
const materialsDialogOpen = ref(false)
const gmtDialogOpen = ref(false)
const materialDocuments = ref([])
function saveMaterials(value) { form.mediaMaterials = value.text; materialDocuments.value = value.documents }
const selectedOutputDocumentIds = ref([])
const generatedDocuments = ref([])
const selectedTheoryIds = ref([])
const theoryDocuments = computed(() => learningTheoryDocuments.map(item => ({ ...item, selected: selectedTheoryIds.value.includes(item.id) })))
const learningTheoryText = computed(() => theoryContext(theoryDocuments.value))
const storageKey = 'school-lesson-builder-v1'
const form = reactive(initialForm())

const classIds = ref([])
const entryIds = ref(['problem'])
const skillOverride = ref(null)
const activityOverride = ref(null)
const promptDialogOpen = ref(false)
const promptOverride = ref(null)
const promptStale = ref(false)
const phases = reactive({ entry: null, main: null, end: null })
const notes = ref('')
const lessonDraft = ref('')
const entryGuidance = ref('')
const boardVersion = ref(0)
const taskGuidance = reactive({ erarbeitung: '', hoehepunkt: '', katastrophe: '' })
const jobTarget = ref('')
const emptyStoryMapping = `# Storymapping

| Aktivität | Einleitung | Hauptteil | Schluss |
| --- | --- | --- | --- |
| Tasks | 1. Exposition: Der Einstieg | 2. Steigende Handlung: Erarbeitung<br>3. Klimax: Erkenntnis herausarbeiten<br>4. Ergebnissicherung, Festigung, Lernzielkontrolle | 5. Lösung: Abschluss & Ausblick |
`
const visibleStoryMapping = computed({
  get: () => lessonDraft.value.trim() ? lessonDraft.value : emptyStoryMapping,
  set: value => { lessonDraft.value = value }
})
const draftHistory = ref(exampleDrafts())
const activeDraftId = ref(crypto.randomUUID())
const legacyDraft = ref('')
const rawResponse = ref('')
const selectedPerspectives = ref(['students'])
const expandedPerspectives = ref([])
function togglePerspective(id) {
  expandedPerspectives.value = expandedPerspectives.value.includes(id)
    ? expandedPerspectives.value.filter(item => item !== id)
    : [...expandedPerspectives.value, id]
}
const reviews = reactive({})
const reviewSources = reactive({})
const jobId = ref('')
const jobType = ref('design')
const jobPerspectives = ref([])
const jobSource = ref('')
const jobMapping = ref('')
const busy = ref(false)
const error = ref('')
const storageError = ref('')
const service = ref('checking')
const centerHeading = ref(null)
const storyBoard = ref(null)
let pollTimer
let disposed = false
let ready = false
let pollInFlight = false
const apiRoot = '/__local-unterricht/'
// KI-Funktionen laufen über den lokalen Codex-Dienst und stehen nur bei „npm run serve“ zur Verfügung.
const aiLocal = import.meta.env.DEV
watch(classIds, ids => { form.classId = ids[0] || '' }, { flush: 'sync' })
watch(entryIds, ids => { form.entry = ids[0] || 'problem' }, { flush: 'sync' })
const zienernInstructions = `Zienere das folgende Lernziel. Leite daraus ab, welche konkreten Teilfähigkeiten jemand benötigt, um das übergeordnete Lernziel zu erreichen. Formuliere jeden Punkt als kurzen Satz nach dem Muster „Jemand, der … kann, muss …“. Zerlege unterschiedliche Anforderungen des Hauptziels getrennt. Beschreibe die benötigten Fähigkeiten, keine Aufgaben oder Lernnachweise. Erhalte alle Anforderungen des Hauptziels und passe den Inhalt an das aktuelle Lernziel an.\n\nBeispiele für die Form:\n- Jemand, der vier Kontrasttypen nennen kann, muss ihre Bezeichnungen kennen und aus dem Gedächtnis abrufen können.\n- Jemand, der vier Kontrasttypen auf die Gestaltung von Mode anwenden kann, muss die Wirkung der einzelnen Kontraste erklären und passende Farben für eine beabsichtigte Wirkung auswählen können.\n\nGib ausschließlich die Merkmale als bearbeitbare Liste aus.`
const automaticPrompt = computed(() => {
  if (workflowStep.value === 'goal') return `Formuliere ein konkretes, überprüfbares Lernziel auf Deutsch. Gib ausschließlich das Lernziel aus.\n\n${basicPreparationContext(form)}\nKlasse: ${classes.filter(item => classIds.value.includes(item.id)).map(item => item.label).join(', ') || 'nicht angegeben'}`
  if (workflowStep.value === 'features') return `Zienere das folgende Lernziel und gib die Merkmale als bearbeitbare Liste aus.\n\n${basicPreparationContext(form)}\nLernziel: ${form.goal}`
  if (workflowStep.value === 'lesson') return `Schlage einen kurzen, prägnanten Unterrichtstitel vor und ergänze das bestehende Storymapping um konkrete Subtasks passend zu Lernziel und Angaben. Die Aktivitäten und Tasks Exposition, Steigende Handlung (Erarbeitung), Erkenntnis, Sicherung und Lösung: Abschluss & Ausblick bleiben unverändert. Gib ausschließlich ein JSON-Objekt ohne Markdown zurück, mit genau diesen sechs Schlüsseln: "titel", "exposition", "erarbeitung", "hoehepunkt", "sicherung", "katastrophe". "titel" enthält den kurzen Unterrichtstitel als einzeilige Zeichenkette. Jeder der fünf anderen Werte ist ein Array mit ein bis zwei kurzen, unterschiedlichen Sätzen aus Schülersicht im Muster „Als Schüler will ich …“. Erfinde keine Materialien oder Links. Berücksichtige bereits vorhandene Subtasks und vermeide Wiederholungen.

${basicPreparationContext(form)}
Klasse: ${classes.filter(item => classIds.value.includes(item.id)).map(item => item.label).join(', ') || 'nicht angegeben'}
Lernziel: ${form.goal}
Gewählter Einstieg: ${entryTemplates.filter(item => entryIds.value.includes(item.id)).map(item => `${item.label}: ${item.description}`).join('; ') || 'frei vorschlagen'}
Lehr-Lern-Arrangement: ${form.arrangement || 'frei vorschlagen'}
Merkmale: ${form.evidence || 'keine angegeben'}
Vorgaben: ${form.requirements || 'keine angegeben'}${cognitiveGoalContext(selectedCognitiveGoalIds.value)}${affectiveGoalContext(selectedAffectiveGoalIds.value)}${learningTheoryText.value}

Bestehendes Storymapping:
${visibleStoryMapping.value}`
  return designPrompt(makePrompt({ ...form, zienern: false }) + (form.evidence.trim() ? `\nZu berücksichtigende Merkmale des Lernziels:\n${form.evidence.trim()}\n` : '') + materialDocumentContext(materialDocuments.value) + cognitiveGoalContext(selectedCognitiveGoalIds.value) + affectiveGoalContext(selectedAffectiveGoalIds.value) + outputDocumentContext([]).replace(storyMappingInstruction, '').trim() + learningTheoryText.value + (designMode.value === 'adapt' && lessonDraft.value.trim() ? `\n\nPasse das folgende bestehende Storymapping anhand der aktuellen Vorgaben an. Erhalte passende Inhalte und gib das vollständige aktualisierte Storymapping aus:\n${lessonDraft.value}` : ''), classIds.value, entryIds.value)
})
const prompt = computed({ get: () => workflowStep.value === 'design' ? (promptOverride.value ?? automaticPrompt.value).replace(storyMappingInstruction, '').trim() : (promptOverride.value ?? automaticPrompt.value), set: value => { promptOverride.value = value } })
const totalMinutes = computed(() => Number(form.entryMinutes) + Number(form.mainMinutes) + Number(form.endMinutes))
const validTimes = computed(() => [form.entryMinutes, form.mainMinutes, form.endMinutes].every(value => Number.isInteger(value) && value > 0 && value <= 240))
const hasDesign = computed(() => Boolean(lessonDraft.value.trim()))
const currentSource = computed(() => JSON.stringify({ classes: classIds.value, topic: form.topic, priorKnowledge: form.priorKnowledge, connections: form.connections, topicScope: form.topicScope, goal: form.goal, evidence: form.evidence, requirements: form.requirements, zienern: form.zienern, arrangement: form.arrangement, mediaMaterials: form.mediaMaterials, materialDocuments: materialDocuments.value, socialForm: form.socialForm, cognitiveGoals: selectedCognitiveGoalIds.value, affectiveGoals: selectedAffectiveGoalIds.value, outputDocuments: selectedOutputDocumentIds.value, theories: learningTheoryText.value, times: [form.entryMinutes, form.mainMinutes, form.endMinutes], draft: lessonDraft.value }))
const fullPrompt = computed(() => workflowStep.value === 'features' ? `${prompt.value}\n\n${zienernInstructions}` : workflowStep.value === 'design' ? ensureStoryMappingPrompt(prompt.value) : prompt.value)
const promptTooLarge = computed(() => new TextEncoder().encode(fullPrompt.value).length > 60_000)
const canSend = computed(() => workflowStep.value !== 'design' && (workflowStep.value === 'goal' ? form.topic.trim() : ['features', 'lesson'].includes(workflowStep.value) ? form.goal.trim() : classIds.value.length && form.goal.trim() && validTimes.value) && !promptTooLarge.value && prompt.value.trim() && !promptStale.value && !busy.value && !jobId.value && service.value === 'ready')
const canReview = computed(() => hasDesign.value && selectedPerspectives.value.length && !busy.value && !jobId.value && service.value === 'ready')
const phasesLocked = computed(() => busy.value && ['design', 'lesson', 'entry', 'task-adjust'].includes(jobType.value))
watch(automaticPrompt, () => { if (promptOverride.value !== null) promptStale.value = true })
function chooseDuration(minutes) {
  const times = distributeDuration(minutes, [form.entryMinutes, form.mainMinutes, form.endMinutes])
  if (times) [form.entryMinutes, form.mainMinutes, form.endMinutes] = times
}
function setStep(step) { if (busy.value || jobId.value || workflowStep.value === step) return; workflowStep.value = step; refreshPrompt() }
function openStepPrompt(step) { if (busy.value || jobId.value) return; setStep(step); promptDialogOpen.value = true }
function chooseDesignMode(mode) { if (busy.value || jobId.value) return; designMode.value = mode; setStep('design') }
function startNewGoal() {
  if (busy.value || jobId.value) return
  setStep('goal')
  if (canSend.value) submit('goal')
}
function startFeatureSuggestion() {
  if (busy.value || jobId.value) return
  setStep('features')
  if (canSend.value) submit('features')
}
function startLessonSuggestion() {
  if (busy.value || jobId.value) return
  setStep('lesson')
  if (canSend.value) submit('lesson')
}
function refreshPrompt() { promptOverride.value = null; promptStale.value = false }
function isReviewStale(id) { return Boolean(reviews[id]) && reviewSources[id] !== currentSource.value }
function save() {
  if (!ready) return
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      version: 2, draftHistory: draftHistory.value, activeDraftId: activeDraftId.value, materialDocuments: materialDocuments.value, selectedOutputDocumentIds: selectedOutputDocumentIds.value, selectedAffectiveGoalIds: selectedAffectiveGoalIds.value, selectedCognitiveGoalIds: selectedCognitiveGoalIds.value, selectedTheoryIds: selectedTheoryIds.value, form: { ...form }, workflowStep: workflowStep.value, classIds: classIds.value, entryIds: entryIds.value,
      skills: skillOverride.value, activity: activityOverride.value, prompt: promptOverride.value, promptStale: promptStale.value,
      lessonDraft: lessonDraft.value, generatedDocuments: generatedDocuments.value, entryGuidance: entryGuidance.value, taskGuidance: { ...taskGuidance }, jobTarget: jobTarget.value, phases: { ...phases }, notes: notes.value, legacyDraft: legacyDraft.value, rawResponse: rawResponse.value,
      selectedPerspectives: selectedPerspectives.value, reviews: { ...reviews }, reviewSources: { ...reviewSources },
      jobId: jobId.value, jobType: jobType.value, jobPerspectives: jobPerspectives.value, jobSource: jobSource.value, jobMapping: jobMapping.value
    }))
    storageError.value = ''
  } catch { storageError.value = 'Die Eingaben können in diesem Browser nicht gespeichert werden. Kopiere deinen Entwurf vor dem Schließen, um ihn zu sichern.' }
}
watch([workflowStep, materialDocuments, selectedOutputDocumentIds, generatedDocuments, selectedAffectiveGoalIds, selectedCognitiveGoalIds, draftHistory, activeDraftId, selectedTheoryIds, form, classIds, entryIds, skillOverride, activityOverride, promptOverride, promptStale, lessonDraft, entryGuidance, taskGuidance, jobTarget, phases, notes, legacyDraft, rawResponse, selectedPerspectives, reviews, reviewSources, jobId, jobType, jobPerspectives, jobSource, jobMapping], save, { deep: true })
// Abgleich der Unterrichtsentwürfe mit STRATO, damit sie lokal und online verfügbar sind
const draftsEndpoint = import.meta.env.DEV ? '/site-auth/lesson-drafts.php' : '/lesson-drafts.php'
const syncState = ref('idle')
const syncMessage = ref('')
let syncCsrf = ''
let syncRunning = false
let syncAgain = false
let pushTimer
const readJson = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback } }
const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Ohne Speicher nur für diese Sitzung. */ } }
async function draftsRequest(options = {}) {
  const response = await fetch(draftsEndpoint, { credentials: 'same-origin', ...options, signal: AbortSignal.timeout(20_000) })
  const type = response.headers.get('content-type') || ''
  if (!type.includes('application/json')) throw Object.assign(new Error('Die Speicherung auf STRATO ist noch nicht eingerichtet.'), { status: response.status })
  const data = await response.json()
  if (!response.ok) throw Object.assign(new Error(data.error || 'Die Unterrichtsentwürfe konnten nicht abgeglichen werden.'), { status: response.status })
  if (data.csrf) syncCsrf = data.csrf
  return data
}
const postDrafts = body => draftsRequest({ method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': syncCsrf }, body: JSON.stringify(body) })
async function syncDrafts() {
  if (!ready) return
  if (syncRunning) { syncAgain = true; return }
  syncRunning = true
  syncState.value = 'syncing'
  try {
    // Ältere Entwürfe ohne Zeitstempel erhalten einen, damit sie hochgeladen werden.
    const stamp = new Date().toISOString()
    for (const record of draftHistory.value) if (isSyncable(record) && typeof record.updatedAt !== 'string') record.updatedAt = stamp
    const server = await draftsRequest()
    const pending = readJson(PENDING_DELETES_KEY, {})
    const result = mergeDrafts(draftHistory.value, server, pending, activeDraftId.value)
    const active = result.replaced.has(activeDraftId.value) ? result.drafts.find(item => item.id === activeDraftId.value) : null
    draftHistory.value = result.drafts
    const synced = {}
    for (const record of server.drafts || []) if (isSyncable(record)) synced[record.id] = record.updatedAt
    for (const record of result.upload) { await postDrafts({ action: 'save', draft: record }); synced[record.id] = record.updatedAt }
    for (const item of result.deletes) { await postDrafts({ action: 'delete', id: item.id, deletedAt: item.deletedAt }); delete pending[item.id] }
    writeJson(PENDING_DELETES_KEY, pending)
    writeJson(SYNCED_KEY, synced)
    // Auf einem anderen Gerät geänderten, gerade geöffneten Entwurf neu laden (ohne den alten Stand zurückzuschreiben)
    if (active && !busy.value && !jobId.value) { ready = false; await openDraft(active) }
    syncState.value = 'ok'
    syncMessage.value = ''
  } catch (failure) {
    syncState.value = 'error'
    syncMessage.value = failure.status === 401 ? 'Nicht angemeldet: Die Entwürfe werden nur in diesem Browser gespeichert.' : failure.message || 'Die Unterrichtsentwürfe konnten nicht abgeglichen werden.'
  } finally {
    syncRunning = false
    if (syncAgain) { syncAgain = false; schedulePush() }
  }
}
async function pushDrafts() {
  if (!ready || syncState.value === 'error' || syncState.value === 'idle') return syncDrafts()
  if (syncRunning) { syncAgain = true; return }
  const synced = readJson(SYNCED_KEY, {})
  const pending = readJson(PENDING_DELETES_KEY, {})
  const changed = changedDrafts(draftHistory.value, synced)
  if (!changed.length && !Object.keys(pending).length) return
  syncRunning = true
  syncState.value = 'syncing'
  try {
    for (const record of changed) { await postDrafts({ action: 'save', draft: record }); synced[record.id] = record.updatedAt }
    for (const [id, deletedAt] of Object.entries(pending)) { await postDrafts({ action: 'delete', id, deletedAt }); delete pending[id]; delete synced[id] }
    writeJson(SYNCED_KEY, synced)
    writeJson(PENDING_DELETES_KEY, pending)
    syncState.value = 'ok'
    syncMessage.value = ''
  } catch (failure) {
    syncState.value = 'error'
    syncMessage.value = failure.status === 401 ? 'Nicht angemeldet: Die Entwürfe werden nur in diesem Browser gespeichert.' : failure.message || 'Die Unterrichtsentwürfe konnten nicht gespeichert werden.'
  } finally {
    syncRunning = false
    if (syncAgain) { syncAgain = false; schedulePush() }
  }
}
function schedulePush() { clearTimeout(pushTimer); pushTimer = setTimeout(pushDrafts, 2000) }
watch(draftHistory, () => { if (ready) schedulePush() }, { deep: true })
const syncLabel = computed(() => syncState.value === 'syncing' ? 'Wird mit STRATO abgeglichen …' : syncState.value === 'ok' ? 'Online gespeichert · lokal und online verfügbar' : syncState.value === 'error' ? syncMessage.value : '')
const draftToDelete = ref(null)
const deleteDraftDialogOpen = ref(false)
function requestDeleteDraft(record) {
  draftToDelete.value = record
  deleteDraftDialogOpen.value = true
}
function deleteDraft() {
  if (busy.value || !draftToDelete.value) return
  const record = draftToDelete.value
  if (activeDraftId.value === record.id) {
    lessonDraft.value = ''
    activeDraftId.value = ''
    rawResponse.value = ''
  }
  if (legacyDraft.value.trim() === record.text.trim()) legacyDraft.value = ''
  draftHistory.value = draftHistory.value.filter(item => item.id !== record.id)
  if (isSyncable(record)) writeJson(PENDING_DELETES_KEY, { ...readJson(PENDING_DELETES_KEY, {}), [record.id]: new Date().toISOString() })
  try { removeAllPlanVersions(localStorage, record.id) } catch { /* Verlaufsplan-Fassungen bleiben dann erhalten. */ }
  deleteDraftDialogOpen.value = false
  draftToDelete.value = null
  save()
}
function archiveDraft(force = false) {
  const hasInputs = [form.topic, form.priorKnowledge, form.connections, form.topicScope, form.goal, form.evidence, form.requirements, form.mediaMaterials, entryGuidance.value, ...Object.values(taskGuidance)].some(value => value.trim()) || classIds.value.length || selectedTheoryIds.value.length || selectedCognitiveGoalIds.value.length || selectedAffectiveGoalIds.value.length || materialDocuments.value.length
  if (!ready || (!lessonDraft.value.trim() && !(force && hasInputs))) return
  const draftText = lessonDraft.value.trim() ? lessonDraft.value : emptyStoryMapping
  if (!activeDraftId.value) activeDraftId.value = crypto.randomUUID()
  const existing = draftHistory.value.find(item => item.id === activeDraftId.value)
  if (!force && existing?.text === draftText) return
  const record = {
    id: activeDraftId.value, title: draftText === emptyStoryMapping ? (form.topic.trim() || form.goal.trim() || 'Unterrichtsentwurf').slice(0, 100) : draftTitle(draftText, form.goal), text: draftText,
    isExample: false, form: { ...form }, classIds: [...classIds.value], entryIds: [...entryIds.value], entryGuidance: entryGuidance.value, taskGuidance: { ...taskGuidance },
    selectedTheoryIds: [...selectedTheoryIds.value], selectedCognitiveGoalIds: [...selectedCognitiveGoalIds.value], selectedAffectiveGoalIds: [...selectedAffectiveGoalIds.value], selectedOutputDocumentIds: [...selectedOutputDocumentIds.value], generatedDocuments: structuredClone(generatedDocuments.value.map(item => JSON.parse(JSON.stringify(item)))), materialDocuments: materialDocuments.value.map(item => ({ ...item })), updatedAt: new Date().toISOString()
  }
  if (existing) Object.assign(existing, record)
  else draftHistory.value.unshift(record)
}
watch(lessonDraft, () => archiveDraft(), { flush: 'sync' })
watch(generatedDocuments, () => archiveDraft(true), { deep: true })
function newLessonDraft() {
  if (busy.value || jobId.value) return
  archiveDraft(true)
  ready = false
  Object.assign(form, initialForm())
  classIds.value = []
  entryIds.value = []
  entryGuidance.value = ''
  for (const key of Object.keys(taskGuidance)) taskGuidance[key] = ''
  materialDocuments.value = []
  selectedTheoryIds.value = []
  selectedOutputDocumentIds.value = []
  generatedDocuments.value = []
  selectedCognitiveGoalIds.value = []
  selectedAffectiveGoalIds.value = []
  selectedPerspectives.value = []
  expandedPerspectives.value = []
  for (const key of Object.keys(reviews)) delete reviews[key]
  for (const key of Object.keys(reviewSources)) delete reviewSources[key]
  for (const key of Object.keys(phases)) phases[key] = null
  skillOverride.value = null
  activityOverride.value = null
  notes.value = ''
  legacyDraft.value = ''
  rawResponse.value = ''
  lessonDraft.value = ''
  activeDraftId.value = crypto.randomUUID()
  workflowStep.value = 'goal'
  designMode.value = 'new'
  promptOverride.value = null
  promptStale.value = false
  error.value = ''
  jobMapping.value = ''
  jobTarget.value = ''
  boardVersion.value++
  ready = true
  save()
}
async function openDraft(record) {
  if (busy.value) return
  archiveDraft()
  // Restore the selected draft before enabling automatic updates of its history entry.
  ready = false
  activeDraftId.value = record.id
  Object.assign(form, initialForm())
  if (record.form) for (const key of Object.keys(form)) if (typeof record.form[key] === typeof form[key]) form[key] = record.form[key]
  classIds.value = (record.classIds || []).filter(id => classes.some(item => item.id === id))
  entryIds.value = (record.entryIds || []).filter(id => entryTemplates.some(item => item.id === id))
  entryGuidance.value = typeof record.entryGuidance === 'string' ? record.entryGuidance : ''
  for (const key of Object.keys(taskGuidance)) taskGuidance[key] = typeof record.taskGuidance?.[key] === 'string' ? record.taskGuidance[key] : ''
  selectedTheoryIds.value = (record.selectedTheoryIds || []).filter(id => learningTheoryDocuments.some(item => item.id === id))
  materialDocuments.value = restoreMaterialDocuments(record.materialDocuments)
  selectedOutputDocumentIds.value = validOutputDocumentIds(record.selectedOutputDocumentIds)
  generatedDocuments.value = Array.isArray(record.generatedDocuments) ? record.generatedDocuments : []
  selectedAffectiveGoalIds.value = validAffectiveGoalIds(record.selectedAffectiveGoalIds)
  selectedCognitiveGoalIds.value = validCognitiveGoalIds(record.selectedCognitiveGoalIds)
  lessonDraft.value = record.text
  promptOverride.value = null
  await nextTick()
  promptStale.value = false
  ready = true
  save()
}
async function request(endpoint, options = {}) {
  const response = await fetch(apiRoot + endpoint, { ...options, signal: AbortSignal.timeout(15_000) })
  const type = response.headers.get('content-type') || ''
  if (!type.includes('application/json')) throw new Error('Der lokale Dienst ist nicht erreichbar. Starte die Schulwebsite mit „npm run serve“ im Ordner „schule“.')
  const data = await response.json()
  if (!response.ok) throw Object.assign(new Error(data.error || 'Die Anfrage konnte nicht verarbeitet werden.'), { status: response.status })
  return data
}
async function checkService() {
  if (!aiLocal) { service.value = 'online'; return }
  service.value = 'checking'
  try { service.value = (await request('status')).available ? 'ready' : 'missing' }
  catch { service.value = 'offline' }
}
function schedulePoll() { clearTimeout(pollTimer); if (!disposed) pollTimer = setTimeout(poll, 1500) }
async function poll() {
  if (disposed || !jobId.value || pollInFlight) return
  pollInFlight = true
  try {
    const job = await request(`jobs/${jobId.value}`)
    if (disposed) return
    if (job.status === 'running') return
    busy.value = false
    jobId.value = ''
    if (job.status !== 'completed') { if (jobType.value === 'plan') { jobTarget.value = ''; jobMapping.value = '' } error.value = job.error || 'Codex konnte den Auftrag nicht abschließen.'; return }
    // Verlaufsplan-Vorschläge eigenständig behandeln: Fehler nicht als Storymapping-Antwort anzeigen
    if (jobType.value === 'plan') { await finishPlanJob(job.result); return }
    try {
      if (jobType.value === 'goal') {
        form.goal = job.result.trim(); refreshPrompt()
      } else if (jobType.value === 'features') {
        form.evidence = job.result.trim(); form.zienern = true; refreshPrompt()
      } else if (jobType.value === 'lesson') {
        if (!jobMapping.value || visibleStoryMapping.value !== jobMapping.value) throw new Error('Das Storymapping wurde während der Anfrage verändert.')
        lessonDraft.value = addSuggestedSubtasks(jobMapping.value, job.result)
        jobMapping.value = ''
        await nextTick()
        centerHeading.value?.focus()
        refreshPrompt()
      } else if (jobType.value === 'entry') {
        if (!jobMapping.value || visibleStoryMapping.value !== jobMapping.value) throw new Error('Das Storymapping wurde während der Anfrage verändert.')
        lessonDraft.value = replaceEntrySubtasks(jobMapping.value, job.result)
        jobMapping.value = ''
        await nextTick()
        centerHeading.value?.focus()
      } else if (jobType.value === 'task-adjust') {
        if (!jobMapping.value || visibleStoryMapping.value !== jobMapping.value) throw new Error('Das Storymapping wurde während der Anfrage verändert.')
        lessonDraft.value = replaceTaskSubtasks(jobMapping.value, job.result, jobTarget.value)
        jobMapping.value = ''
        jobTarget.value = ''
        await nextTick()
        centerHeading.value?.focus()
      } else if (jobType.value === 'review') {
        const result = parseReview(job.result, jobPerspectives.value)
        Object.assign(reviews, result)
        for (const id of Object.keys(result)) reviewSources[id] = jobSource.value
      } else {
        activeDraftId.value ||= crypto.randomUUID()
        // Accept an in-flight response from the previous format without losing its content.
        try { const old = parseDesign(job.result); lessonDraft.value = lessonText(form, old, old.notes) }
        catch { lessonDraft.value = job.result }
        await nextTick()
        centerHeading.value?.focus()
      }
      rawResponse.value = ''; error.value = ''
    } catch {
      rawResponse.value = job.result
      error.value = 'Die Antwort konnte nicht automatisch aufgeteilt werden. Deine bisherigen Texte bleiben erhalten; die vollständige Antwort findest du in der Mitte unter „Antwort im Original“.'
    }
  } catch (cause) {
    if (disposed) return
    busy.value = false
    if (cause.status === 404) { jobId.value = ''; error.value = cause.message }
    else error.value = `${cause.message} Du kannst den laufenden Auftrag erneut abrufen.`
  } finally { pollInFlight = false; if (!disposed && jobId.value && busy.value) schedulePoll() }
}
async function resumeJob() { if (jobId.value) { busy.value = true; error.value = ''; await poll() } }
async function submit(type) {
  if ((type !== 'review' && !canSend.value) || (type === 'review' && !canReview.value)) return
  jobType.value = type
  jobMapping.value = type === 'lesson' ? visibleStoryMapping.value : ''
  jobPerspectives.value = [...selectedPerspectives.value]
  jobSource.value = currentSource.value
  const submittedPrompt = type === 'review' ? reviewPrompt(form, classIds.value, lessonDraft.value, '', jobPerspectives.value) + '\n\n' + basicPreparationContext(form) + '\n' + lessonDesignContext(form) + materialDocumentContext(materialDocuments.value) + cognitiveGoalContext(selectedCognitiveGoalIds.value) + affectiveGoalContext(selectedAffectiveGoalIds.value) + outputDocumentContext([], { review: true }) + learningTheoryText.value : fullPrompt.value
  if (new TextEncoder().encode(submittedPrompt).length > 60_000) { error.value = 'Der Auftrag ist zu lang. Bitte weniger Dokumente auswählen oder kürzere Auszüge verwenden.'; return }
  busy.value = true; error.value = ''
  try {
    const job = await request('jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: submittedPrompt }) })
    jobId.value = job.id
    save(); schedulePoll()
  } catch (cause) { busy.value = false; error.value = cause.message }
}
const phaseChannel = new BroadcastChannel('school-phase-overview-v1')
// Je Ansicht ein eigenes Fenster: Admin (bearbeiten) und Präsentation (nur anzeigen)
const phaseOverviewWindows = {}
function publishPhaseOverview() {
  const phases = storyBoard.value?.phaseOverview || []
  const payload = { type: 'state', draftId: activeDraftId.value, phases: phases.map(phase => ({ ...phase })) }
  localStorage.setItem('school-phase-overview-v1', JSON.stringify(payload))
  phaseChannel.postMessage(payload)
}
phaseChannel.onmessage = event => {
  const data = event.data
  if (data?.type === 'request') { publishPhaseOverview(); return }
  // Abgelehnte Änderungen sofort zurücksetzen, damit die Übersicht nichts Ungespeichertes zeigt
  if (data?.draftId !== activeDraftId.value || phasesLocked.value) { publishPhaseOverview(); return }
  // Nur die Dauer wird übernommen; Text und Überschrift des Phasenscreens ändern das Storymapping nicht
  if (data.type === 'minutes') storyBoard.value?.setPhaseMinutes(data.index, data.value)
}
function openPhaseOverview(view = 'admin') {
  publishPhaseOverview()
  const open = phaseOverviewWindows[view]
  if (open && !open.closed) { open.focus(); return }
  phaseOverviewWindows[view] = window.open(`/unterricht-planen/phasenuebersicht?ansicht=${view}`, `unterricht-phasenuebersicht-${view}`)
  if (!phaseOverviewWindows[view]) error.value = 'Das Fenster konnte nicht geöffnet werden. Bitte Pop-ups erlauben.'
}
watch(() => [storyBoard.value?.phaseOverview, activeDraftId.value, boardVersion.value], () => {
  if (storyBoard.value) publishPhaseOverview()
}, { flush: 'post' })
onBeforeUnmount(() => phaseChannel.close())
function resizePlanFrame(event) {
  const frame = event.target
  const doc = frame.contentDocument
  if (!doc) return
  const resize = () => {
    const main = doc.querySelector('main')
    if (main) frame.style.height = `${Math.ceil(main.getBoundingClientRect().bottom + parseFloat(getComputedStyle(main).marginBottom))}px`
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(doc.querySelector('main') || doc.body)
  frame.addEventListener('load', () => observer.disconnect(), { once: true })
}
// Reiter des Verlaufsplans: „Vorlage“ (schreibgeschützt) und die Fassungen „Entwurf 1, 2, …“ dieses Unterrichtsentwurfs
const planVersions = ref({ versions: [], active: TEMPLATE_TAB })
const planBase = '/material/unterrichtsbaukasten/ausgabedokumente/verlaufsplan.html'
const activePlanId = computed(() => (planVersions.value.active === TEMPLATE_TAB ? '' : planVersions.value.active))
const planSrc = computed(() => (activePlanId.value ? `${planBase}?plan=${encodeURIComponent(activePlanId.value)}` : `${planBase}?vorlage=1`))
watch(activeDraftId, draftId => {
  try { planVersions.value = loadPlanVersions(localStorage, draftId) } catch { planVersions.value = { versions: [], active: TEMPLATE_TAB, next: 1 } }
}, { immediate: true })
// Fassungen, die in einem anderen Fenster angelegt oder gelöscht werden, sofort anzeigen (geöffneter Reiter bleibt)
function onPlanVersionsStorage(event) {
  if (event.key !== versionsKey(activeDraftId.value)) return
  const current = freshPlanVersions()
  const keep = planVersions.value.active
  const active = keep === TEMPLATE_TAB || current.versions.some(version => version.id === keep) ? keep : current.active
  planVersions.value = { ...current, active }
}
window.addEventListener('storage', onPlanVersionsStorage)
onBeforeUnmount(() => window.removeEventListener('storage', onPlanVersionsStorage))
// Vor jedem Schreiben frisch lesen: Ein zweites Baukasten-Fenster könnte inzwischen Fassungen angelegt haben
function freshPlanVersions() {
  try { return loadPlanVersions(localStorage, activeDraftId.value) } catch { return planVersions.value }
}
// Reiter sind gesperrt, solange ein Vorschlag erstellt oder geprüft wird
const planTabsLocked = computed(() => planBusy.value || planDialogOpen.value)
function selectPlanVersion(id, { force = false } = {}) {
  if (planTabsLocked.value && !force) return
  const current = freshPlanVersions()
  if (id !== TEMPLATE_TAB && !current.versions.some(version => version.id === id)) { planVersions.value = current; return }
  planVersions.value = { ...current, active: id }
  try { savePlanVersions(localStorage, activeDraftId.value, planVersions.value) } catch { /* Auswahl gilt dann nur bis zum Neuladen. */ }
}
function deletePlanVersion(version) {
  if (planTabsLocked.value) return
  if (!window.confirm(`„${versionLabel(version)}“ des Verlaufsplans löschen? Die Texte dieser Fassung gehen verloren.`)) return
  try { planVersions.value = removePlanVersion(localStorage, activeDraftId.value, freshPlanVersions(), version.id) }
  catch { error.value = 'Der Entwurf konnte nicht gelöscht werden.'; return }
  planNotice.value = `${versionLabel(version)} gelöscht.`
}
async function adjustEntrySubtasks() {
  if (busy.value || jobId.value || !entryGuidance.value.trim()) return
  if (service.value !== 'ready') { error.value = 'Der lokale Dienst ist nicht verfügbar. Bitte die Verbindung prüfen.'; return }
  const selected = entryTemplates.filter(item => entryIds.value.includes(item.id)).map(item => `${item.label}: ${item.description}`).join('; ') || 'nicht festgelegt'
  const requestText = `Passe ausschließlich die Subtasks der Exposition an. Nutze die zusätzlichen Angaben, den ausgewählten Einstieg und den bestehenden Unterrichtskontext. Gib ausschließlich JSON ohne Markdown zurück: {"subtasks":["Als Schüler will ich …"]}. Gib ein bis sechs kurze, konkrete Subtasks aus; die Liste ersetzt die bisherigen Expositions-Subtasks. Ändere keine anderen Karten und erfinde keine Materialien oder Links.

${basicPreparationContext(form)}
Klasse: ${classes.filter(item => classIds.value.includes(item.id)).map(item => item.label).join(', ') || 'nicht angegeben'}
Lernziel: ${form.goal || 'nicht angegeben'}
Ausgewählter Einstieg: ${selected}
Zusätzliche Informationen: ${entryGuidance.value.trim()}

Bestehendes Storymapping:
${visibleStoryMapping.value}`
  if (new TextEncoder().encode(requestText).length > 60_000) { error.value = 'Der Auftrag ist zu lang. Bitte die zusätzlichen Informationen kürzen.'; return }
  jobType.value = 'entry'
  jobMapping.value = visibleStoryMapping.value
  busy.value = true; error.value = ''
  try {
    const job = await request('jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: requestText }) })
    jobId.value = job.id
    save(); schedulePoll()
  } catch (cause) { busy.value = false; error.value = cause.message }
}
const taskNames = { erarbeitung: 'Steigende Handlung: Erarbeitung', hoehepunkt: 'Höhepunkt: Sicherung & Erkenntnisgewinn', katastrophe: 'Lösung: Abschluss & Ausblick' }
async function adjustTaskSubtasks(key) {
  if (busy.value || jobId.value || !taskNames[key] || !taskGuidance[key].trim()) return
  if (service.value !== 'ready') { error.value = 'Der lokale Dienst ist nicht verfügbar. Bitte die Verbindung prüfen.'; return }
  const requestText = `Passe ausschließlich die Subtasks von „${taskNames[key]}“ an. Nutze die zusätzlichen Angaben und den Unterrichtskontext. Gib ausschließlich JSON ohne Markdown zurück: {"subtasks":["Als Schüler will ich …"]}. Gib ein bis sechs kurze, konkrete Subtasks aus; die Liste ersetzt die bisherigen Subtasks dieser Karte. Ändere keine anderen Karten und erfinde keine Materialien oder Links.

${basicPreparationContext(form)}
Klasse: ${classes.filter(item => classIds.value.includes(item.id)).map(item => item.label).join(', ') || 'nicht angegeben'}
Lernziel: ${form.goal || 'nicht angegeben'}
Lehr-Lern-Arrangement: ${form.arrangement || 'nicht angegeben'}
Zusätzliche Informationen: ${taskGuidance[key].trim()}

Bestehendes Storymapping:
${visibleStoryMapping.value}`
  if (new TextEncoder().encode(requestText).length > 60_000) { error.value = 'Der Auftrag ist zu lang. Bitte die zusätzlichen Informationen kürzen.'; return }
  jobType.value = 'task-adjust'
  jobTarget.value = key
  jobMapping.value = visibleStoryMapping.value
  busy.value = true; error.value = ''
  try {
    const job = await request('jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: requestText }) })
    jobId.value = job.id
    save(); schedulePoll()
  } catch (cause) { busy.value = false; error.value = cause.message }
}
// Verlaufsplan aus dem Storymapping vorschlagen: Codex erstellt einen Vorschlag,
// der Zelle für Zelle angezeigt und nur nach Bestätigung übernommen wird.
const planFrame = ref(null)
const planProposal = ref([])
const planDialogOpen = ref(false)
const planNotice = ref('')
const planStale = ref(false)
// Hinweis zur Zeitplanung im Vorschlag: { severity, text } oder null
const planTiming = ref(null)
function describeSchedule(schedule) {
  if (schedule.start === null) return { severity: 'warn', text: 'Kein Stundenbeginn gefunden. Trage im Verlaufsplan unter „Stunde“ die Uhrzeit ein (z. B. „10:35–11:20“), dann werden die Anfangszeiten der Phasen berechnet.' }
  if (schedule.rows.some(row => !row.minutes)) return { severity: 'warn', text: 'Nicht für alle Phasen ist eine Dauer bekannt. Anfangszeiten werden nur bis zur ersten Phase ohne Dauer berechnet.' }
  const end = formatClock(schedule.start + schedule.total)
  if (schedule.lessonMinutes !== null && schedule.total !== schedule.lessonMinutes) {
    const difference = schedule.total - schedule.lessonMinutes
    return { severity: 'warn', text: `Die Phasen ergeben ${schedule.total} Min. (Ende ${end}), die Stunde dauert laut „Stunde“ ${schedule.lessonMinutes} Min. (${difference > 0 ? `${difference} Min. zu viel` : `${-difference} Min. zu wenig`}).` }
  }
  return { severity: 'info', text: `Anfangszeiten berechnet ab ${formatClock(schedule.start)}: ${schedule.total} Min., Ende ${end}.` }
}
const planBusy = computed(() => busy.value && jobType.value === 'plan')
const canProposePlan = computed(() => service.value === 'ready' && !busy.value && !jobId.value && Boolean(activeDraftId.value) && Boolean(lessonDraft.value.trim()))
// 4: Statusmeldung gehört zum jeweiligen Entwurf
watch(activeDraftId, () => { planNotice.value = '' })
function planApi() {
  try { return planFrame.value?.contentWindow?.verlaufsplanApi || null } catch { return null }
}
// Nur die Phasendauer wird übernommen. Überschriften und Texte der Phasenübersicht sind schülergerecht formuliert
// und gehören nicht in den Verlaufsplan; die Inhalte liest Codex direkt aus dem Storymapping.
function planMinutes() {
  return (storyBoard.value?.phaseOverview || []).slice(0, 5).map(phase => phase.minutes || null)
}
// Nach einem Neuladen ist das iframe evtl. noch nicht bereit
async function waitForPlanApi(timeoutMs = 8000) {
  const expected = new URL(planSrc.value, location.origin).search
  const ready = () => { try { return planFrame.value?.contentWindow?.location.search === expected ? planApi() : null } catch { return null } }
  for (let waited = 0; waited < timeoutMs; waited += 100) {
    if (ready()) return ready()
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  return null
}
async function proposePlan() {
  if (!canProposePlan.value) return
  planNotice.value = ''
  const template = planApi()?.structure('template')
  if (!template?.rows?.length) { error.value = 'Der Verlaufsplan ist noch nicht geladen. Bitte kurz warten und erneut versuchen.'; return }
  const requestText = planProposalPrompt({
    storyMapping: visibleStoryMapping.value,
    goal: form.goal,
    className: classes.filter(item => classIds.value.includes(item.id)).map(item => item.label).join(', '),
    arrangement: form.arrangement,
    socialForm: socialForms.find(item => item.id === form.socialForm)?.label || '',
    mediaMaterials: form.mediaMaterials,
    goalContext: cognitiveGoalContext(selectedCognitiveGoalIds.value) + affectiveGoalContext(selectedAffectiveGoalIds.value),
    minutes: planMinutes(),
    template
  })
  if (new TextEncoder().encode(requestText).length > 60_000) { error.value = 'Der Auftrag ist zu lang. Bitte das Storymapping kürzen.'; return }
  jobType.value = 'plan'
  jobTarget.value = activeDraftId.value
  jobMapping.value = visibleStoryMapping.value
  // Reiter, für den der Vorschlag erstellt wird (Grundlage für Vergleich und neuen Entwurf)
  jobSource.value = planVersions.value.active
  busy.value = true; error.value = ''
  try {
    const job = await request('jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: requestText }) })
    jobId.value = job.id
    save(); schedulePoll()
  } catch (cause) { busy.value = false; jobTarget.value = ''; jobMapping.value = ''; error.value = cause.message }
}
async function finishPlanJob(result) {
  const draft = jobTarget.value
  const mapping = jobMapping.value
  const base = jobSource.value || TEMPLATE_TAB
  jobTarget.value = ''; jobMapping.value = ''; jobSource.value = ''
  try {
    if (draft !== activeDraftId.value) throw new Error('Der Vorschlag gehört zu einem anderen Entwurf.')
    // Zum Ausgangsreiter zurückkehren, falls inzwischen ein anderer geöffnet ist
    if (base !== planVersions.value.active) {
      if (base !== TEMPLATE_TAB && !freshPlanVersions().versions.some(version => version.id === base)) throw new Error('Der Entwurf, für den der Vorschlag erstellt wurde, wurde gelöscht.')
      selectPlanVersion(base, { force: true })
      await nextTick()
    }
    const api = await waitForPlanApi()
    if (!api) throw new Error('Der Verlaufsplan ist nicht geladen.')
    showPlanProposal(api, parsePlanProposal(result), mapping !== visibleStoryMapping.value)
    error.value = ''
  } catch (cause) {
    error.value = `Vorschlag für den Verlaufsplan: ${cause.message} Bitte erneut vorschlagen lassen; der Verlaufsplan ist unverändert.`
  }
}
function showPlanProposal(api, proposal, stale = false) {
  const structure = api.structure()
  const changes = planChanges(structure, proposal, planMinutes(), planLimits(api.structure('template')))
  planStale.value = stale
  planTiming.value = describeSchedule(planSchedule(structure, planMinutes()))
  if (!changes.length) { planNotice.value = 'Der Vorschlag entspricht bereits dem aktuellen Verlaufsplan.'; return }
  planProposal.value = changes.map(change => ({ ...change, selected: true }))
  planDialogOpen.value = true
}
function setAllPlanChanges(selected) { planProposal.value.forEach(change => { change.selected = selected }) }
// Übernehmen legt einen neuen Entwurf an: Kopie des geöffneten Reiters plus ausgewählte Felder.
// Die bisher geöffnete Fassung bleibt unverändert erhalten.
function applyPlanProposal() {
  const chosen = planProposal.value.filter(change => change.selected)
  const api = planApi()
  if (!api?.cells) { error.value = 'Der Verlaufsplan ist nicht geladen. Der Vorschlag wurde nicht übernommen.'; return }
  if (!chosen.length) { discardPlanProposal(); return }
  const cells = api.cells()
  for (const change of chosen) if (change.index >= 0 && change.index < cells.length) cells[change.index] = change.newHtml
  try {
    const { state, version } = addPlanVersion(localStorage, activeDraftId.value, freshPlanVersions(), cells)
    planVersions.value = state
    planNotice.value = `${versionLabel(version)} angelegt: ${chosen.length} ${chosen.length === 1 ? 'Feld' : 'Felder'} übernommen.`
  } catch (cause) { error.value = `Der Entwurf konnte nicht angelegt werden: ${cause.message}`; return }
  planDialogOpen.value = false
  planProposal.value = []
}
// PDF-Download des Verlaufsplans (aktueller Stand aus dem iframe, inklusive Fettschrift und Spaltenbreiten)
const planPdfBusy = ref(false)
async function downloadPlanPdf() {
  if (planPdfBusy.value) return
  const api = planApi()
  if (!api?.exportData) { error.value = 'Der Verlaufsplan ist noch nicht geladen. Bitte kurz warten und erneut versuchen.'; return }
  planPdfBusy.value = true
  try {
    const { exportVerlaufsplanPdf } = await import('./exportVerlaufsplanPdf.js')
    const topic = (form.topic || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60)
    await exportVerlaufsplanPdf(api.exportData(), `Verlaufsplan${topic ? ` – ${topic}` : ''}.pdf`)
  } catch (cause) { error.value = `Der Verlaufsplan konnte nicht als PDF gespeichert werden: ${cause.message}` }
  finally { planPdfBusy.value = false }
}
function discardPlanProposal() {
  planDialogOpen.value = false
  planProposal.value = []
  planNotice.value = 'Vorschlag verworfen. Der Verlaufsplan ist unverändert.'
}

const promptInput = ref(null)
async function resizePrompt() {
  await nextTick()
  const element = promptInput.value?.$el
  if (!element?.offsetParent) return
}
watch(prompt, resizePrompt, { flush: 'post' })
onMounted(async () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (saved?.form) {
      workflowStep.value = ['goal', 'features', 'lesson', 'design'].includes(saved.workflowStep) ? saved.workflowStep : (saved.form.goal ? 'design' : 'goal')
      materialDocuments.value = restoreMaterialDocuments(saved.materialDocuments)
      selectedOutputDocumentIds.value = validOutputDocumentIds(saved.selectedOutputDocumentIds)
      generatedDocuments.value = Array.isArray(saved.generatedDocuments) ? saved.generatedDocuments : []
      selectedAffectiveGoalIds.value = validAffectiveGoalIds(saved.selectedAffectiveGoalIds)
      selectedCognitiveGoalIds.value = validCognitiveGoalIds(saved.selectedCognitiveGoalIds)
      draftHistory.value = restoreHistory(saved.draftHistory)
      activeDraftId.value = typeof saved.activeDraftId === 'string' && draftHistory.value.some(item => item.id === saved.activeDraftId) ? saved.activeDraftId : crypto.randomUUID()
      selectedTheoryIds.value = Array.isArray(saved.selectedTheoryIds)
        ? saved.selectedTheoryIds.filter(id => learningTheoryDocuments.some(item => item.id === id))
        : []
      const defaults = initialForm()
      for (const key of Object.keys(defaults)) if (typeof saved.form[key] === typeof defaults[key]) form[key] = saved.form[key]
      classIds.value = (Array.isArray(saved.classIds) ? saved.classIds : [form.classId]).filter(id => classes.some(item => item.id === id))
      entryIds.value = (Array.isArray(saved.entryIds) ? saved.entryIds : [form.entry]).filter(id => entryTemplates.some(item => item.id === id))
      if (!endings.some(item => item.value === form.ending)) form.ending = 'return'
      if (!templates.some(item => item.value === form.template)) form.template = 'auto'
      skillOverride.value = typeof saved.skills === 'string' ? saved.skills : null
      activityOverride.value = typeof saved.activity === 'string' ? saved.activity : null
      // Keep the former full draft and old manual prompt available after the layout migration.
      legacyDraft.value = typeof saved.legacyDraft === 'string' ? saved.legacyDraft : typeof saved.draft === 'string' ? saved.draft : ''
      if (saved.version === 2) {
        for (const id of ['entry', 'main', 'end']) phases[id] = typeof saved.phases?.[id] === 'string' ? saved.phases[id] : null
        promptOverride.value = typeof saved.prompt === 'string' && !/Teilfähigkeiten, die in der Stunde|Ausgabeformat für die drei bearbeitbaren Bereiche|Unterrichtsstruktur \(/.test(saved.prompt) ? saved.prompt : null
        notes.value = typeof saved.notes === 'string' ? saved.notes : ''
        entryGuidance.value = typeof saved.entryGuidance === 'string' ? saved.entryGuidance : ''
        for (const key of Object.keys(taskGuidance)) taskGuidance[key] = typeof saved.taskGuidance?.[key] === 'string' ? saved.taskGuidance[key] : ''
        jobTarget.value = typeof saved.jobTarget === 'string' ? saved.jobTarget : ''
        lessonDraft.value = typeof saved.lessonDraft === 'string' ? saved.lessonDraft : ['entry', 'main', 'end'].every(id => typeof phases[id] === 'string' && phases[id].trim()) ? lessonText(form, phases, notes.value) : ''
        rawResponse.value = typeof saved.rawResponse === 'string' ? saved.rawResponse : ''
        selectedPerspectives.value = Array.isArray(saved.selectedPerspectives) ? saved.selectedPerspectives.filter(id => perspectives.some(item => item.id === id)) : ['students']
        for (const item of perspectives) {
          if (typeof saved.reviews?.[item.id] === 'string') reviews[item.id] = saved.reviews[item.id]
          if (typeof saved.reviewSources?.[item.id] === 'string') reviewSources[item.id] = saved.reviewSources[item.id]
        }
      } else if (typeof saved.prompt === 'string') {
        legacyDraft.value += `\n\n## Bisheriger manueller Prompt\n\n${saved.prompt}`
      }
      jobId.value = saved.jobType !== 'output-document' && /^[a-f0-9-]{36}$/.test(saved.jobId) ? saved.jobId : ''
      jobType.value = ['review', 'goal', 'features', 'lesson', 'entry', 'task-adjust', 'plan'].includes(saved.jobType) ? saved.jobType : 'design'
      jobPerspectives.value = Array.isArray(saved.jobPerspectives) ? saved.jobPerspectives.filter(id => perspectives.some(item => item.id === id)) : []
      jobSource.value = typeof saved.jobSource === 'string' ? saved.jobSource : ''
      jobMapping.value = typeof saved.jobMapping === 'string' ? saved.jobMapping : ''
      await nextTick(); promptStale.value = promptOverride.value !== null && Boolean(saved.promptStale)
    }
  } catch { storageError.value = 'Die gespeicherten Eingaben konnten nicht vollständig geladen werden.' }
  ready = true
  archiveDraft()
  if (legacyDraft.value.trim() && !draftHistory.value.some(item => item.text === legacyDraft.value)) {
    draftHistory.value.push({ id: crypto.randomUUID(), title: 'Bisheriger Unterrichtsentwurf', text: legacyDraft.value, isExample: false })
  }
  save()
  syncDrafts()
  await checkService()
  if (jobId.value && aiLocal) await resumeJob()
})
onActivated(() => { disposed = false; if (ready) syncDrafts(); if (ready && jobId.value && aiLocal) resumeJob() })
onDeactivated(() => { disposed = true; clearTimeout(pollTimer); save() })
onBeforeUnmount(() => { disposed = true; clearTimeout(pollTimer); if (pushTimer) { clearTimeout(pushTimer); pushDrafts() } save() })
</script>

<template>
  <main class="builder-page">
    <div class="builder-shell">
      <RouterLink to="/" class="back">← Unterricht planen</RouterLink>
      <header class="page-header"><p class="eyebrow">UNTERRICHT PLANEN</p><div class="page-title-row"><h1>Unterricht planen</h1><Button label="Neuer Unterrichtsentwurf" outlined :disabled="busy || !!jobId" @click="newLessonDraft" /></div></header>
      <Message v-if="storageError" severity="warn" :closable="false">{{ storageError }}</Message>
      <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
      <div v-if="busy" class="job-status" role="status">{{ jobType === 'review' ? 'Codex prüft den aktuellen Unterrichtsentwurf aus den ausgewählten Sichtweisen …' : 'Codex bearbeitet deinen aktuellen Auftrag …' }}</div>
      <Message v-if="!aiLocal" severity="info" :closable="false">Online lassen sich die Unterrichtsentwürfe ansehen und bearbeiten. Die mit „Nur lokal“ markierten KI-Funktionen benötigen den lokalen Codex-Dienst und stehen nur bei <code>npm run serve</code> zur Verfügung.</Message>
      <Button v-if="jobId && !busy" label="Auftrag erneut abrufen" outlined @click="resumeJob" />

      <div class="builder-columns">
        <section class="prerequisites column"><div class="column-heading"><p class="eyebrow">01 · GRUNDLAGE</p><h2>Grundsätzliches klären</h2></div>
          <Panel header="Lehrpläne" toggleable collapsed class="choice-panel">
            <nav class="lesson-plan-links" aria-label="Lehrpläne">
              <a href="/lehrplaene/Lehrplan_GMT.pdf" target="_blank" rel="noopener noreferrer">Lehrplan GMT (PDF) ↗</a>
              <Button label="3TGG · Eingangsklasse" text class="theory-trigger" aria-haspopup="dialog" @click="gmtDialogOpen = true" />
              <a href="/lehrplaene/Lehrplan_BKGD.pdf" target="_blank" rel="noopener noreferrer">Lehrplan BKGD (PDF) ↗</a>
              <a href="/lehrplaene/Lehrplan_BFS_Drucktechnik_Medientechnik.pdf" target="_blank" rel="noopener noreferrer">Lehrplan BFS – Drucktechnik / Medientechnik (PDF) ↗</a>
            </nav>
          </Panel>
          <div v-for="field in basicPreparationFields" :key="field.key" class="field">
            <label :for="`preparation-${field.key}`">{{ field.label }}</label>
            <Textarea :id="`preparation-${field.key}`" v-model="form[field.key]" rows="3" auto-resize />
          </div>
          <div class="column-prompt"><div class="prompt-heading"><div class="prompt-status"><strong>Prompt</strong><span class="service-status" role="status">{{ service === 'online' ? 'KI nur lokal verfügbar' : service === 'ready' ? 'Lokaler Dienst bereit' : service === 'checking' ? 'Verbindung wird geprüft …' : service === 'missing' ? 'Codex nicht gefunden' : 'Dienst nicht erreichbar' }}</span><Button v-if="service === 'missing' || service === 'offline'" label="Erneut prüfen" text size="small" @click="checkService" /></div><Button label="› Prompt öffnen" outlined size="small" aria-haspopup="dialog" :disabled="busy || !!jobId" @click="openStepPrompt('goal')" /></div><Message v-if="workflowStep === 'goal' && promptStale" severity="warn" :closable="false">Die Vorgaben haben sich geändert. Bitte den Prompt prüfen.</Message></div>
          <Button label="Lernziel vorschlagen" class="goal-suggestion-button" :loading="busy && jobType === 'goal'" :disabled="busy || !!jobId || !aiLocal" @click="startNewGoal" /><span v-if="!aiLocal" class="local-only" title="Diese KI-Funktion benötigt den lokalen Codex-Dienst und steht online nicht zur Verfügung.">Nur lokal</span><p v-if="workflowStep === 'goal' && !form.topic.trim()" class="help">Ergänze zuerst das Thema.</p>
        </section>
        <section class="prerequisites column"><div class="column-heading"><p class="eyebrow">02 · LERNZIEL</p><h2>Didaktisch vorbereiten</h2></div>
            <div class="field"><label for="learning-goal">Was sollen die SuS am Ende können?</label><Textarea id="learning-goal" v-model="form.goal" rows="5" auto-resize /><Button label="Merkmale vorschlagen" class="goal-suggestion-button" :disabled="!aiLocal" @click="startFeatureSuggestion" /><span v-if="!aiLocal" class="local-only" title="Diese KI-Funktion benötigt den lokalen Codex-Dienst und steht online nicht zur Verfügung.">Nur lokal</span></div>
            <div class="field"><label for="lesson-requirements">Vorgaben</label><Textarea id="lesson-requirements" v-model="form.requirements" rows="4" auto-resize /></div>
              <div class="goal-types" role="group" aria-label="Lernzieltypen und Anforderungsbereiche">
                <Button label="Kognitiv" text class="theory-trigger" aria-label="Kognitive Lernziele" aria-haspopup="dialog" @click="cognitiveDialogOpen = true" />
                <Button label="Affektiv" text class="theory-trigger" aria-label="Affektive Lernziele" aria-haspopup="dialog" @click="affectiveDialogOpen = true" />
                <Button label="EPA (Einheitliche Prüfungsanforderungen in der Abiturprüfung)" text class="theory-trigger" aria-label="EPA (Einheitliche Prüfungsanforderungen in der Abiturprüfung)" aria-haspopup="dialog" @click="epaDialogOpen = true" />
              </div>
              <ul v-if="cognitiveSelection.length" class="cognitive-selection"><li v-for="goal in cognitiveSelection" :key="goal.id">{{ goal.level }} – {{ goal.text }}</li></ul>
              <ul v-if="affectiveSelection.length" class="cognitive-selection"><li v-for="goal in affectiveSelection" :key="goal.id">{{ goal.category }} – {{ goal.text }}</li></ul>
          <div class="field"><label for="goal-features">Merkmale des Lernziels</label><Textarea id="goal-features" v-model="form.evidence" rows="5" auto-resize placeholder="Merkmale vorschlagen lassen oder selbst bearbeiten" /></div>
          <div class="column-prompt"><div class="prompt-heading"><div class="prompt-status"><strong>Prompt</strong><span class="service-status" role="status">{{ service === 'online' ? 'KI nur lokal verfügbar' : service === 'ready' ? 'Lokaler Dienst bereit' : service === 'checking' ? 'Verbindung wird geprüft …' : service === 'missing' ? 'Codex nicht gefunden' : 'Dienst nicht erreichbar' }}</span><Button v-if="service === 'missing' || service === 'offline'" label="Erneut prüfen" text size="small" @click="checkService" /></div><Button label="› Prompt öffnen" outlined size="small" aria-haspopup="dialog" :disabled="busy || !!jobId" @click="openStepPrompt('lesson')" /></div><Message v-if="workflowStep === 'lesson' && promptStale" severity="warn" :closable="false">Die Vorgaben haben sich geändert. Bitte den Prompt prüfen.</Message></div>
          <div class="actions"><Button label="Unterricht vorschlagen" class="goal-suggestion-button" :loading="busy && jobType === 'lesson'" :disabled="busy || !!jobId || !aiLocal" @click="startLessonSuggestion" /><span v-if="!aiLocal" class="local-only" title="Diese KI-Funktion benötigt den lokalen Codex-Dienst und steht online nicht zur Verfügung.">Nur lokal</span></div><p v-if="workflowStep === 'lesson' && !form.goal.trim()" class="help">Ergänze zuerst das Lernziel.</p>
        </section>

      </div>
      <Dialog v-model:visible="promptDialogOpen" :header="workflowStep === 'goal' ? 'Prompt · Lernziel vorschlagen' : workflowStep === 'lesson' ? 'Prompt · Unterricht vorschlagen' : 'Aktueller Prompt'" modal dismissable-mask :style="{ width: 'min(780px, calc(100vw - 32px))' }">
        <label for="lesson-prompt" class="sr-only">Bearbeitbarer Prompt für Codex</label><Textarea id="lesson-prompt" ref="promptInput" v-model="prompt" rows="12" class="prompt-input" style="width: 100%; box-sizing: border-box; min-height: 240px; max-height: 50vh; overflow-y: auto; resize: vertical;" />
        <Message v-if="promptStale" severity="warn" :closable="false">Die Vorgaben haben sich geändert. Aktualisiere den Prompt oder behalte den manuellen Prompt.</Message>
        <div class="actions"><Button v-if="promptOverride !== null" label="Aus Eingaben aktualisieren" size="small" outlined @click="refreshPrompt" /><Button v-if="promptStale" label="Manuellen Prompt beibehalten" size="small" outlined @click="promptStale = false" /></div>
      </Dialog>
      <section class="mapping-section" aria-labelledby="proposal-heading"><div class="column-heading"><p class="eyebrow">STUNDENENTWURF</p><div class="mapping-heading-row"><h2 id="proposal-heading" ref="centerHeading" tabindex="-1">Aktuelles Storymapping</h2><Button label="Als PDF herunterladen" outlined size="small" @click="storyBoard?.exportPdf()" /></div></div>
        <p v-if="!lessonDraft" class="help">Das Grundgerüst ist noch unausgefüllt. Ergänze passende Handlungsschritte oder erstelle einen Vorschlag.</p>
          <StoryMappingBoard :key="boardVersion" ref="storyBoard" v-model:text="visibleStoryMapping" v-model:entry-ids="entryIds" v-model:entry-guidance="entryGuidance" @adjust-entry="adjustEntrySubtasks" :task-guidance="taskGuidance" @update:task-guidance="value => Object.assign(taskGuidance, value)" @adjust-task="adjustTaskSubtasks" v-model:class-ids="classIds" v-model:arrangement="form.arrangement" :arrangement-descriptions="arrangementDescriptions" :readonly="phasesLocked" />
          <Panel header="Verlaufsplan" toggleable style="margin-top: 24px">
            <Button :label="planBusy ? 'Vorschlag wird erstellt …' : 'Aus Storymapping vorschlagen'" :loading="planBusy" :disabled="!canProposePlan && !planBusy" size="small" style="margin-right: 12px" title="Codex schlägt Inhalte für den Verlaufsplan vor. Du entscheidest danach Feld für Feld, was übernommen wird." @click="proposePlan" /><span v-if="!aiLocal" class="local-only" style="margin-right: 12px" title="Diese KI-Funktion benötigt den lokalen Codex-Dienst und steht online nicht zur Verfügung.">Nur lokal</span>
            <Button :label="planPdfBusy ? 'PDF wird erstellt …' : 'Als PDF herunterladen'" :loading="planPdfBusy" outlined size="small" style="margin-right: 12px" @click="downloadPlanPdf" />
            <a :href="planSrc" target="_blank" rel="noopener noreferrer">{{ activePlanId ? 'Entwurf in neuem Fenster öffnen' : 'Vorlage in neuem Fenster öffnen' }}</a>
            <div class="plan-tabs" role="tablist" aria-label="Fassungen des Verlaufsplans">
              <button type="button" role="tab" class="plan-tab" :class="{ active: !activePlanId }" :aria-selected="!activePlanId" :disabled="planTabsLocked" @click="selectPlanVersion(TEMPLATE_TAB)">Vorlage</button>
              <div v-for="version in planVersions.versions" :key="version.id" class="plan-tab" :class="{ active: planVersions.active === version.id }">
                <button type="button" role="tab" class="plan-tab-label" :aria-selected="planVersions.active === version.id" :disabled="planTabsLocked" @click="selectPlanVersion(version.id)">{{ versionLabel(version) }}</button>
                <button type="button" class="plan-tab-delete" :aria-label="`${versionLabel(version)} löschen`" :title="`${versionLabel(version)} löschen`" :disabled="planTabsLocked" @click="deletePlanVersion(version)"><PhX :size="14" weight="bold" /></button>
              </div>
            </div>
            <p v-if="planNotice" class="help plan-notice" role="status">{{ planNotice }}</p>
            <iframe ref="planFrame" :key="`${activeDraftId}-${planVersions.active}-${boardVersion}`" :src="planSrc" :title="activePlanId ? 'Verlaufsplan, Entwurf' : 'Verlaufsplan, Vorlage'" scrolling="no" @load="resizePlanFrame" style="display: block; width: 100%; height: 0; margin-top: 12px; border: 1px solid #dce3dd"></iframe>
          </Panel>
          <Panel header="Phasenübersicht" toggleable style="margin-top: 24px">
            <div class="phase-view-buttons">
              <Button label="Admin-Ansicht öffnen" outlined size="small" title="Texte, Vorschautexte und Dauer bearbeiten" @click="openPhaseOverview('admin')" />
              <Button label="Präsentationsansicht öffnen" size="small" title="Für die Klasse: Texte sind schreibgeschützt, Timer und Präsentation bleiben bedienbar" @click="openPhaseOverview('praesentation')" />
            </div>
            <div class="phase-overview">
              <article v-for="(phase, index) in storyBoard?.phaseOverview || []" :key="index" class="phase-overview-card">
                <span class="phase-overview-number">{{ index + 1 }} · {{ phase.minutes ? `${phase.minutes} Min.` : 'Dauer offen' }}</span>
                <h4>{{ phase.heading }}</h4>
                <label class="phase-duration">Dauer in Minuten
                  <input type="number" min="1" max="720" step="1" :value="phase.minutes ?? ''" :disabled="phasesLocked" :aria-label="`Dauer für ${phase.heading} in Minuten`" @change="event => { if (!storyBoard?.setPhaseMinutes(index, event.target.value)) event.target.value = phase.minutes ?? '' }" />
                </label>
                <p v-if="phase.text"><StoryText :text="phase.text" /></p>
              </article>
            </div>
          </Panel>
          <Panel header="Vergangene Unterrichtsentwürfe" toggleable collapsed class="history-panel">
            <p v-if="syncLabel" class="help sync-status" :class="{ 'sync-error': syncState === 'error' }" role="status">{{ syncLabel }}<Button v-if="syncState === 'error'" label="Erneut abgleichen" text size="small" @click="syncDrafts" /></p>
            <p v-if="!draftHistory.length" class="help">Keine gespeicherten Unterrichtsentwürfe vorhanden.</p>
            <div class="history-list">
              <div v-for="record in draftHistory" :key="record.id" class="history-entry">
                <div><h3>{{ record.title }}</h3><p v-if="record.isExample" class="history-caption">Beispiel · Platzhalter</p><p v-else class="history-caption">Gespeicherter Unterrichtsentwurf</p></div>
                <div class="history-actions">
                <Button :label="activeDraftId === record.id ? 'Geöffnet' : 'Öffnen'" :disabled="busy || activeDraftId === record.id" outlined size="small" :aria-label="`${record.title} öffnen`" @click="openDraft(record)" />
                  <Button label="Löschen" severity="danger" text size="small" :disabled="busy" :aria-label="`${record.title} löschen`" @click="requestDeleteDraft(record)" />
                </div>
              </div>
            </div>
          </Panel>
          <Panel v-if="rawResponse" header="Antwort im Original" toggleable class="notes-panel"><label for="raw-response" class="sr-only">Vollständige Antwort bearbeiten</label><Textarea id="raw-response" v-model="rawResponse" rows="12" /></Panel>
          <Panel v-if="legacyDraft" header="Bisheriger vollständiger Entwurf" toggleable collapsed class="notes-panel"><p class="help">Dein Entwurf aus der vorherigen Ansicht bleibt hier erhalten.</p><label for="legacy-draft" class="sr-only">Bisherigen Entwurf bearbeiten</label><Textarea id="legacy-draft" v-model="legacyDraft" rows="12" /></Panel>
          
      </section>
      <details class="review-details"><summary>Unterricht aus verschiedenen Sichtweisen prüfen</summary>
        <aside class="review column" aria-labelledby="review-heading">
          <div class="column-heading"><p class="eyebrow">03 · UNTERRICHT PRÜFEN</p><h2 id="review-heading">Unterricht aus bestimmten Sichtweisen prüfen</h2></div>
          <div v-for="item in perspectives" :key="item.id" class="perspective-card">
            <div class="perspective-header">
              <div class="checkbox-row"><Checkbox v-model="selectedPerspectives" :input-id="`perspective-${item.id}`" :value="item.id" /><label :for="`perspective-${item.id}`">{{ item.label }}</label></div>
              <Button text rounded size="small" :aria-label="`${item.label}: ${expandedPerspectives.includes(item.id) ? 'zuklappen' : 'aufklappen'}`" :aria-expanded="expandedPerspectives.includes(item.id)" :aria-controls="`perspective-content-${item.id}`" @click="togglePerspective(item.id)"><PhCaretDown :size="16" :class="{ 'caret-open': expandedPerspectives.includes(item.id) }" /></Button>
            </div>
            <div v-if="expandedPerspectives.includes(item.id)" :id="`perspective-content-${item.id}`">
              <p class="perspective-question">{{ item.question }}</p>
              <template v-if="reviews[item.id]"><p v-if="isReviewStale(item.id)" class="stale-note">Der Entwurf wurde seit dieser Prüfung geändert.</p><label :for="`review-${item.id}`" class="sr-only">{{ item.label }}: Prüfung bearbeiten</label><Textarea :id="`review-${item.id}`" v-model="reviews[item.id]" rows="7" auto-resize /></template>
            </div>
          </div>
          <Button label="Ausgewählte Sichtweisen prüfen" :loading="busy && jobType === 'review'" :disabled="!canReview" @click="submit('review')" /><span v-if="!aiLocal" class="local-only" title="Diese KI-Funktion benötigt den lokalen Codex-Dienst und steht online nicht zur Verfügung.">Nur lokal</span><p v-if="!hasDesign" class="help">Entwirf zuerst die Stunde.</p><p v-else-if="!selectedPerspectives.length" class="help">Wähle mindestens eine Sichtweise aus.</p>
        </aside>
      </details>
      <p><a href="/material/unterricht-planen/Vorlage_Langform.docx" download="Vorlage_Langform.docx">Vorlage Langform (Word) herunterladen</a></p>
      <p><RouterLink to="/stoffverteilungsplaene">Stoffverteilungspläne öffnen</RouterLink></p>
      <Panel header="Verlaufspläne" toggleable collapsed class="choice-panel">
        <nav class="lesson-plan-links" aria-label="Verlaufspläne">
          <RouterLink :to="{ name: 'verlaufsplan-repraesentationsformen-von-zeichen' }">Repräsentationsformen von Zeichen</RouterLink>
          <RouterLink to="/verlaufsplaene/3d-druck">3D Druck</RouterLink>
          <RouterLink to="/verlaufsplaene/gesetz-der-geschlossenheit">Gesetz der Geschlossenheit</RouterLink>
          <RouterLink to="/verlaufsplaene/kopierstempel-in-photoshop">Kopierstempel in Photoshop</RouterLink>
        </nav>
      </Panel>
      <section class="theories-area" aria-label="Lerntheorien für die Unterrichtsplanung">
        <Panel header="Lerntheorien" toggleable collapsed class="theories-panel">
          <p class="theories-intro">Lerntheorien für den Unterrichtsvorschlag auswählen. Der Name öffnet die Beschreibung.</p>
          <div class="theories-grid">
            <div v-for="document in learningTheoryDocuments" :key="document.id" class="theory-document">
              <div class="checkbox-row">
                <Checkbox v-model="selectedTheoryIds" :input-id="`theory-${document.id}`" :value="document.id" :aria-label="`${document.name} bei der Planung verwenden`" />
                <Button v-if="document.summary" :label="document.name" text class="theory-trigger" @click="activeTheory = document; theoryDialogOpen = true" />
                <a v-else :href="document.href" target="_blank" rel="noopener noreferrer">{{ document.name }}</a>
              </div>
            </div>
          </div>
        </Panel>
        <p v-if="selectedTheoryIds.length" class="theories-selection">{{ selectedTheoryIds.length }} {{ selectedTheoryIds.length === 1 ? 'Lerntheorie ausgewählt' : 'Lerntheorien ausgewählt' }}</p>
      </section>
    </div>
    <GmtFortschritt v-model:visible="gmtDialogOpen" />
    <MaterialsDialog v-model:visible="materialsDialogOpen" :text="form.mediaMaterials" :documents="materialDocuments" @save="saveMaterials" />
    <Dialog v-model:visible="planDialogOpen" header="Vorschlag für den Verlaufsplan" modal :closable="false" :close-on-escape="false" :style="{ width: 'min(1100px, calc(100vw - 32px))' }">
      <p class="help">Links steht der aktuelle Text, rechts der Vorschlag aus dem Storymapping. Nur ausgewählte Felder werden übernommen; nichts wird ohne deine Bestätigung geändert.</p>
      <Message v-if="planTiming" :severity="planTiming.severity" :closable="false" style="margin-bottom: 8px">{{ planTiming.text }}</Message>
      <Message v-if="planStale" severity="warn" :closable="false" style="margin-bottom: 8px">Das Storymapping wurde während der Anfrage geändert. Der Vorschlag beruht auf dem vorherigen Stand.</Message>
      <div class="plan-select-all">
        <Button label="Alle auswählen" text size="small" @click="setAllPlanChanges(true)" />
        <Button label="Keine auswählen" text size="small" @click="setAllPlanChanges(false)" />
      </div>
      <ul class="plan-changes">
        <li v-for="change in planProposal" :key="change.index" class="plan-change" :class="{ off: !change.selected }">
          <label class="plan-change-head">
            <Checkbox v-model="change.selected" binary :input-id="`plan-change-${change.index}`" />
            <span>{{ change.label }}</span>
            <span v-if="change.tooLong" class="plan-too-long" :title="`Die längste Zelle dieser Spalte in der Vorlage hat ${change.max} Zeichen.`">länger als die Vorlage ({{ change.length }}/{{ change.max }} Zeichen)</span>
          </label>
          <div class="plan-change-columns">
            <div><span class="plan-change-tag">Bisher</span><p class="plan-old">{{ change.oldText || '–' }}</p></div>
            <div><span class="plan-change-tag">Vorschlag</span><p class="plan-new"><StoryText :text="change.newText" /></p></div>
          </div>
        </li>
      </ul>
      <template #footer>
        <Button label="Verwerfen" severity="secondary" outlined @click="discardPlanProposal" />
        <Button :label="`${planProposal.filter(change => change.selected).length} übernehmen`" :disabled="!planProposal.some(change => change.selected)" @click="applyPlanProposal" />
      </template>
    </Dialog>
    <Dialog v-model:visible="deleteDraftDialogOpen" header="Unterrichtsentwurf löschen" modal :style="{ width: 'min(480px, calc(100vw - 32px))' }">
      <p>„{{ draftToDelete?.title }}“ endgültig löschen?</p>
      <template #footer>
        <Button label="Abbrechen" outlined @click="deleteDraftDialogOpen = false" />
        <Button label="Löschen" severity="danger" :disabled="busy" @click="deleteDraft" />
      </template>
    </Dialog>
    <Dialog v-model:visible="affectiveDialogOpen" header="Affektive Lernziele" modal dismissable-mask :style="{ width: 'min(1280px, calc(100vw - 32px))' }">
      <p class="cognitive-intro">Affektive Lernziele beschreiben, welche Einstellungen, Interessen und Werte die Schülerinnen und Schüler entwickeln oder reflektieren sollen.</p>
      <div class="cognitive-table-scroll" tabindex="0" role="region" aria-label="Affektive Lernziele auswählen">
        <table class="cognitive-table affective-table"><thead><tr><th v-for="column in affectiveGoalColumns" :key="column.id" scope="col">{{ column.name }}</th></tr></thead><tbody>
          <tr v-for="(row, rowIndex) in affectiveGoalRows" :key="rowIndex"><td v-for="(goal, columnIndex) in row" :key="columnIndex"><div v-if="goal" class="checkbox-row cognitive-option"><Checkbox v-model="selectedAffectiveGoalIds" :input-id="`affective-${goal.id}`" :value="goal.id" /><label :for="`affective-${goal.id}`">{{ goal.text }}</label></div></td></tr>
        </tbody></table>
      </div>
      <template #footer><Button label="Fertig" @click="affectiveDialogOpen = false" /></template>
    </Dialog>
    <Dialog v-model:visible="epaDialogOpen" header="EPA Anforderungsbereiche" modal dismissable-mask :style="{ width: 'min(920px, calc(100vw - 32px))' }">
      <p>EPA (<strong>Einheitliche Prüfungsanforderungen in der Abiturprüfung</strong>) Anforderungsbereiche</p>
      <h3>Die drei Anforderungsbereiche (AFB)</h3>
      <div class="cognitive-table-scroll" tabindex="0" role="region" aria-label="EPA Anforderungsbereiche">
        <table class="cognitive-table"><thead><tr><th scope="col">Bereich</th><th scope="col">Bedeutung</th><th scope="col">Beispiel aus GMT</th></tr></thead><tbody>
          <tr><th scope="row">AFB I – Reproduktion</th><td>Gelerntes Wissen wiedergeben</td><td>Drei Gestaltungsprinzipien nennen</td></tr>
          <tr><th scope="row">AFB II – Reorganisation und Transfer</th><td>Wissen auf eine Aufgabe anwenden und Zusammenhänge untersuchen</td><td>Ein Plakat hinsichtlich seiner Gestaltungsprinzipien analysieren</td></tr>
          <tr><th scope="row">AFB III – Reflexion und Problemlösung</th><td>Eigenständig Lösungen entwickeln und begründet beurteilen</td><td>Ein Plakat anhand definierter Anforderungen bewerten und Verbesserungen entwickeln</td></tr>
        </tbody></table>
      </div>
      <template #footer><Button label="Fertig" @click="epaDialogOpen = false" /></template>
    </Dialog>
    <Dialog v-model:visible="cognitiveDialogOpen" header="Kognitive Lernziele" modal dismissable-mask :style="{ width: 'min(1040px, calc(100vw - 32px))' }">
      <p class="cognitive-intro">Die sechs <strong>Taxonomiestufen nach Anderson und Krathwohl</strong> mit typischen <strong>Operatoren</strong>:</p>
      <div class="cognitive-table-scroll" tabindex="0" role="region" aria-label="Kognitive Lernziele nach Taxonomiestufen">
        <table class="cognitive-table"><thead><tr><th scope="col">Stufe</th><th scope="col">Taxonomiestufe</th><th scope="col">Typische Operatoren</th></tr></thead><tbody>
          <tr v-for="level in cognitiveGoalLevels" :key="level.id"><td>{{ level.level }}</td><th scope="row">{{ level.name }}</th><td><div class="cognitive-operators"><div v-for="goal in level.goals" :key="goal.id" class="checkbox-row cognitive-option"><Checkbox v-model="selectedCognitiveGoalIds" :input-id="`cognitive-${goal.id}`" :value="goal.id" /><label :for="`cognitive-${goal.id}`">{{ goal.text }}</label></div></div></td></tr>
        </tbody></table>
      </div>
      <p><strong>Merksatz:</strong> Die kognitiven Anforderungen steigen vom einfachen Wiedergeben von Wissen bis zum eigenständigen Entwickeln neuer Lösungen.</p>
      <template #footer><Button label="Fertig" @click="cognitiveDialogOpen = false" /></template>
    </Dialog>
    <Dialog v-model:visible="theoryDialogOpen" :header="activeTheory?.title || activeTheory?.name" modal dismissable-mask :style="{ width: 'min(640px, calc(100vw - 32px))' }">
      <div v-if="activeTheory" class="theory-overlay">
        <template v-if="activeTheory.sections">
          <section v-for="(section, index) in activeTheory.sections" :key="index" class="method-section">
            <h3 v-if="section.heading">{{ section.heading }}</h3>
            <p v-if="section.paragraph">{{ section.paragraph }}</p>
            <div v-if="section.rows" class="cognitive-table-scroll" tabindex="0" role="region" aria-label="Arten der Leistungsdiagnostik"><table class="cognitive-table"><thead><tr><th v-for="column in section.columns" :key="column" scope="col">{{ column }}</th></tr></thead><tbody><tr v-for="row in section.rows" :key="row[0]"><th scope="row">{{ row[0] }}</th><td v-for="(cell, index) in row.slice(1)" :key="index">{{ cell }}</td></tr></tbody></table></div>
            <component :is="section.ordered ? 'ol' : 'ul'" v-if="section.items"><li v-for="item in section.items" :key="item.prefix || item.text"><strong v-if="item.prefix">{{ item.prefix }} </strong>{{ item.text }}<template v-if="item.label"> → <strong>{{ item.label }}</strong></template><ul v-if="item.children"><li v-for="child in item.children" :key="child">{{ child }}</li></ul></li></component>
          </section>
        </template>
        <p v-else>{{ activeTheory.summary }}</p>
        <p v-if="!activeTheory.custom" class="help">Zusammenfassung aus „Unterrichtsplanung“, PDF-Seiten {{ activeTheory.pages }}.</p>
      </div>
    </Dialog>
  </main>
</template>

<style scoped>
.builder-page { min-height: 100vh; background: #f8f7f3; color: #202d32; font-family: 'Jost', Arial, sans-serif; }
.builder-shell { width: 100%; max-width: 1920px; box-sizing: border-box; padding: 28px 24px 60px; margin: auto; }
.back { color: #526166; font-size: 14px; text-underline-offset: 4px; }
.page-header { padding: 22px 0 12px; }
.page-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.page-title-row h1 { margin: 0; }
.eyebrow { font-size: 11px; font-weight: 500; letter-spacing: .12em; color: #536c5a; margin: 0 0 10px; }
h1 { font-size: clamp(30px, 3vw, 44px); font-weight: 500; letter-spacing: -.03em; margin: 0; }
h2 { font-size: 23px; font-weight: 500; line-height: 1.3; margin: 0 0 12px; }
h3 { font-size: 21px; font-weight: 500; margin: 0; }
p { line-height: 1.6; }
.page-header p:last-child { margin-bottom: 0; }
.column-prompt { margin: 20px 0 12px; }
.inactive-design { opacity: .48; }
.builder-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: start; }
.mapping-section { margin-top: 36px; }
.mapping-heading-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.mapping-heading-row h2 { margin: 0; }
.review-details { margin-top: 24px; }
.review-details summary { cursor: pointer; font-weight: 500; }
.column { min-width: 0; }
.column-heading { margin-bottom: 22px; }
.prerequisites, .review { padding: 20px 16px; border: 1px solid #dce3d9; border-radius: 14px; background: #eef2eb; }
.review { background: #f0f1ed; }
.proposal { padding: 4px 0; }
 .theories-area { margin: 0 0 28px; }
.theories-panel { border: 1px solid #d9e2d7; border-radius: 10px; background: #fff; overflow: hidden; }
.theories-panel :deep(.p-panel-header) { padding: 14px 18px; }
.theories-panel :deep(.p-panel-content) { padding: 0 18px 18px; }
.theories-intro { margin: 0 0 16px; color: #526166; font-size: 13px; line-height: 1.5; }
.theories-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 14px 24px; }
.theories-grid .theory-document + .theory-document { margin-top: 0; }
.theories-selection { margin: 8px 2px 0; font-size: 13px; color: #526166; }
.choice-panel, .prompt-panel, .notes-panel { margin-top: 16px; }
.lesson-plan-links { display: grid; gap: 12px; }
.lesson-plan-links a { color: #202d32; line-height: 1.5; overflow-wrap: anywhere; text-underline-offset: 3px; }
:deep(.p-panel-header) { padding: 14px; font-size: 16px; }
:deep(.p-panel-content) { padding: 0 14px 16px; }
.goal-suggestion-button { width: 100%; margin-top: 20px; background: #385d46; border-color: #385d46; color: #fff; }
.goal-suggestion-button:hover { background: #294b36; border-color: #294b36; }
.preparation-action { display: flex; align-items: center; gap: 10px; }
.preparation-button { flex: 1; justify-content: flex-start; text-align: left; min-width: 0; }
.preparation-button :deep(.p-button-label) { white-space: normal; overflow-wrap: anywhere; }
.preparation-complete { flex-shrink: 0; color: #16803d; }
.choice-list { display: grid; gap: 16px; }
.checkbox-row { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.checkbox-row :deep(.p-checkbox) { flex-shrink: 0; margin-top: 2px; }
.checkbox-row label { cursor: pointer; }
label { font-weight: 500; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
.theory-document + .theory-document { margin-top: 18px; }
.theory-trigger { padding: 0; color: inherit; text-align: left; font-size: 14px; line-height: 1.5; text-decoration: underline; text-underline-offset: 3px; }
.theory-trigger :deep(.p-button-label) { font-weight: 400; }
.goal-types { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin: 20px 0 12px; }
.cognitive-selection { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.6; overflow-wrap: anywhere; }
.cognitive-selection li + li { margin-top: 6px; }
.cognitive-intro { line-height: 1.6; margin-top: 0; }
.cognitive-table-scroll { max-width: 100%; overflow-x: auto; }
.cognitive-table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 14px; line-height: 1.6; }
.cognitive-table th, .cognitive-table td { padding: 16px; border-bottom: 1px solid #dce3d9; text-align: left; vertical-align: top; }
.cognitive-table thead { background: #edf2e9; }
.cognitive-table tbody th { width: 20%; }
.cognitive-table td:last-child { width: 48%; }
.cognitive-source-table { min-width: 1100px; table-layout: fixed; }
.cognitive-source-table th, .cognitive-source-table td, .cognitive-source-table td:last-child { width: 16.66%; padding: 12px; }
.affective-table { min-width: 1000px; table-layout: fixed; }
.affective-table th, .affective-table td, .affective-table td:last-child { width: 20%; padding: 12px; }
.cognitive-operators { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; align-items: start; }
.cognitive-option + .cognitive-option { margin-top: 12px; }
.cognitive-operators .cognitive-option + .cognitive-option { margin-top: 0; }
.cognitive-option label { font-weight: 400; }
.theory-overlay { line-height: 1.75; }
.method-section + .method-section { margin-top: 22px; }
.method-section h3 { font-size: 17px; font-weight: 600; margin: 0 0 8px; }
.method-section p, .method-section ul, .method-section ol { margin: 8px 0; }
.method-section ul, .method-section ol { padding-left: 24px; }
.method-section li { margin: 5px 0; }
.theory-overlay .help { font-size: 13px; color: #526166; }
.theory-document a { font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; text-underline-offset: 3px; }
.entry-choice + .entry-choice { margin-top: 22px; border-top: 1px solid #e0e5dc; padding-top: 18px; }
.help, .save-note, .selection-note { font-size: 13px; color: #526166; }
.selection-note { margin: 8px 2px 18px; overflow-wrap: anywhere; }
.field { display: flex; flex-direction: column; gap: 8px; margin-top: 20px; min-width: 0; }
.field .help { margin: -2px 0 0; }
:deep(.p-textarea), :deep(.p-inputtext), :deep(.p-select) { width: 100%; min-width: 0; box-sizing: border-box; }
:deep(.p-textarea) { line-height: 1.65; resize: vertical; font-size: 14px; }
:deep(.p-select-label) { white-space: normal; }
.worksheet-choice { margin-top: 20px; }
.design-status { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 180px; }
.design-status .help { margin: 0; }
.design-status :deep(.p-button-label), .review > :deep(.p-button .p-button-label) { white-space: normal; line-height: 1.45; }
.service-status { font-size: 12px; color: #386146; }
.phase-view-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.local-only { display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 999px; background: #fdecd8; color: #8a4b0f; font-size: 12px; font-weight: 600; vertical-align: middle; }
.sync-status { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }
.sync-error { color: #a1301f; }
.history-panel { margin-top: 20px; }
.history-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.history-list { display: grid; gap: 14px; }
.history-entry { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px; border: 1px solid #dce3d9; border-radius: 10px; }
.plan-notice { margin: 8px 0 0; }
.plan-tabs { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 12px; border-bottom: 1px solid var(--school-border, #dedede); }
.plan-tab { display: inline-flex; align-items: center; margin-bottom: -1px; border: 1px solid var(--school-border, #dedede); border-radius: 4px 4px 0 0; background: #f4f7f5; color: #262626; font: inherit; font-size: 14px; }
button.plan-tab, .plan-tab-label { padding: 6px 14px; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
button.plan-tab { border: 1px solid var(--school-border, #dedede); background: #f4f7f5; }
.plan-tab.active { border-bottom-color: #fff; background: #fff; color: var(--school-primary, #441daf); font-weight: 600; }
.plan-tab-delete { display: grid; place-items: center; width: 24px; height: 24px; margin-right: 4px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: #5f6470; cursor: pointer; }
.plan-tab-delete:hover:not(:disabled) { background: #fdecea; color: #a1261b; }
.plan-tab button:disabled, button.plan-tab:disabled { cursor: not-allowed; opacity: 0.6; }
.plan-tab button:focus-visible, button.plan-tab:focus-visible { outline: 2px solid var(--school-primary, #441daf); outline-offset: 1px; }
.plan-select-all { display: flex; gap: 4px; margin-bottom: 8px; }
.plan-changes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.plan-change { padding: 12px; border: 1px solid var(--school-border, #dedede); border-radius: 4px; }
.plan-change.off { opacity: 0.55; }
.plan-too-long { margin-left: auto; padding: 2px 8px; border-radius: 4px; background: #fdecea; color: #a1261b; font-size: 12px; font-weight: 600; }
.plan-change-head { display: flex; align-items: center; gap: 8px; font-weight: 600; cursor: pointer; }
.plan-change-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 8px; }
.plan-change-tag { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #5f6470; }
.plan-old, .plan-new { margin: 4px 0 0; white-space: pre-line; }
.plan-old { color: #5f6470; }
.plan-new { padding: 6px 8px; border-left: 3px solid var(--school-primary, #441daf); background: #f0edf9; }
@media (max-width: 700px) { .plan-change-columns { grid-template-columns: 1fr; } }
.phase-overview { display: flex; flex-wrap: wrap; gap: 12px; }
.phase-overview-card { flex: 1 1 160px; min-width: 0; padding: 16px; border: 1px solid var(--school-border, #dedede); border-radius: 4px; background: #f0edf9; border-top: 5px solid #6750a4; }
.phase-overview-card:nth-child(5n + 2) { background: #e8f4f5; border-top-color: #277c91; }
.phase-overview-card:nth-child(5n + 3) { background: #fcf0e9; border-top-color: #d0713d; }
.phase-overview-card:nth-child(5n + 4) { background: #edf4ee; border-top-color: #588063; }
.phase-overview-card:nth-child(5n + 5) { background: #f9edf1; border-top-color: #b15172; }
.phase-overview-card h4 { margin: 8px 0 0; font-size: 15px; }
.phase-overview-card p { margin: 8px 0 0; }
.phase-duration { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 13px; }
.phase-duration input { width: 76px; padding: 6px; border: 1px solid #aeb5bd; border-radius: 5px; font: inherit; }
.phase-overview-number { color: var(--school-primary, #441daf); font-weight: 600; }
.history-entry h3 { font-size: 16px; overflow-wrap: anywhere; }
.history-caption { margin: 6px 0 0; color: #526166; font-size: 12px; }
.history-entry :deep(.p-button) { flex-shrink: 0; }
.draft-section { margin-top: 20px; }
.phase-card { background: white; padding: 22px; border: 1px solid #dce3d9; border-radius: 14px; margin-top: 20px; }
.phase-heading { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 18px; }
.phase-heading > div:first-child { display: flex; align-items: center; gap: 12px; }
.phase-number { width: 30px; height: 30px; flex-shrink: 0; display: grid; place-items: center; border-radius: 50%; background: #e7ede2; font-size: 14px; }
.time-field { width: 90px; flex-shrink: 0; display: grid; gap: 5px; }
.time-field label { font-size: 12px; color: #526166; }
.time-field :deep(.p-inputnumber) { width: 100%; }
.duration { border-radius: 20px; padding: 8px 14px; background: #e7ede2; font-size: 14px; white-space: nowrap; }
.activity-options { border: 1px solid #dce3d9; border-radius: 8px; padding: 12px; margin-bottom: 18px; font-size: 14px; }
.activity-options summary { cursor: pointer; font-weight: 500; }
.option-list { display: grid; gap: 16px; padding-top: 16px; }
.option-list label { font-weight: 400; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 16px; }
.zienern-details { margin-top: 14px; font-size: 14px; }
.zienern-details summary { cursor: pointer; font-weight: 500; }
.zienern-details p { white-space: pre-wrap; }
.prompt-actions { display: flex; flex-direction: column; align-items: stretch; gap: 12px; margin-top: 16px; }
.prompt-actions > :deep(.p-button) { width: 100%; justify-content: center; }
.prompt-actions :deep(.p-button-label) { white-space: normal; }
.prompt-status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.prompt-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
.prompt-heading h2 { margin: 0; }
.prompt-input { max-height: none; overflow-y: hidden; resize: none; }
.perspective-card { background: white; border: 1px solid #dce3d9; border-radius: 10px; padding: 14px; margin-bottom: 14px; }
.perspective-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.perspective-header .checkbox-row { flex: 1; }
.perspective-header :deep(.p-button) { flex-shrink: 0; width: 28px; height: 28px; padding: 4px; }
.caret-open { transform: rotate(180deg); }
.perspective-question { font-size: 13px; margin-bottom: 0; color: #526166; }
.perspective-card :deep(.p-textarea) { margin-top: 12px; font-size: 13px; }
.stale-note { font-size: 12px; color: #96520b; }
.review > :deep(.p-button) { width: 100%; }
.job-status { padding: 14px 18px; border-radius: 10px; margin-bottom: 20px; background: #e5eee0; font-size: 14px; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@media (max-width: 1100px) {
  .builder-columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .review { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .review .column-heading, .review > .p-button, .review > .help { grid-column: 1 / -1; }
  .perspective-card { margin-bottom: 0; }
}
@media (max-width: 700px) {
  .builder-shell { padding: 24px 14px 40px; }
  .page-header { align-items: flex-start; flex-direction: column; }
  .builder-columns { grid-template-columns: minmax(0, 1fr); }
  .review { display: block; }
  .perspective-card { margin-bottom: 14px; }
  .phase-card { padding: 18px 14px; }
  .phase-heading { gap: 10px; }
  .phase-heading > div:first-child { gap: 8px; }
  h3 { font-size: 18px; }
  .time-field { width: 70px; }
}
</style>
