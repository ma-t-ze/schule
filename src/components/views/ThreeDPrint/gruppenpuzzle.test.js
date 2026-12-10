import test from 'node:test'
import assert from 'node:assert/strict'
import { createStammGroups, createExpertGroups } from './gruppenpuzzle.js'

test('Stammgruppen verteilen alle Personen und vergeben Rollen mit A/B bei Doppelbesetzung', () => {
  const groups = createStammGroups(10)
  assert.equal(groups.length, 3)
  assert.deepEqual(groups.map(g => g.size), [4, 3, 3])
  assert.deepEqual(groups[0].members.map(m => m.label), ['1-FDM-A', '1-SLA', '1-SLS', '1-FDM-B'])
  assert.deepEqual(groups[1].members.map(m => m.label), ['2-FDM', '2-SLA', '2-SLS'])
})

test('Expertengruppen enthalten jede Person genau einmal, höchstens vier pro Gruppe', () => {
  const groups = createStammGroups(25)
  const experts = createExpertGroups(groups)
  const all = experts.flatMap(g => g.members).sort()
  const expected = groups.flatMap(g => g.members.map(m => m.label)).sort()
  assert.deepEqual(all, expected)
  assert.ok(experts.every(g => g.members.length <= 4))
  assert.ok(experts.every(g => g.members.every(label => label.includes(`-${g.topic}`))))
})

test('Expertengruppen mischen Stammgruppen', () => {
  const experts = createExpertGroups(createStammGroups(12))
  const fdm = experts.find(g => g.id === 'FDM-1')
  assert.deepEqual(fdm.members, ['1-FDM', '2-FDM', '3-FDM', '4-FDM'])
})
