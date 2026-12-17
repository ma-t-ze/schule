import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collectPlanning, applyPlanning, reconcileAction, affectsPlanning } from './draftPlanningSync.js'
import { LIST_KEY, TEXTS_KEY } from './phaseOverviewList.js'
import { versionsKey, textsKey } from './planVersions.js'

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return { getItem: key => (data.has(key) ? data.get(key) : null), setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key), data }
}
const draft = 'entwurf-a'
const other = 'entwurf-b'
function filled() {
  return memoryStorage({
    [LIST_KEY]: JSON.stringify({ [draft]: [{ heading: 'Einstieg', minutes: 5 }], [other]: [{ heading: 'Fremd', minutes: 9 }] }),
    [TEXTS_KEY]: JSON.stringify({ [draft]: { 0: { text: 'Hallo' }, topic: 'Vektoren' }, [other]: { topic: 'Fremd' } }),
    [versionsKey(draft)]: JSON.stringify({ versions: [{ id: `${draft}-v1`, number: 1 }], active: `${draft}-v1`, next: 2 }),
    [textsKey(`${draft}-v1`)]: JSON.stringify({ v: 2, cells: ['<strong>Einstieg</strong>', 'x'] }),
    [textsKey(`${other}-v1`)]: JSON.stringify({ v: 2, cells: ['fremd'] })
  })
}

test('leerer Browser ergibt leeren Stand', () => {
  assert.equal(collectPlanning(memoryStorage(), draft), '')
})

test('Stand enthält nur den eigenen Entwurf und übersteht den Weg über JSON', () => {
  const text = collectPlanning(filled(), draft)
  const planning = JSON.parse(text)
  assert.equal(planning.draftId, draft)
  assert.deepEqual(planning.phaseList, [{ heading: 'Einstieg', minutes: 5 }])
  assert.deepEqual(Object.keys(planning.planTexts), [`${draft}-v1`])
  assert.ok(!text.includes('Fremd') && !text.includes('fremd'))
})

test('Reiterwechsel ändert den Stand nicht', () => {
  const storage = filled()
  const before = collectPlanning(storage, draft)
  storage.setItem(versionsKey(draft), JSON.stringify({ versions: [{ id: `${draft}-v1`, number: 1 }], active: 'vorlage', next: 2 }))
  assert.equal(collectPlanning(storage, draft), before)
})

test('Stand wird auf einem leeren Gerät vollständig wiederhergestellt', () => {
  const text = collectPlanning(filled(), draft)
  const fresh = memoryStorage()
  assert.equal(applyPlanning(fresh, draft, text), true)
  assert.equal(collectPlanning(fresh, draft), text)
  assert.equal(JSON.parse(fresh.getItem(versionsKey(draft))).active, `${draft}-v1`)
})

test('Wiederherstellen lässt andere Entwürfe unberührt und entfernt gelöschte Fassungen', () => {
  const storage = filled()
  storage.setItem(textsKey(`${draft}-v2`), '{"v":2,"cells":["alt"]}')
  storage.setItem(versionsKey(draft), JSON.stringify({ versions: [{ id: `${draft}-v1`, number: 1 }, { id: `${draft}-v2`, number: 2 }], active: `${draft}-v2`, next: 3 }))
  const text = collectPlanning(filled(), draft)
  applyPlanning(storage, draft, text)
  assert.equal(storage.getItem(textsKey(`${draft}-v2`)), null)
  assert.equal(JSON.parse(storage.getItem(versionsKey(draft))).active, `${draft}-v1`)
  assert.deepEqual(JSON.parse(storage.getItem(LIST_KEY))[other], [{ heading: 'Fremd', minutes: 9 }])
  assert.equal(JSON.parse(storage.getItem(TEXTS_KEY))[other].topic, 'Fremd')
  assert.equal(storage.getItem(textsKey(`${other}-v1`)), '{"v":2,"cells":["fremd"]}')
})

test('Stand eines anderen Entwurfs (z. B. Kopie) wird nicht angewendet', () => {
  const text = collectPlanning(filled(), draft)
  const storage = memoryStorage()
  assert.equal(applyPlanning(storage, other, text), false)
  assert.equal(storage.data.size, 0)
})

test('fremde Fassungs-IDs im Stand werden ignoriert', () => {
  const planning = JSON.parse(collectPlanning(filled(), draft))
  planning.planTexts[`${other}-v1`] = { v: 2, cells: ['überschrieben'] }
  const storage = filled()
  applyPlanning(storage, draft, JSON.stringify(planning))
  assert.equal(storage.getItem(textsKey(`${other}-v1`)), '{"v":2,"cells":["fremd"]}')
})

test('Startabgleich: übernehmen, wiederherstellen oder nichts tun', () => {
  assert.equal(reconcileAction('', undefined), '')
  assert.equal(reconcileAction('{"a":1}', undefined), 'fold')
  assert.equal(reconcileAction('{"a":1}', '{"a":1}'), '')
  assert.equal(reconcileAction('{"a":2}', '{"a":1}'), 'fold')
  assert.equal(reconcileAction('', '{"a":1}'), 'apply')
  assert.equal(reconcileAction('', ''), '')
})

test('relevante Speicherschlüssel werden erkannt', () => {
  assert.ok(affectsPlanning(LIST_KEY))
  assert.ok(affectsPlanning(TEXTS_KEY))
  assert.ok(affectsPlanning(textsKey('x')))
  assert.ok(affectsPlanning(versionsKey('x')))
  assert.ok(!affectsPlanning('verlaufsplan-spalten-0'))
  assert.ok(!affectsPlanning(null))
})
