import { test } from 'node:test'
import assert from 'node:assert/strict'
import { boardEntryPayload, validEntry, boardPages } from './letterBoard.js'
import { normalizePath, prepareMorph } from './svgMorph.js'
import { applyBoardAction } from '../../../../dev/localLetterBoardPlugin.js'

const shape = d => ({ viewBox: [0, 0, 100, 100], paths: [{ segments: normalizePath(d), fill: '#F04E23', fillRule: 'evenodd' }] })
const entry = boardEntryPayload('  Mia  ', prepareMorph(shape('M10 10 L30 10 L30 30 Z'), shape('M10 10 L60 10 L30 30 Z')))

test('a tested animation becomes a valid board entry', () => {
  assert.equal(entry.name, 'Mia')
  assert.equal(validEntry(entry), true)
  assert.equal(validEntry(JSON.parse(JSON.stringify(entry))), true)
})

test('manipulated entries are rejected', () => {
  assert.equal(validEntry({ ...entry, script: 'x' }), false)
  assert.equal(validEntry({ ...entry, name: 'x'.repeat(41) }), false)
  assert.equal(validEntry({ ...entry, paths: [{ ...entry.paths[0], fill: 'url(javascript:alert(1))' }] }), false)
  assert.equal(validEntry({ ...entry, paths: [{ ...entry.paths[0], to: entry.paths[0].to.slice(1) }] }), false)
  assert.equal(validEntry({ ...entry, paths: [{ ...entry.paths[0], from: [{ type: 'A', values: [1, 2] }] }] }), false)
})

test('the board shows at most 8 letters per page', () => {
  assert.equal(boardPages([]), 1)
  assert.equal(boardPages(Array(8).fill(entry)), 1)
  assert.equal(boardPages(Array(9).fill(entry)), 2)
  assert.equal(boardPages(Array(17).fill(entry)), 3)
})

test('the local board stores, deletes and clears entries', () => {
  const added = applyBoardAction([], { action: 'add', entry }, '2026-12-10T10:00:00.000Z', 'a')
  assert.equal(added.entries[0].id, 'a')
  assert.equal(applyBoardAction(added.entries, { action: 'add', entry: { ...entry, extra: 1 } }).status, 422)
  assert.deepEqual(applyBoardAction(added.entries, { action: 'delete', id: 'a' }).entries, [])
  assert.deepEqual(applyBoardAction(added.entries, { action: 'clear' }).entries, [])
})
