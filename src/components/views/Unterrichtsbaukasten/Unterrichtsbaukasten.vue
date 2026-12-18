<script setup>
import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, reactive, ref, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { PhX, PhCaretDown } from '@phosphor-icons/vue'
import Message from 'primevue/message'
import Panel from 'primevue/panel'
import Menu from 'primevue/menu'
import Popover from 'primevue/popover'
import PanelMenu from 'primevue/panelmenu'
import Textarea from 'primevue/textarea'
import { classes, endings, templates, basicPreparationFields, basicPreparationContext, socialForms, lessonDesignContext, makePrompt, initialForm } from './planning.js'
import { entryTemplates, perspectives, designPrompt, parseDesign, lessonText, reviewPrompt, parseReview } from './studio.js'
import { learningTheoryDocuments, theoryContext } from './learningTheories.js'
import { exampleDrafts, draftTitle, restoreHistory } from './draftHistory.js'
import { applyFixedAssignments } from './lessonAssignments.js'
import { assignmentDocuments } from '../Arbeitsauftraege/assignmentClasses.js'
import { validCognitiveGoalIds, selectedCognitiveGoals, cognitiveGoalContext } from './cognitiveGoals.js'
import { validAffectiveGoalIds, selectedAffectiveGoals, affectiveGoalContext } from './affectiveGoals.js'
import { validOutputDocumentIds, outputDocumentContext, storyMappingInstruction, ensureStoryMappingPrompt } from './outputDocuments.js'
import MaterialsDialog from './MaterialsDialog.vue'
import GmtFortschritt from './GmtFortschritt.vue'
import StoryMappingBoard from './StoryMappingBoard.vue'
import ColumnPrompt from './components/ColumnPrompt.vue'
import CognitiveGoalsDialog from './components/CognitiveGoalsDialog.vue'
import AffectiveGoalsDialog from './components/AffectiveGoalsDialog.vue'
import EpaDialog from './components/EpaDialog.vue'
import TheoryDialog from './components/TheoryDialog.vue'
import LearningTheoriesPanel from './components/LearningTheoriesPanel.vue'
import PhaseOverviewPanel from './components/PhaseOverviewPanel.vue'
import ArbeitsauftragPanel from './components/ArbeitsauftragPanel.vue'
import { removeAssignmentSelection } from './assignmentSelection.js'
import InteraktivPanel from './components/InteraktivPanel.vue'
import DraftHistoryPanel from './components/DraftHistoryPanel.vue'
import PlanProposalDialog from './components/PlanProposalDialog.vue'
import ReviewPanel from './components/ReviewPanel.vue'
import { importHierarchicalList } from './hierarchicalStoryMapping.js'
import { loadOwnPhases, saveOwnPhases, addPhase as addOverviewPhase, movePhase as moveOverviewPhase, removePhase as removeOverviewPhase, setMinutes as setOverviewMinutes, setShowTime as setOverviewShowTime, setShowCountdown as setOverviewShowCountdown, setPhaseField as setOverviewPhaseField, withOwnTexts, reorderByPosition, withoutPhaseTexts, defaultPhases, copyPhasesFrom } from './phaseOverviewList.js'
import { readMaterialDocument } from './materialDocuments.js'
import { planProposalPrompt, parsePlanProposal, planChanges, planLimits, planSchedule, describeSchedule } from './verlaufsplanProposal.js'
import { TEMPLATE_TAB, loadPlanVersions, savePlanVersions, addPlanVersion, removePlanVersion, removeAllPlanVersions, versionLabel, versionsKey } from './planVersions.js'
import { addSuggestedSubtasks, replaceEntrySubtasks, replaceTaskSubtasks } from './lessonSubtasks.js'
import { materialDocumentContext, restoreMaterialDocuments } from './materialDocuments.js'
import { emptyStoryMapping, arrangementDescriptions, zienernInstructions, taskNames, classLabels, goalPrompt, featuresPrompt, lessonPrompt, entryAdjustPrompt, taskAdjustPrompt } from './prompts.js'
import { useDraftSync } from './useDraftSync.js'
import { collectPlanning, applyPlanning, affectsPlanning, reconcileAction } from './draftPlanningSync.js'

const workflowStep = ref('goal')
const designMode = ref('new')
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
// Arbeitsaufträge, die dieser Stunde zugeordnet sind (URLs aus der Liste der Arbeitsaufträge)
const assignmentUrls = ref([])
// Feste Zuordnungen (per Entwurfs-ID), die schon in assignmentUrls übernommen wurden; null = noch nie geprüft
const autoAssignedUrls = ref(null)
const validAutoAssigned = value => Array.isArray(value) ? validAssignmentUrls(value) : null
// Interaktive Demos, die dieser Stunde zugeordnet sind (URLs aus interactiveDemos.js)
const interactiveUrls = ref([])
const validAssignmentUrls = value => Array.isArray(value) ? [...new Set(value.filter(url => typeof url === 'string' && url.startsWith('/')))] : []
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
const visibleStoryMapping = computed({
  get: () => lessonDraft.value.trim() ? lessonDraft.value : emptyStoryMapping,
  set: value => { lessonDraft.value = value }
})
const listUploadInput = ref(null)
const listUploadMessage = ref('')
const listUploadError = ref(false)
async function uploadHierarchicalList(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  listUploadMessage.value = ''
  listUploadError.value = false
  try {
    const text = importHierarchicalList(await readMaterialDocument(file), visibleStoryMapping.value)
    if (lessonDraft.value.trim() && !window.confirm('Die grünen, blauen und gelben Karten werden durch die hochgeladene Liste ersetzt. Titel und Kopftext bleiben erhalten. Fortfahren?')) return
    lessonDraft.value = text
    listUploadMessage.value = `„${file.name}“ wurde ins Storymapping übernommen.`
  } catch (failure) {
    listUploadError.value = true
    listUploadMessage.value = failure.message || 'Die Liste konnte nicht gelesen werden.'
  }
}
const draftHistory = ref(exampleDrafts())
const activeDraftId = ref(crypto.randomUUID())
const legacyDraft = ref('')
const rawResponse = ref('')
const selectedPerspectives = ref(['students'])
const expandedPerspectives = ref([])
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
// Kopfzeile: vergangene Unterrichtsentwürfe als Auswahlliste, nur nach Titel; der geöffnete Entwurf ist ausgegraut.
const pastDraftsMenu = ref(null)
// Gruppiert nach Klasse (Reihenfolge wie in der Klassenliste), Entwürfe ohne Klasse zuletzt.
const pastDraftItems = computed(() => {
  const groups = [...classes.map(item => ({ id: item.id, label: item.label })), { id: '', label: 'Ohne Klasse' }]
    .map(group => ({ label: group.label, items: draftHistory.value
      .filter(record => (record.classIds?.find(id => classes.some(item => item.id === id)) || '') === group.id)
      .map(record => ({ label: record.title, disabled: record.id === activeDraftId.value, command: () => { pastDraftsMenu.value?.hide(); openDraft(record) } })) }))
  // Jede Klasse klappt nach unten auf (mit Anzahl); die Titel erscheinen erst beim Aufklappen der Klasse.
  return groups.filter(group => group.items.length).map(group => ({ ...group, label: `${group.label} (${group.items.length})` }))
})
// Klasse des Entwurfs im Seitenkopf wählen; gilt für Prompts, Verlaufsplan und Arbeitsauftrag.
const classMenu = ref(null)
const selectedClassLabel = computed(() => classes.filter(item => classIds.value.includes(item.id)).map(item => item.label).join(', '))
const classItems = computed(() => [
  ...classes.map(item => ({ label: `${classIds.value.includes(item.id) ? '✓ ' : ''}${item.label}`, command: () => { classIds.value = [item.id] } })),
  ...(classIds.value.length ? [{ separator: true }, { label: 'Keine Klasse', command: () => { classIds.value = [] } }] : [])
])
// Seitenkopf: Titel des aktuellen Unterrichtsentwurfs (Überschrift des Storymappings, sonst Thema bzw. Lernziel).
const lessonTitle = computed(() => { const heading = visibleStoryMapping.value.match(/^#{1,2}\s+(.+)$/m)?.[1]?.trim(); return ((heading && heading !== 'Storymapping' ? heading : '') || form.topic.trim() || form.goal.trim() || 'Neuer Unterrichtsentwurf').slice(0, 100) })
// Untertitel der Stunde: erste Überschrift der zweiten Ebene (## …) vor der Storymapping-Tabelle.
const lessonSubtitle = computed(() => { const head = visibleStoryMapping.value.split('\n'); const table = head.findIndex(line => line.trim().startsWith('|')); return ((table < 0 ? head : head.slice(0, table)).find(line => /^##\s+/.test(line)) || '').replace(/^##\s+/, '').trim() })
// Bereich „Stundenarchitektur“: beim Laden eingeklappt, öffnet sich bei neuen Codex-Ergebnissen.
const architectureCollapsed = ref(true)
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
const automaticPrompt = computed(() => {
  if (workflowStep.value === 'goal') return goalPrompt(form, classIds.value)
  if (workflowStep.value === 'features') return featuresPrompt(form)
  if (workflowStep.value === 'lesson') return lessonPrompt({ form, classIds: classIds.value, entryIds: entryIds.value, goalContext: cognitiveGoalContext(selectedCognitiveGoalIds.value) + affectiveGoalContext(selectedAffectiveGoalIds.value) + learningTheoryText.value, storyMapping: visibleStoryMapping.value })
  return designPrompt(makePrompt({ ...form, zienern: false }) + (form.evidence.trim() ? `\nZu berücksichtigende Merkmale des Lernziels:\n${form.evidence.trim()}\n` : '') + materialDocumentContext(materialDocuments.value) + cognitiveGoalContext(selectedCognitiveGoalIds.value) + affectiveGoalContext(selectedAffectiveGoalIds.value) + outputDocumentContext([]).replace(storyMappingInstruction, '').trim() + learningTheoryText.value + (designMode.value === 'adapt' && lessonDraft.value.trim() ? `\n\nPasse das folgende bestehende Storymapping anhand der aktuellen Vorgaben an. Erhalte passende Inhalte und gib das vollständige aktualisierte Storymapping aus:\n${lessonDraft.value}` : ''), classIds.value, entryIds.value)
})
const prompt = computed({ get: () => workflowStep.value === 'design' ? (promptOverride.value ?? automaticPrompt.value).replace(storyMappingInstruction, '').trim() : (promptOverride.value ?? automaticPrompt.value), set: value => { promptOverride.value = value } })
const validTimes = computed(() => [form.entryMinutes, form.mainMinutes, form.endMinutes].every(value => Number.isInteger(value) && value > 0 && value <= 240))
const hasDesign = computed(() => Boolean(lessonDraft.value.trim()))
const currentSource = computed(() => JSON.stringify({ classes: classIds.value, topic: form.topic, priorKnowledge: form.priorKnowledge, connections: form.connections, topicScope: form.topicScope, goal: form.goal, evidence: form.evidence, requirements: form.requirements, zienern: form.zienern, arrangement: form.arrangement, mediaMaterials: form.mediaMaterials, materialDocuments: materialDocuments.value, socialForm: form.socialForm, cognitiveGoals: selectedCognitiveGoalIds.value, affectiveGoals: selectedAffectiveGoalIds.value, outputDocuments: selectedOutputDocumentIds.value, theories: learningTheoryText.value, times: [form.entryMinutes, form.mainMinutes, form.endMinutes], draft: lessonDraft.value }))
const fullPrompt = computed(() => workflowStep.value === 'features' ? `${prompt.value}\n\n${zienernInstructions}` : workflowStep.value === 'design' ? ensureStoryMappingPrompt(prompt.value) : prompt.value)
const promptTooLarge = computed(() => new TextEncoder().encode(fullPrompt.value).length > 60_000)
const canSend = computed(() => workflowStep.value !== 'design' && (workflowStep.value === 'goal' ? form.topic.trim() : ['features', 'lesson'].includes(workflowStep.value) ? form.goal.trim() : classIds.value.length && form.goal.trim() && validTimes.value) && !promptTooLarge.value && prompt.value.trim() && !promptStale.value && !busy.value && !jobId.value && service.value === 'ready')
const canReview = computed(() => hasDesign.value && selectedPerspectives.value.length && !busy.value && !jobId.value && service.value === 'ready')
const phasesLocked = computed(() => busy.value && ['design', 'lesson', 'entry', 'task-adjust'].includes(jobType.value))
watch(automaticPrompt, () => { if (promptOverride.value !== null) promptStale.value = true })
function setStep(step) { if (busy.value || jobId.value || workflowStep.value === step) return; workflowStep.value = step; refreshPrompt() }
function openStepPrompt(step) { if (busy.value || jobId.value) return; setStep(step); promptDialogOpen.value = true }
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
const staleReviewIds = computed(() => perspectives.map(item => item.id).filter(isReviewStale))
function save() {
  if (!ready) return
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      version: 2, draftHistory: draftHistory.value, activeDraftId: activeDraftId.value, materialDocuments: materialDocuments.value, selectedOutputDocumentIds: selectedOutputDocumentIds.value, assignmentUrls: assignmentUrls.value, autoAssignedUrls: autoAssignedUrls.value, interactiveUrls: interactiveUrls.value, selectedAffectiveGoalIds: selectedAffectiveGoalIds.value, selectedCognitiveGoalIds: selectedCognitiveGoalIds.value, selectedTheoryIds: selectedTheoryIds.value, form: { ...form }, workflowStep: workflowStep.value, classIds: classIds.value, entryIds: entryIds.value,
      skills: skillOverride.value, activity: activityOverride.value, prompt: promptOverride.value, promptStale: promptStale.value,
      lessonDraft: lessonDraft.value, generatedDocuments: generatedDocuments.value, entryGuidance: entryGuidance.value, taskGuidance: { ...taskGuidance }, jobTarget: jobTarget.value, phases: { ...phases }, notes: notes.value, legacyDraft: legacyDraft.value, rawResponse: rawResponse.value,
      selectedPerspectives: selectedPerspectives.value, reviews: { ...reviews }, reviewSources: { ...reviewSources },
      jobId: jobId.value, jobType: jobType.value, jobPerspectives: jobPerspectives.value, jobSource: jobSource.value, jobMapping: jobMapping.value
    }))
    storageError.value = ''
  } catch { storageError.value = 'Die Eingaben können in diesem Browser nicht gespeichert werden. Kopiere deinen Entwurf vor dem Schließen, um ihn zu sichern.' }
}
watch([workflowStep, materialDocuments, selectedOutputDocumentIds, assignmentUrls, interactiveUrls, generatedDocuments, selectedAffectiveGoalIds, selectedCognitiveGoalIds, draftHistory, activeDraftId, selectedTheoryIds, form, classIds, entryIds, skillOverride, activityOverride, promptOverride, promptStale, lessonDraft, entryGuidance, taskGuidance, jobTarget, phases, notes, legacyDraft, rawResponse, selectedPerspectives, reviews, reviewSources, jobId, jobType, jobPerspectives, jobSource, jobMapping], save, { deep: true })
const { syncState, syncLabel, syncDrafts, markDeleted, flush: flushDraftSync } = useDraftSync({
  draftHistory,
  activeDraftId,
  isReady: () => ready,
  canReload: () => !busy.value && !jobId.value,
  reload: async record => { ready = false; await openDraft(record) },
  beforeSync: () => { clearTimeout(planningTimer); foldAllPlanning() },
  afterMerge: receivedPlanning
})
// Arbeitsblätter, die in assignmentClasses.js fest dieser Stunde (Entwurfs-ID) zugeordnet sind, in den Entwurf übernehmen.
// Danach gehören sie zur Stunde wie von Hand zugeordnete und lassen sich mit × entfernen. Der Titel spielt keine Rolle.
function runFixedAssignments() {
  if (!ready) return
  const label = classes.find(item => item.id === classIds.value[0])?.label
  if (!label) return
  const result = applyFixedAssignments({ documents: assignmentDocuments(label), draftId: activeDraftId.value, title: draftTitle(visibleStoryMapping.value), assigned: assignmentUrls.value, autoAssigned: autoAssignedUrls.value })
  if (!result) return
  assignmentUrls.value = result.assigned
  autoAssignedUrls.value = result.autoAssigned
}
watch([activeDraftId, () => classIds.value[0]], runFixedAssignments)
// Feste ID der Stunde anzeigen und kopieren (zum Weitergeben, z. B. „Arbeitsblatt gehört zu Stunde …“)
const idCopied = ref(false)
let idCopiedTimer
async function copyDraftId() {
  try { await navigator.clipboard.writeText(activeDraftId.value) } catch { return }
  idCopied.value = true
  clearTimeout(idCopiedTimer)
  idCopiedTimer = setTimeout(() => { idCopied.value = false }, 1800)
}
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
  markDeleted(record)
  try { removeAllPlanVersions(localStorage, record.id) } catch { /* Verlaufsplan-Fassungen bleiben dann erhalten. */ }
  removeAssignmentSelection(localStorage, record.id)
  deleteDraftDialogOpen.value = false
  draftToDelete.value = null
  save()
}
function sameDraftContent(existing, record) {
  const content = item => JSON.stringify(Object.keys(record).filter(key => key !== 'updatedAt').map(key => [key, item[key] ?? null]))
  return content(existing) === content(record)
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
    selectedTheoryIds: [...selectedTheoryIds.value], selectedCognitiveGoalIds: [...selectedCognitiveGoalIds.value], selectedAffectiveGoalIds: [...selectedAffectiveGoalIds.value], selectedOutputDocumentIds: [...selectedOutputDocumentIds.value], assignmentUrls: [...assignmentUrls.value], autoAssignedUrls: autoAssignedUrls.value ? [...autoAssignedUrls.value] : null, interactiveUrls: [...interactiveUrls.value], generatedDocuments: structuredClone(generatedDocuments.value.map(item => JSON.parse(JSON.stringify(item)))), materialDocuments: materialDocuments.value.map(item => ({ ...item })), updatedAt: new Date().toISOString()
  }
  // Unveränderten Entwurf nicht neu stempeln: Ein frischer Zeitstempel würde einen veralteten Stand
  // (z. B. aus einem zweiten Tab) beim Abgleich gewinnen lassen und neuere Änderungen wie den Titel überschreiben.
  if (existing && sameDraftContent(existing, record)) return
  if (existing) Object.assign(existing, record)
  else { foldPlanning(record); draftHistory.value.unshift(record) }
}
watch(lessonDraft, () => archiveDraft(), { flush: 'sync' })
watch(generatedDocuments, () => archiveDraft(true), { deep: true })
// Klassenwahl sofort im Entwurf speichern (auch für die Gruppierung der vergangenen Entwürfe).
watch([classIds, assignmentUrls, autoAssignedUrls, interactiveUrls], () => archiveDraft(true), { deep: true })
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
  assignmentUrls.value = []
  autoAssignedUrls.value = null
  interactiveUrls.value = []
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
  runFixedAssignments()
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
  assignmentUrls.value = validAssignmentUrls(record.assignmentUrls)
  autoAssignedUrls.value = validAutoAssigned(record.autoAssignedUrls)
  interactiveUrls.value = validAssignmentUrls(record.interactiveUrls)
  generatedDocuments.value = Array.isArray(record.generatedDocuments) ? record.generatedDocuments : []
  selectedAffectiveGoalIds.value = validAffectiveGoalIds(record.selectedAffectiveGoalIds)
  selectedCognitiveGoalIds.value = validCognitiveGoalIds(record.selectedCognitiveGoalIds)
  lessonDraft.value = record.text
  promptOverride.value = null
  await nextTick()
  promptStale.value = false
  ready = true
  runFixedAssignments()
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
        architectureCollapsed.value = false
        await nextTick()
        centerHeading.value?.focus()
        refreshPrompt()
      } else if (jobType.value === 'entry') {
        if (!jobMapping.value || visibleStoryMapping.value !== jobMapping.value) throw new Error('Das Storymapping wurde während der Anfrage verändert.')
        lessonDraft.value = replaceEntrySubtasks(jobMapping.value, job.result)
        jobMapping.value = ''
        architectureCollapsed.value = false
        await nextTick()
        centerHeading.value?.focus()
      } else if (jobType.value === 'task-adjust') {
        if (!jobMapping.value || visibleStoryMapping.value !== jobMapping.value) throw new Error('Das Storymapping wurde während der Anfrage verändert.')
        lessonDraft.value = replaceTaskSubtasks(jobMapping.value, job.result, jobTarget.value)
        jobMapping.value = ''
        jobTarget.value = ''
        architectureCollapsed.value = false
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
        architectureCollapsed.value = false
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
// Eigene Phasenliste der Übersicht, getrennt vom Storymapping; null = noch keine, dann gilt der Grundvorschlag.
const ownOverviewPhases = ref(null)
watch(activeDraftId, draftId => { try { ownOverviewPhases.value = loadOwnPhases(localStorage, draftId) } catch { ownOverviewPhases.value = null } }, { immediate: true })
const overviewPhases = computed(() => ownOverviewPhases.value ?? defaultPhases())
// Eigene Texte aus dem Admin-Fenster (Überschrift, Text je Position); das Panel zeigt sie mit an
const OVERVIEW_TEXTS_KEY = 'school-phase-overview-texts-v1'
const overviewTexts = ref({})
function readOverviewTexts() { try { overviewTexts.value = JSON.parse(localStorage.getItem(OVERVIEW_TEXTS_KEY) || '{}')?.[activeDraftId.value] || {} } catch { overviewTexts.value = {} } }
watch(activeDraftId, readOverviewTexts, { immediate: true })
function onOverviewTextsStorage(event) { if (event.key === OVERVIEW_TEXTS_KEY) readOverviewTexts() }
window.addEventListener('storage', onOverviewTextsStorage)
onBeforeUnmount(() => window.removeEventListener('storage', onOverviewTextsStorage))
const panelPhases = computed(() => withOwnTexts(overviewPhases.value, overviewTexts.value))
// Überschrift oder Text im Panel ändern: gilt nur für diesen Entwurf. Ein abweichender Text aus dem Admin-Fenster
// wird dabei für dieses Feld entfernt, damit Panel und Fenster denselben Stand zeigen.
function changeOverviewField(index, field, value) {
  const list = setOverviewPhaseField(overviewPhases.value, index, field, value)
  if (!list) return
  try {
    const texts = JSON.parse(localStorage.getItem(OVERVIEW_TEXTS_KEY) || '{}')
    const own = texts[activeDraftId.value]?.[index]
    if (own && field in own) {
      const { [field]: _removed, ...rest } = own
      texts[activeDraftId.value] = { ...texts[activeDraftId.value], [index]: rest }
      localStorage.setItem(OVERVIEW_TEXTS_KEY, JSON.stringify(texts))
    }
  } catch { /* Eigene Texte bleiben dann bestehen. */ }
  readOverviewTexts()
  saveOverviewPhases(list)
}
function saveOverviewPhases(list) {
  ownOverviewPhases.value = list
  try { saveOwnPhases(localStorage, activeDraftId.value, list) } catch { /* Ohne Speicher nur für diese Sitzung. */ }
}
function changeOverviewMinutes(index, value) {
  const list = setOverviewMinutes(overviewPhases.value, index, value)
  if (list) saveOverviewPhases(list)
  return Boolean(list)
}
// Löschen und Verschieben: eigene Texte wandern mit, das Panel liest sie danach neu,
// sonst lägen sie noch auf den alten Positionen und die falsche Phase sähe gelöscht aus.
function changeOverviewOrder({ list, order }) {
  applyPhaseOrder(order)
  readOverviewTexts()
  saveOverviewPhases(list)
}
function resetOverviewPhases() {
  saveOverviewPhases(null)
  try {
    const texts = JSON.parse(localStorage.getItem('school-phase-overview-texts-v1') || '{}')
    if (texts[activeDraftId.value]) texts[activeDraftId.value] = withoutPhaseTexts(texts[activeDraftId.value])
    localStorage.setItem('school-phase-overview-texts-v1', JSON.stringify(texts))
  } catch { /* Eigene Texte bleiben dann erhalten. */ }
  readOverviewTexts()
}
// Phasenübersicht eines vergangenen Entwurfs übernehmen (Phasenliste und eigene Phasentexte)
// Alle Entwürfe, gruppiert nach Klasse wie im Seitenkopf; der geöffnete Entwurf ist ausgegraut.
const pastOverviewDraftGroups = computed(() => [...classes.map(item => ({ id: item.id, label: item.label })), { id: '', label: 'Ohne Klasse' }]
  .map(group => ({ label: group.label, drafts: draftHistory.value
    .filter(record => (record.classIds?.find(id => classes.some(item => item.id === id)) || '') === group.id)
    .map(record => ({ id: record.id, title: record.title, disabled: record.id === activeDraftId.value })) }))
  .filter(group => group.drafts.length))
function copyOverviewPhases(fromId) {
  // Die übernommene Phasenübersicht ist eine eigene Kopie für diesen Entwurf; der Quellentwurf bleibt unverändert.
  let list = null
  try { list = copyPhasesFrom(localStorage, draftHistory.value.find(record => record.id === fromId), activeDraftId.value) } catch { /* Ohne Speicher keine Übernahme. */ }
  if (!list) { error.value = 'Dieser Entwurf hat keine Phasen, die übernommen werden können.'; return }
  ownOverviewPhases.value = list
  readOverviewTexts()
  // Aktuelle Phase der Präsentationsansicht auf den Anfang setzen
  try { localStorage.setItem('school-phase-overview-current-v1', JSON.stringify({ draftId: activeDraftId.value, index: 0 })) } catch { /* Ohne Speicher weiter. */ }
}
function publishPhaseOverview() {
  const payload = { type: 'state', draftId: activeDraftId.value, phases: overviewPhases.value.map(phase => ({ ...phase })) }
  localStorage.setItem('school-phase-overview-v1', JSON.stringify(payload))
  phaseChannel.postMessage(payload)
}
phaseChannel.onmessage = event => {
  const data = event.data
  if (data?.type === 'request') { publishPhaseOverview(); return }
  // Abgelehnte Änderungen sofort zurücksetzen, damit die Übersicht nichts Ungespeichertes zeigt
  if (data?.draftId !== activeDraftId.value) { publishPhaseOverview(); return }
  // Die Dauer landet in der eigenen Phasenliste der Übersicht, nicht im Storymapping
  if (data.type === 'minutes' && !changeOverviewMinutes(data.index, data.value)) publishPhaseOverview()
}
function openPresentationPage(page) {
  if (!window.open(`/unterricht-planen/praesentationsboard/${page}`, `unterricht-praesentationsboard-${page}`)) error.value = 'Das Fenster konnte nicht geöffnet werden. Bitte Pop-ups erlauben.'
}
// Eigene Texte und aktuelle Phase der Präsentationsansicht wandern mit (nach Position gespeichert).
// order: alte Positionen in neuer Reihenfolge (nach Verschieben oder Löschen)
function applyPhaseOrder(order) {
  if (!order) return
  try {
    const texts = JSON.parse(localStorage.getItem('school-phase-overview-texts-v1') || '{}')
    if (texts[activeDraftId.value]) {
      texts[activeDraftId.value] = reorderByPosition(texts[activeDraftId.value], order)
      localStorage.setItem('school-phase-overview-texts-v1', JSON.stringify(texts))
    }
    const current = JSON.parse(localStorage.getItem('school-phase-overview-current-v1') || 'null')
    if (current?.draftId === activeDraftId.value && Number.isInteger(current.index)) localStorage.setItem('school-phase-overview-current-v1', JSON.stringify({ ...current, index: Math.max(0, order.indexOf(current.index)) }))
  } catch { /* Eigene Texte bleiben dann an ihrer Position. */ }
}
function openPhaseOverview(view = 'admin') {
  publishPhaseOverview()
  const open = phaseOverviewWindows[view]
  if (open && !open.closed) { open.focus(); return }
  phaseOverviewWindows[view] = window.open(`/unterricht-planen/phasenuebersicht?ansicht=${view}`, `unterricht-phasenuebersicht-${view}`)
  if (!phaseOverviewWindows[view]) error.value = 'Das Fenster konnte nicht geöffnet werden. Bitte Pop-ups erlauben.'
}
watch(() => [overviewPhases.value, activeDraftId.value], () => {
  publishPhaseOverview()
}, { flush: 'post' })
onBeforeUnmount(() => phaseChannel.close())
// Der Verlaufsplan liegt beim Laden in einem eingeklappten Panel; beim Aufklappen die Höhe neu messen.
let planFrameResize = null
async function remeasurePlanFrame() { await nextTick(); planFrameResize?.() }
function resizePlanFrame(event) {
  const frame = event.target
  const doc = frame.contentDocument
  if (!doc) return
  const resize = () => {
    const main = doc.querySelector('main')
    if (main) frame.style.height = `${Math.ceil(main.getBoundingClientRect().bottom + parseFloat(getComputedStyle(main).marginBottom))}px`
  }
  resize()
  planFrameResize = resize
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
// Phasenübersicht und Verlaufsplan werden im Entwurf mitgespeichert und so mit STRATO abgeglichen
// (Feld „planning“). Jede Änderung im Browser wird nach kurzer Pause in den Entwurf übernommen.
let planningTimer
function foldPlanning(record) {
  if (!record || record.isExample) return
  let local
  try { local = collectPlanning(localStorage, record.id) } catch { return }
  if ((record.planning ?? '') === local) return
  record.planning = local
  record.updatedAt = new Date().toISOString()
}
function foldAllPlanning() {
  if (!ready) return
  for (const record of draftHistory.value) foldPlanning(record)
}
function schedulePlanningFold() { clearTimeout(planningTimer); planningTimer = setTimeout(foldAllPlanning, 400) }
// Änderungen aus dem Verlaufsplan, dem Fenster der Phasenübersicht oder einem anderen Tab
function onPlanningStorage(event) { if (affectsPlanning(event.key)) schedulePlanningFold() }
window.addEventListener('storage', onPlanningStorage)
onBeforeUnmount(() => { window.removeEventListener('storage', onPlanningStorage); clearTimeout(planningTimer) })
watch([ownOverviewPhases, overviewTexts, planVersions], schedulePlanningFold, { deep: true })
// Gespeicherten Stand eines Entwurfs in den Browser schreiben; Verlaufsplan und Phasenfenster übernehmen ihn selbst.
function applyStoredPlanning(record) {
  try { if (!applyPlanning(localStorage, record.id, record.planning)) return } catch { return }
  if (record.id !== activeDraftId.value) return
  try { ownOverviewPhases.value = loadOwnPhases(localStorage, record.id) } catch { ownOverviewPhases.value = null }
  readOverviewTexts()
  const keep = planVersions.value.active
  const current = freshPlanVersions()
  planVersions.value = { ...current, active: keep === TEMPLATE_TAB || current.versions.some(version => version.id === keep) ? keep : current.active }
  publishPhaseOverview()
}
// Vom Server übernommene Entwürfe: deren Stand gilt. Danach Eigenes aus dem Browser nachtragen,
// falls ein Entwurf noch ohne Phasenübersicht und Verlaufsplan gespeichert war.
function receivedPlanning(ids) {
  for (const id of ids) {
    const record = draftHistory.value.find(item => item.id === id)
    if (record && typeof record.planning === 'string' && record.planning !== collectPlanning(localStorage, id)) applyStoredPlanning(record)
  }
  foldAllPlanning()
}
// Beim Start: Eigenes aus dem Browser in die Entwürfe übernehmen bzw. einen leeren Browser aus den Entwürfen füllen
function reconcilePlanning() {
  for (const record of draftHistory.value) {
    if (record.isExample) continue
    let local
    try { local = collectPlanning(localStorage, record.id) } catch { continue }
    const action = reconcileAction(local, record.planning)
    if (action === 'fold') foldPlanning(record)
    else if (action === 'apply') applyStoredPlanning(record)
  }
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
  const requestText = entryAdjustPrompt({ form, classIds: classIds.value, entryIds: entryIds.value, guidance: entryGuidance.value, storyMapping: visibleStoryMapping.value })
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
async function adjustTaskSubtasks(key) {
  if (busy.value || jobId.value || !taskNames[key] || !taskGuidance[key].trim()) return
  if (service.value !== 'ready') { error.value = 'Der lokale Dienst ist nicht verfügbar. Bitte die Verbindung prüfen.'; return }
  const requestText = taskAdjustPrompt({ form, classIds: classIds.value, key, guidance: taskGuidance[key], storyMapping: visibleStoryMapping.value })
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
const planBusy = computed(() => busy.value && jobType.value === 'plan')
const canProposePlan = computed(() => service.value === 'ready' && !busy.value && !jobId.value && Boolean(activeDraftId.value) && Boolean(lessonDraft.value.trim()))
// 4: Statusmeldung gehört zum jeweiligen Entwurf
watch(activeDraftId, () => { planNotice.value = '' })
function planApi() {
  try { return planFrame.value?.contentWindow?.verlaufsplanApi || null } catch { return null }
}
// Die Phasenübersicht ist vom Verlaufsplan getrennt: Es werden keine Phasendauern aus ihr übernommen.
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
    className: classLabels(classIds.value),
    arrangement: form.arrangement,
    socialForm: socialForms.find(item => item.id === form.socialForm)?.label || '',
    mediaMaterials: form.mediaMaterials,
    goalContext: cognitiveGoalContext(selectedCognitiveGoalIds.value) + affectiveGoalContext(selectedAffectiveGoalIds.value),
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
  const changes = planChanges(structure, proposal, [], planLimits(api.structure('template')))
  planStale.value = stale
  planTiming.value = describeSchedule(planSchedule(structure))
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
      assignmentUrls.value = validAssignmentUrls(saved.assignmentUrls)
      autoAssignedUrls.value = validAutoAssigned(saved.autoAssignedUrls)
      interactiveUrls.value = validAssignmentUrls(saved.interactiveUrls)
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
  reconcilePlanning()
  runFixedAssignments()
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
onBeforeUnmount(() => { disposed = true; clearTimeout(pollTimer); clearTimeout(planningTimer); foldAllPlanning(); flushDraftSync(); save() })
</script>

<template>
  <main class="builder-page">
    <div class="builder-shell">
      <RouterLink to="/" class="back">← Unterricht entwerfen</RouterLink>
      <header class="page-header"><div class="page-title-row"><div class="lesson-heading"><h1 class="lesson-title">{{ lessonTitle }}</h1><p v-if="lessonSubtitle" class="lesson-subtitle">{{ lessonSubtitle }}</p><p class="lesson-id">Stunden-ID <code>{{ activeDraftId }}</code><button type="button" class="lesson-id-copy" :aria-label="idCopied ? 'Stunden-ID kopiert' : 'Stunden-ID kopieren'" @click="copyDraftId">{{ idCopied ? 'Kopiert ✓' : 'Kopieren' }}</button></p></div><div class="header-side"><div class="header-actions"><Button :label="selectedClassLabel || 'Klasse auswählen'" icon-pos="right" outlined class="new-draft-button" aria-haspopup="menu" aria-controls="class-menu" :disabled="busy || !!jobId" @click="classMenu?.toggle($event)"><template #icon><PhCaretDown :size="14" weight="bold" aria-hidden="true" /></template></Button><Menu id="class-menu" ref="classMenu" :model="classItems" popup /><Button label="Vergangene Unterrichtsentwürfe" icon-pos="right" outlined class="new-draft-button" aria-haspopup="dialog" aria-controls="past-drafts-menu" :disabled="busy || !!jobId || !draftHistory.length" @click="pastDraftsMenu?.toggle($event)"><template #icon><PhCaretDown :size="14" weight="bold" aria-hidden="true" /></template></Button><Popover id="past-drafts-menu" ref="pastDraftsMenu"><PanelMenu :model="pastDraftItems" class="past-drafts-list" :style="{ width: 'min(380px, calc(100vw - 48px))', maxHeight: '60vh', overflowY: 'auto' }" /></Popover><Button label="Neuer Unterrichtsentwurf" class="new-draft-button new-draft-primary" :disabled="busy || !!jobId" @click="newLessonDraft" /></div><p v-if="syncLabel" class="header-sync" :class="{ 'sync-error': syncState === 'error' }" role="status">{{ syncLabel }}<Button v-if="syncState === 'error'" label="Erneut abgleichen" text size="small" @click="syncDrafts" /></p></div></div></header>
      <Message v-if="storageError" severity="warn" :closable="false">{{ storageError }}</Message>
      <Message v-if="error" severity="error" :closable="false">{{ error }}</Message>
      <div v-if="busy" class="job-status" role="status">{{ jobType === 'review' ? 'Codex prüft den aktuellen Unterrichtsentwurf aus den ausgewählten Sichtweisen …' : 'Codex bearbeitet deinen aktuellen Auftrag …' }}</div>
      <Message v-if="!aiLocal" severity="info" :closable="false">Online lassen sich die Unterrichtsentwürfe ansehen und bearbeiten. Die mit „Nur lokal“ markierten KI-Funktionen benötigen den lokalen Codex-Dienst und stehen nur bei <code>npm run serve</code> zur Verfügung.</Message>
      <Button v-if="jobId && !busy" label="Auftrag erneut abrufen" outlined @click="resumeJob" />

      <Panel header="Stundenthema" toggleable collapsed class="content-panel">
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
          <ColumnPrompt :service="service" :stale="workflowStep === 'goal' && promptStale" :disabled="busy || !!jobId" @check-service="checkService" @open-prompt="openStepPrompt('goal')" />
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
          <ColumnPrompt :service="service" :stale="workflowStep === 'lesson' && promptStale" :disabled="busy || !!jobId" @check-service="checkService" @open-prompt="openStepPrompt('lesson')" />
          <div class="actions"><Button label="Unterricht vorschlagen" class="goal-suggestion-button" :loading="busy && jobType === 'lesson'" :disabled="busy || !!jobId || !aiLocal" @click="startLessonSuggestion" /><span v-if="!aiLocal" class="local-only" title="Diese KI-Funktion benötigt den lokalen Codex-Dienst und steht online nicht zur Verfügung.">Nur lokal</span></div><p v-if="workflowStep === 'lesson' && !form.goal.trim()" class="help">Ergänze zuerst das Lernziel.</p>
        </section>

      </div>
      </Panel>
      <Dialog v-model:visible="promptDialogOpen" :header="workflowStep === 'goal' ? 'Prompt · Lernziel vorschlagen' : workflowStep === 'lesson' ? 'Prompt · Unterricht vorschlagen' : 'Aktueller Prompt'" modal dismissable-mask :style="{ width: 'min(780px, calc(100vw - 32px))' }">
        <label for="lesson-prompt" class="sr-only">Bearbeitbarer Prompt für Codex</label><Textarea id="lesson-prompt" ref="promptInput" v-model="prompt" rows="12" class="prompt-input" style="width: 100%; box-sizing: border-box; min-height: 240px; max-height: 50vh; overflow-y: auto; resize: vertical;" />
        <Message v-if="promptStale" severity="warn" :closable="false">Die Vorgaben haben sich geändert. Aktualisiere den Prompt oder behalte den manuellen Prompt.</Message>
        <div class="actions"><Button v-if="promptOverride !== null" label="Aus Eingaben aktualisieren" size="small" outlined @click="refreshPrompt" /><Button v-if="promptStale" label="Manuellen Prompt beibehalten" size="small" outlined @click="promptStale = false" /></div>
      </Dialog>
      <section class="mapping-section" aria-labelledby="proposal-heading"><Panel v-model:collapsed="architectureCollapsed" header="Stundenarchitektur (Story Mapping)" toggleable class="content-panel"><div class="column-heading"><div class="mapping-heading-row"><h2 id="proposal-heading" ref="centerHeading" tabindex="-1">Aktuelles Storymapping</h2><Button label="Als PDF herunterladen" outlined size="small" @click="storyBoard?.exportPdf()" /></div></div>
        <p v-if="!lessonDraft" class="help">Das Grundgerüst ist noch unausgefüllt. Ergänze passende Handlungsschritte oder erstelle einen Vorschlag.</p>
          <StoryMappingBoard :key="boardVersion" ref="storyBoard" v-model:text="visibleStoryMapping" v-model:entry-ids="entryIds" v-model:entry-guidance="entryGuidance" @adjust-entry="adjustEntrySubtasks" :task-guidance="taskGuidance" @update:task-guidance="value => Object.assign(taskGuidance, value)" @adjust-task="adjustTaskSubtasks" v-model:class-ids="classIds" v-model:arrangement="form.arrangement" :arrangement-descriptions="arrangementDescriptions" :readonly="phasesLocked" />
          <div class="list-upload">
            <Button label="Storymapping als hierarchische Liste hochladen" outlined size="small" :disabled="phasesLocked" @click="listUploadInput?.click()" />
            <input ref="listUploadInput" type="file" accept=".txt,.md,.docx" class="sr-only" tabindex="-1" aria-hidden="true" @change="uploadHierarchicalList">
            <p class="help">Datei als .txt, .md oder .docx, nummeriert als „1 Einstieg (ca. 5 Min.)“, „1.1 Task“, „1.1.1 Subtask“.</p>
            <Message v-if="listUploadMessage" :severity="listUploadError ? 'error' : 'success'" :closable="false">{{ listUploadMessage }}</Message>
          </div>
          </Panel>
          <Panel header="Verlaufsplan" toggleable collapsed style="margin-top: 8px" @toggle="remeasurePlanFrame">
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
          <PhaseOverviewPanel :phases="panelPhases" :set-field="changeOverviewField" :custom="ownOverviewPhases !== null" :set-minutes="changeOverviewMinutes" :set-show-time="(index, value) => { const list = setOverviewShowTime(overviewPhases, index, value); if (list) saveOverviewPhases(list) }" :set-show-countdown="(index, value) => { const list = setOverviewShowCountdown(overviewPhases, index, value); if (list) saveOverviewPhases(list) }" :add-phase="() => saveOverviewPhases(addOverviewPhase(overviewPhases))" :move-phase="(from, to) => changeOverviewOrder(moveOverviewPhase(overviewPhases, from, to))" :remove-phase="index => changeOverviewOrder(removeOverviewPhase(overviewPhases, index))" :past-draft-groups="pastOverviewDraftGroups" @copy="copyOverviewPhases" @open="openPhaseOverview" @reset="resetOverviewPhases" />
          <Panel header="Präsentationsboard" toggleable collapsed style="margin-top: 8px">
            <div class="board-buttons">
              <Button label="Upload" outlined size="small" title="Seite für die Klasse: zwei SVG-Dateien hochladen, testen und zum Board schicken" @click="openPresentationPage('upload')" />
              <Button label="Board öffnen" size="small" title="Alle animierten Initialen für den Beamer, höchstens 8 pro Seite" @click="openPresentationPage('board')" />
              <Button label="Board Admin" outlined size="small" title="Hochgeladene Buchstaben ansehen und einzelne löschen" @click="openPresentationPage('admin')" />
              <Button label="Beispielansicht" outlined size="small" title="So sieht das Board mit 23 hochgeladenen Buchstaben aus" @click="openPresentationPage('beispiel')" />
            </div>
          </Panel>
          <ArbeitsauftragPanel :class-id="classIds[0] || ''" :lesson-title="draftTitle(visibleStoryMapping)" :draft-id="activeDraftId" v-model:assigned="assignmentUrls" />
          <InteraktivPanel v-model:assigned="interactiveUrls" />
          <DraftHistoryPanel :drafts="draftHistory" :active-id="activeDraftId" :busy="busy" :sync-label="syncLabel" :sync-error="syncState === 'error'" @open="openDraft" @delete="requestDeleteDraft" @resync="syncDrafts" />
          <Panel v-if="rawResponse" header="Antwort im Original" toggleable class="notes-panel"><label for="raw-response" class="sr-only">Vollständige Antwort bearbeiten</label><Textarea id="raw-response" v-model="rawResponse" rows="12" /></Panel>
          <Panel v-if="legacyDraft" header="Bisheriger vollständiger Entwurf" toggleable collapsed class="notes-panel"><p class="help">Dein Entwurf aus der vorherigen Ansicht bleibt hier erhalten.</p><label for="legacy-draft" class="sr-only">Bisherigen Entwurf bearbeiten</label><Textarea id="legacy-draft" v-model="legacyDraft" rows="12" /></Panel>
          
      </section>
      <Panel header="Sonstiges" toggleable collapsed class="content-panel misc-panel">
        <ReviewPanel v-model:selected="selectedPerspectives" v-model:expanded="expandedPerspectives" :reviews="reviews" :stale-ids="staleReviewIds" :can-review="canReview" :loading="busy && jobType === 'review'" :has-design="hasDesign" :ai-local="aiLocal" @submit="submit('review')" @update-review="(id, value) => { reviews[id] = value }" />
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
        <LearningTheoriesPanel v-model:selected="selectedTheoryIds" @open="document => { activeTheory = document; theoryDialogOpen = true }" />
      </Panel>
    </div>
    <GmtFortschritt v-model:visible="gmtDialogOpen" />
    <MaterialsDialog v-model:visible="materialsDialogOpen" :text="form.mediaMaterials" :documents="materialDocuments" @save="saveMaterials" />
    <PlanProposalDialog v-model:visible="planDialogOpen" :proposal="planProposal" :timing="planTiming" :stale="planStale" @select="(change, value) => { change.selected = value }" @select-all="setAllPlanChanges" @apply="applyPlanProposal" @discard="discardPlanProposal" />
    <Dialog v-model:visible="deleteDraftDialogOpen" header="Unterrichtsentwurf löschen" modal :style="{ width: 'min(480px, calc(100vw - 32px))' }">
      <p>„{{ draftToDelete?.title }}“ endgültig löschen?</p>
      <template #footer>
        <Button label="Abbrechen" outlined @click="deleteDraftDialogOpen = false" />
        <Button label="Löschen" severity="danger" :disabled="busy" @click="deleteDraft" />
      </template>
    </Dialog>
    <AffectiveGoalsDialog v-model:visible="affectiveDialogOpen" v-model:selected="selectedAffectiveGoalIds" />
    <EpaDialog v-model:visible="epaDialogOpen" />
    <CognitiveGoalsDialog v-model:visible="cognitiveDialogOpen" v-model:selected="selectedCognitiveGoalIds" />
    <TheoryDialog v-model:visible="theoryDialogOpen" :theory="activeTheory" />
  </main>
</template>

<style scoped>
.builder-page { min-height: 100vh; background: #f8f7f3; color: #202d32; font-family: 'Jost', Arial, sans-serif; }
.builder-shell { width: 100%; max-width: 1920px; box-sizing: border-box; padding: 28px 24px 60px; margin: auto; }
.back { color: #526166; font-size: 14px; text-underline-offset: 4px; }
.page-header { padding: 22px 0 12px; }
.page-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.page-title-row h1 { margin: 0; }
/* Button nach Style-Kit (Outline-Variante): Primärfarbe für Rahmen und Schrift, ganz rechts im Kopf. */
.header-side { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; margin-left: auto; }
.header-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }
/* Speicherstatus (STRATO) immer sichtbar unter den Buttons */
.page-header p.header-sync { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin: 0; font-size: 14px; color: #526166; }
.page-header p.header-sync.sync-error { color: #a1301f; }
.page-title-row .new-draft-button { background: transparent; border-color: var(--school-primary); color: var(--school-primary); }
.page-title-row .new-draft-button:not(:disabled):hover { background: color-mix(in srgb, var(--school-primary) 8%, transparent); border-color: var(--school-primary); color: var(--school-primary); }
.page-title-row .new-draft-button:focus-visible { outline: 2px solid var(--school-primary); outline-offset: 2px; }
/* Neuer Unterrichtsentwurf: gefüllt, damit er sich von den anderen Buttons abhebt */
.page-title-row .new-draft-primary, .page-title-row .new-draft-primary:not(:disabled):hover { background: var(--school-primary); border-color: var(--school-primary); color: #fff; }
.page-title-row .new-draft-primary:not(:disabled):hover { background: color-mix(in srgb, var(--school-primary) 85%, #000); }
.page-header p.lesson-id { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 4px 0 0; font-size: 13px; color: #6b777b; }
.lesson-id code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12.5px; color: #3c494d; user-select: all; }
.lesson-id-copy { padding: 2px 8px; border: 1px solid #c9d1d3; border-radius: 4px; background: #fff; color: var(--school-primary); font: inherit; font-size: 12.5px; cursor: pointer; }
.lesson-id-copy:hover { border-color: var(--school-primary); }
.lesson-id-copy:focus-visible { outline: 2px solid var(--school-primary); outline-offset: 2px; }
.lesson-heading { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.page-header p.lesson-subtitle { margin: 0; font-size: clamp(17px, 1.5vw, 21px); line-height: 1.35; color: #526166; }
.page-title-row h1.lesson-title { font-size: clamp(20px, 1.8vw, 26px); letter-spacing: -.01em; line-height: 1.3; }
.eyebrow { font-size: 11px; font-weight: 500; letter-spacing: .12em; color: #536c5a; margin: 0 0 10px; }
h1 { font-size: clamp(30px, 3vw, 44px); font-weight: 500; letter-spacing: -.03em; margin: 0; }
h2 { font-size: 23px; font-weight: 500; line-height: 1.3; margin: 0 0 12px; }
h3 { font-size: 21px; font-weight: 500; margin: 0; }
p { line-height: 1.6; }
.page-header p:last-child { margin-bottom: 0; }
.inactive-design { opacity: .48; }
.builder-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: start; }
.mapping-section { margin-top: 8px; }
.list-upload { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin-top: 16px; }
.list-upload .help { margin: 0; }
.board-buttons { display: flex; flex-wrap: wrap; gap: 8px; }
.mapping-heading-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.mapping-heading-row h2 { margin: 0; }
.column { min-width: 0; }
.column-heading { margin-bottom: 22px; }
.prerequisites { padding: 20px 16px; border: 1px solid #dce3d9; border-radius: 14px; background: #eef2eb; }
.proposal { padding: 4px 0; }
.choice-panel, .prompt-panel, .notes-panel { margin-top: 16px; }
.content-panel { margin-bottom: 0; }
.misc-panel { margin-top: 8px; }
/* PrimeVue legt den Panel-Inhalt in ein Grid mit min-width: auto. Breite Inhalte (Storymapping-Board) würden die Seite
   sonst aufweiten und das Board in eine Mess-Schleife bringen. Inhalt deshalb auf die verfügbare Breite begrenzen. */
.builder-shell :deep(.p-panel-content-container) { grid-template-columns: minmax(0, 1fr); }
.builder-shell :deep(.p-panel-content-wrapper) { min-width: 0; }
/* Auf- und Zuklappen ist eine Aktion: Plus/Minus in der Primärfarbe des Style-Kits (wie in der Themenspalte des Style-Kits). */
.builder-shell :deep(.p-panel-toggle-button.p-button) { color: var(--school-primary); }
/* Plus/Minus links vor dem Titel; auf- und zugeklappt wird nur über diesen Button. */
.builder-shell :deep(.p-panel-toggleable > .p-panel-header) { flex-direction: row-reverse; justify-content: flex-end; gap: 8px; }
.builder-shell :deep(.p-panel-toggle-button.p-button:not(:disabled):hover) { color: var(--school-primary); background: color-mix(in srgb, var(--school-primary) 8%, transparent); }
.builder-shell :deep(.p-panel-toggle-button.p-button:focus-visible) { outline: 2px solid var(--school-primary); outline-offset: 2px; }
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
.theory-trigger { padding: 0; color: inherit; text-align: left; font-size: 14px; line-height: 1.5; text-decoration: underline; text-underline-offset: 3px; }
.theory-trigger :deep(.p-button-label) { font-weight: 400; }
.goal-types { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; margin: 20px 0 12px; }
.cognitive-selection { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.6; overflow-wrap: anywhere; }
.cognitive-selection li + li { margin-top: 6px; }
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
.design-status :deep(.p-button-label) { white-space: normal; line-height: 1.45; }
.local-only { display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 999px; background: #fdecd8; color: #8a4b0f; font-size: 12px; font-weight: 600; vertical-align: middle; }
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
.prompt-input { max-height: none; overflow-y: hidden; resize: none; }
.job-status { padding: 14px 18px; border-radius: 10px; margin-bottom: 20px; background: #e5eee0; font-size: 14px; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@media (max-width: 1100px) {
  .builder-columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 700px) {
  .builder-shell { padding: 24px 14px 40px; }
  .page-header { align-items: flex-start; flex-direction: column; }
  .builder-columns { grid-template-columns: minmax(0, 1fr); }
  .phase-card { padding: 18px 14px; }
  .phase-heading { gap: 10px; }
  .phase-heading > div:first-child { gap: 8px; }
  h3 { font-size: 18px; }
  .time-field { width: 70px; }
}
</style>
