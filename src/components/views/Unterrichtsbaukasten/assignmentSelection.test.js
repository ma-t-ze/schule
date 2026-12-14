import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadAssignmentSelection, saveAssignmentSelection, removeAssignmentSelection } from './assignmentSelection.js'

const memory = () => { const data = new Map(); return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key) } }

test('Auswahl wird pro Entwurf gespeichert und wieder geladen', () => {
  const storage = memory()
  saveAssignmentSelection(storage, 'a', { className: '3BKGD1/1 MET', documentUrl: '/3bkgd1-1-met/boolesche-operationen' })
  saveAssignmentSelection(storage, 'b', { className: '3TGG1/2', documentUrl: '' })
  assert.deepEqual(loadAssignmentSelection(storage, 'a'), { className: '3BKGD1/1 MET', documentUrl: '/3bkgd1-1-met/boolesche-operationen' })
  assert.equal(loadAssignmentSelection(storage, 'b').className, '3TGG1/2')
  assert.equal(loadAssignmentSelection(storage, 'c'), null)
})

test('Ungültige oder gelöschte Einträge ergeben keine Auswahl', () => {
  const storage = memory()
  storage.setItem('arbeitsauftrag-auswahl-x', '{kaputt')
  assert.equal(loadAssignmentSelection(storage, 'x'), null)
  saveAssignmentSelection(storage, 'y', { className: '1BFD1 BPK' })
  removeAssignmentSelection(storage, 'y')
  assert.equal(loadAssignmentSelection(storage, 'y'), null)
  assert.equal(loadAssignmentSelection(storage, ''), null)
})
