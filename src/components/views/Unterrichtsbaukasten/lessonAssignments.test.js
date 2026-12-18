import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyFixedAssignments, legacyTitleMatch, boundToDraft } from './lessonAssignments.js'

const id = 'a1b2c3d4-0000-4000-8000-000000000001'
const documents = [
  { title: 'Fest per ID', url: '/fest', lessonIds: [id] },
  { title: 'Alt per Titel', url: '/alt', lesson: 'ein neues Werkzeug' },
  { title: 'Andere Stunde', url: '/andere', lessonIds: ['andere-id'] },
  { title: 'Frei', url: '/frei' }
]

test('Erster Durchlauf übernimmt ID- und alte Titel-Zuordnungen', () => {
  const result = applyFixedAssignments({ documents, draftId: id, title: 'Vektorgrafik – Ein neues Werkzeug', assigned: ['/frei'], autoAssigned: null })
  assert.deepEqual(result, { assigned: ['/frei', '/fest', '/alt'], autoAssigned: ['/fest', '/alt'] })
})

test('Danach spielt der Titel keine Rolle mehr', () => {
  const result = applyFixedAssignments({ documents, draftId: id, title: 'Ganz anderer Titel mit ein neues Werkzeug', assigned: [], autoAssigned: ['/fest'] })
  assert.equal(result, null)
})

test('Mit × entfernte Arbeitsblätter kommen nicht wieder', () => {
  const result = applyFixedAssignments({ documents, draftId: id, title: '', assigned: [], autoAssigned: ['/fest', '/alt'] })
  assert.equal(result, null)
})

test('Neue feste Zuordnung per ID wird später noch übernommen', () => {
  const more = [...documents, { title: 'Neu', url: '/neu', lessonIds: [id] }]
  const result = applyFixedAssignments({ documents: more, draftId: id, title: '', assigned: ['/frei'], autoAssigned: ['/fest', '/alt'] })
  assert.deepEqual(result, { assigned: ['/frei', '/neu'], autoAssigned: ['/fest', '/alt', '/neu'] })
})

test('Entwurf ohne passende Zuordnungen wird nur als übernommen markiert', () => {
  const result = applyFixedAssignments({ documents, draftId: 'leer', title: 'Nichts passt', assigned: [], autoAssigned: null })
  assert.deepEqual(result, { assigned: [], autoAssigned: [] })
})

test('Hilfsfunktionen', () => {
  assert.ok(boundToDraft(documents[0], id))
  assert.ok(!boundToDraft(documents[2], id))
  assert.ok(!boundToDraft(documents[0], ''))
  assert.ok(legacyTitleMatch({ lesson: ['x', 'Boolesche Operationen in Figma'] }, 'Story Mapping — Boolesche Operationen in Figma'))
  assert.ok(!legacyTitleMatch({}, 'egal'))
})
