import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setShowTime, addPhase, movePhase, removePhase, setMinutes, loadOwnPhases, saveOwnPhases, reorderByPosition, withoutPhaseTexts } from './phaseOverviewList.js'

const phases = [
  { heading: 'Exposition: Der Einstieg', text: 'Einstieg', minutes: 5, showTime: false },
  { heading: 'Steigende Handlung: Erarbeitung', text: 'Erarbeitung', minutes: 20, showTime: false },
  { heading: 'Abschluss & Ausblick', text: 'Reflexion', minutes: 7, showTime: false }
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
  assert.deepEqual(inserted[3], { heading: 'Neue Phase', text: '', minutes: null, showTime: false })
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
