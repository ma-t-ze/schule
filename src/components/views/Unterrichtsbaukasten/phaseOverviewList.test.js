import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setShowTime, addPhase, movePhase, removePhase, setMinutes, loadOwnPhases, saveOwnPhases, reorderByPosition, withoutPhaseTexts } from './phaseOverviewList.js'

const phases = [
  { heading: 'Exposition: Der Einstieg', text: 'Einstieg', minutes: 5, showTime: false, showCountdown: false, color: 0 },
  { heading: 'Steigende Handlung: Erarbeitung', text: 'Erarbeitung', minutes: 20, showTime: false, showCountdown: false, color: 1 },
  { heading: 'Abschluss & Ausblick', text: 'Reflexion', minutes: 7, showTime: false, showCountdown: false, color: 2 }
]
const memory = () => { const data = {}; return { getItem: key => data[key] ?? null, setItem: (key, value) => { data[key] = value } } }

test('every phase can be deleted, including the first and the last one', () => {
  const { list, order } = removePhase(phases, 0)
  assert.deepEqual(list.map(phase => phase.text), ['Erarbeitung', 'Reflexion'])
  assert.deepEqual(order, [1, 2])
  assert.deepEqual(removePhase(removePhase(list, 1).list, 0).list, [])
  assert.deepEqual(phases.length, 3)
})

test('insert and move keep heading, text and duration with the phase', () => {
  const inserted = addPhase(phases)
  assert.deepEqual(inserted[3], { heading: 'Neue Phase', text: '', minutes: null, showTime: false, showCountdown: false, color: 3 })
  const { list, order } = movePhase(inserted, 3, 1)
  assert.deepEqual(list.map(phase => phase.heading), ['Exposition: Der Einstieg', 'Neue Phase', 'Steigende Handlung: Erarbeitung', 'Abschluss & Ausblick'])
  assert.deepEqual(order, [0, 3, 1, 2])
  assert.deepEqual(reorderByPosition({ 1: 'a', 2: 'b' }, order), { 2: 'a', 3: 'b' })
  // Stundenthema und Untertitel gehen beim Verschieben und Löschen nicht verloren
  assert.deepEqual(reorderByPosition({ topic: 'Vom Schriftzug zur Vektorkontur', subtitle: 'Kontur', 0: 'x' }, [1, 0]), { topic: 'Vom Schriftzug zur Vektorkontur', subtitle: 'Kontur', 1: 'x' })
  assert.deepEqual(withoutPhaseTexts({ topic: 'T', subtitle: 'U', 0: 'x' }), { topic: 'T', subtitle: 'U' })
})

test('the time checkbox is stored per phase', () => {
  const list = setShowTime(phases, 1, true)
  assert.deepEqual(list.map(phase => phase.showTime), [false, true, false])
  assert.equal(setShowTime(list, 1, false)[1].showTime, false)
  assert.equal(setShowTime(phases, 9, true), null)
})

test('durations are checked', () => {
  assert.equal(setMinutes(phases, 1, '25')[1].minutes, 25)
  assert.equal(setMinutes(phases, 1, '')[1].minutes, null)
  assert.equal(setMinutes(phases, 1, '0'), null)
  assert.equal(setMinutes(phases, 9, '5'), null)
})

test('the own list is stored per draft and can be removed again', () => {
  const storage = memory()
  assert.equal(loadOwnPhases(storage, 'a'), null)
  saveOwnPhases(storage, 'a', phases)
  saveOwnPhases(storage, 'b', [])
  assert.deepEqual(loadOwnPhases(storage, 'a'), phases)
  assert.deepEqual(loadOwnPhases(storage, 'b'), [])
  saveOwnPhases(storage, 'a', null)
  assert.equal(loadOwnPhases(storage, 'a'), null)
})

test('phase overview of a past draft can be copied into the current draft', async () => {
  const { copyPhasesFrom, defaultPhases, TEXTS_KEY } = await import('./phaseOverviewList.js')
  const storage = memory()
  saveOwnPhases(storage, 'alt', phases)
  storage.setItem(TEXTS_KEY, JSON.stringify({ alt: { topic: 'Alt', 0: { heading: 'Los geht’s' }, 9: { text: 'verwaist' } }, neu: { topic: 'Neu', 1: { text: 'alt' } } }))
  const list = copyPhasesFrom(storage, { id: 'alt', text: '' }, 'neu')
  assert.deepEqual(list.map(phase => phase.minutes), [5, 20, 7])
  assert.deepEqual(loadOwnPhases(storage, 'neu').map(phase => phase.heading), phases.map(phase => phase.heading))
  // Stundenthema des aktuellen Entwurfs bleibt, Phasentexte kommen aus dem alten Entwurf
  assert.deepEqual(JSON.parse(storage.getItem(TEXTS_KEY)).neu, { topic: 'Neu', 0: { heading: 'Los geht’s' } })
  // Entwurf ohne eigene Phasenliste: Grundvorschlag, nichts aus dem Storymapping
  const fromDefault = copyPhasesFrom(storage, { id: 'ohne-liste', text: '# Titel\n\n| Aktivität | Einleitung |\n|---|---|' }, 'neu')
  assert.deepEqual(fromDefault, defaultPhases())
  assert.equal(fromDefault.length, 5)
  assert.ok(fromDefault.every(phase => phase.text === '' && phase.minutes === null))
})

test('countdown can be switched on per phase; old lists keep it in phase 2 and 4', async () => {
  const { setShowCountdown, defaultPhases } = await import('./phaseOverviewList.js')
  assert.deepEqual(defaultPhases().map(phase => phase.showCountdown), [false, true, false, true, false])
  assert.deepEqual(setShowCountdown(phases, 0, true).map(phase => phase.showCountdown), [true, false, false])
  assert.equal(setShowCountdown(phases, 5, true), null)
  const storage = memory()
  storage.setItem('school-phase-overview-list-v1', JSON.stringify({ alt: phases.map(({ showCountdown, ...phase }) => phase) }))
  assert.deepEqual(loadOwnPhases(storage, 'alt').map(phase => phase.showCountdown), [false, true, false])
  saveOwnPhases(storage, 'neu', setShowCountdown(phases, 2, true))
  assert.deepEqual(loadOwnPhases(storage, 'neu').map(phase => phase.showCountdown), [false, false, true])
})

test('heading and text of a copied phase can be edited without touching the source draft', async () => {
  const { copyPhasesFrom, setPhaseField, withOwnTexts } = await import('./phaseOverviewList.js')
  const storage = memory()
  saveOwnPhases(storage, 'alt', phases)
  const copied = copyPhasesFrom(storage, { id: 'alt' }, 'neu')
  saveOwnPhases(storage, 'neu', setPhaseField(setPhaseField(copied, 0, 'heading', 'Ankommen'), 0, 'text', '**Neu**'))
  assert.deepEqual(loadOwnPhases(storage, 'neu')[0], { ...phases[0], heading: 'Ankommen', text: '**Neu**' })
  assert.deepEqual(loadOwnPhases(storage, 'alt'), phases)
  assert.equal(setPhaseField(phases, 0, 'minutes', 3), null)
  assert.deepEqual(withOwnTexts(phases, { 1: { text: 'Admin', label: 'x' } }).map(phase => phase.text), ['Einstieg', 'Admin', 'Reflexion'])
})

test('every phase keeps its color when another phase is deleted or moved', async () => {
  const { defaultPhases } = await import('./phaseOverviewList.js')
  const five = defaultPhases()
  assert.deepEqual(five.map(phase => phase.color), [0, 1, 2, 3, 4])
  assert.deepEqual(removePhase(five, 1).list.map(phase => phase.color), [0, 2, 3, 4])
  assert.deepEqual(movePhase(five, 0, 4).list.map(phase => phase.color), [1, 2, 3, 4, 0])
  // Neue Phase bekommt eine freie Farbe, sonst die nächste nach der letzten
  assert.equal(addPhase(removePhase(five, 1).list).at(-1).color, 1)
  assert.equal(addPhase(five).at(-1).color, 0)
  // Ältere gespeicherte Listen ohne Farbe bekommen sie einmalig nach Position
  const storage = memory()
  storage.setItem('school-phase-overview-list-v1', JSON.stringify({ alt: phases.map(({ color, ...phase }) => phase) }))
  assert.deepEqual(loadOwnPhases(storage, 'alt').map(phase => phase.color), [0, 1, 2])
})
