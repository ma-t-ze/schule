import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadPlanVersions, addPlanVersion, removePlanVersion, removeAllPlanVersions, versionLabel, textsKey, versionsKey, TEMPLATE_TAB } from './planVersions.js'

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
    keys: () => [...data.keys()]
  }
}
const draft = '3f1c2b9e-1111-4222-8333-444455556666'

test('Neuer Unterrichtsentwurf: nur die Vorlage', () => {
  assert.deepEqual(loadPlanVersions(memoryStorage(), draft), { versions: [], active: TEMPLATE_TAB, next: 1 })
  assert.deepEqual(loadPlanVersions(memoryStorage(), ''), { versions: [], active: TEMPLATE_TAB, next: 1 })
})

test('Bisheriger Verlaufsplan wird „Entwurf 1“', () => {
  const storage = memoryStorage({ [textsKey(draft)]: '{"v":2,"cells":[]}' })
  const state = loadPlanVersions(storage, draft)
  assert.deepEqual(state, { versions: [{ id: draft, number: 1 }], active: draft, next: 2 })
  assert.equal(versionLabel(state.versions[0]), 'Entwurf 1')
})

test('Neue Fassung: fortlaufende Nummer, gespeicherte Zellen, wird geöffnet', () => {
  const storage = memoryStorage({ [textsKey(draft)]: '{"v":2,"cells":["a"]}' })
  let state = loadPlanVersions(storage, draft)
  const { state: next, version } = addPlanVersion(storage, draft, state, ['<strong>x</strong>', 'y'])
  assert.equal(version.number, 2)
  assert.equal(version.id, `${draft}-v2`)
  assert.equal(next.active, version.id)
  assert.deepEqual(JSON.parse(storage.getItem(textsKey(version.id))), { v: 2, cells: ['<strong>x</strong>', 'y'] })
  // Liste ist gespeichert und wird beim nächsten Laden gelesen
  state = loadPlanVersions(storage, draft)
  assert.deepEqual(state.versions.map(versionLabel), ['Entwurf 1', 'Entwurf 2'])
  assert.equal(state.active, version.id)
  // Die vorherige Fassung bleibt unverändert
  assert.deepEqual(JSON.parse(storage.getItem(textsKey(draft))), { v: 2, cells: ['a'] })
})

test('Nummern und IDs werden nie wiederverwendet, auch nicht nach dem Löschen', () => {
  const storage = memoryStorage()
  let state = loadPlanVersions(storage, draft)
  state = addPlanVersion(storage, draft, state, ['1']).state
  state = addPlanVersion(storage, draft, state, ['2']).state
  removePlanVersion(storage, draft, state, `${draft}-v2`)
  // Auch nach erneutem Laden aus dem Speicher bleibt der Zähler erhalten
  const { version } = addPlanVersion(storage, draft, loadPlanVersions(storage, draft), ['3'])
  assert.equal(version.number, 3)
  assert.equal(version.id, `${draft}-v3`)
  // Verwaiste Texte unter der Wunsch-ID werden nicht überschrieben
  storage.setItem(textsKey(`${draft}-v4`), '{"v":2,"cells":["alt"]}')
  const { version: other } = addPlanVersion(storage, draft, loadPlanVersions(storage, draft), ['4'])
  assert.notEqual(other.id, `${draft}-v4`)
  assert.deepEqual(JSON.parse(storage.getItem(textsKey(`${draft}-v4`))), { v: 2, cells: ['alt'] })
})

test('Löschen: Texte weg, geöffnete Fassung wechselt zur letzten bzw. zur Vorlage', () => {
  const storage = memoryStorage()
  let state = loadPlanVersions(storage, draft)
  state = addPlanVersion(storage, draft, state, ['1']).state
  state = addPlanVersion(storage, draft, state, ['2']).state
  const [first, second] = state.versions
  state = removePlanVersion(storage, draft, state, second.id)
  assert.equal(storage.getItem(textsKey(second.id)), null)
  assert.equal(state.active, first.id)
  state = removePlanVersion(storage, draft, state, first.id)
  assert.deepEqual(state, { versions: [], active: TEMPLATE_TAB, next: 3 })
  assert.deepEqual(loadPlanVersions(storage, draft), { versions: [], active: TEMPLATE_TAB, next: 3 })
  // Unbekannte ID ändert nichts
  assert.equal(removePlanVersion(storage, draft, state, 'gibt-es-nicht'), state)
})

test('Beschädigte Liste und ungültige Einträge werden ignoriert', () => {
  const storage = memoryStorage({ [versionsKey(draft)]: JSON.stringify({ versions: [{ id: 'ok-1', number: 1 }, { id: '<script>', number: 2 }, { id: 'x', number: 0 }], active: 'weg' }) })
  assert.deepEqual(loadPlanVersions(storage, draft), { versions: [{ id: 'ok-1', number: 1 }], active: 'ok-1', next: 2 })
  storage.setItem(versionsKey(draft), '{kaputt')
  assert.deepEqual(loadPlanVersions(storage, draft).versions, [])
})

test('removeAllPlanVersions räumt alle Fassungen eines Unterrichtsentwurfs auf', () => {
  const storage = memoryStorage({ [textsKey(draft)]: '{}', 'fremd': '1' })
  addPlanVersion(storage, draft, loadPlanVersions(storage, draft), ['1'])
  removeAllPlanVersions(storage, draft)
  assert.deepEqual(storage.keys(), ['fremd'])
})
