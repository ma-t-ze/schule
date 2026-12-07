import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeDrafts, changedDrafts } from './lessonDraftSync.js'

const draft = (id, updatedAt, text = 'Text') => ({ id, title: id, text, updatedAt, isExample: false })
const example = { id: 'example-a', title: 'Beispiel', text: 'x', isExample: true }

test('übernimmt neue Serverentwürfe und lädt lokale hoch', () => {
  const result = mergeDrafts([draft('a', '2026-01-02T00:00:00.000Z'), example], { drafts: [draft('b', '2026-01-03T00:00:00.000Z')], deleted: [] })
  assert.deepEqual(result.drafts.map(item => item.id), ['b', 'a', 'example-a'])
  assert.deepEqual(result.upload.map(item => item.id), ['a'])
})

test('neuerer Stand gewinnt', () => {
  const result = mergeDrafts([draft('a', '2026-01-01T00:00:00.000Z', 'alt')], { drafts: [draft('a', '2026-01-02T00:00:00.000Z', 'neu')], deleted: [] })
  assert.equal(result.drafts[0].text, 'neu')
  assert.ok(result.replaced.has('a'))
  assert.equal(result.upload.length, 0)
  const local = mergeDrafts([draft('a', '2026-01-03T00:00:00.000Z', 'lokal')], { drafts: [draft('a', '2026-01-02T00:00:00.000Z', 'neu')], deleted: [] })
  assert.equal(local.drafts[0].text, 'lokal')
  assert.equal(local.upload.length, 1)
})

test('Löschungen auf dem Server und lokal werden berücksichtigt', () => {
  const server = { drafts: [draft('b', '2026-01-01T00:00:00.000Z')], deleted: [{ id: 'a', deletedAt: '2026-01-05T00:00:00.000Z' }] }
  const result = mergeDrafts([draft('a', '2026-01-01T00:00:00.000Z')], server, { b: '2026-01-02T00:00:00.000Z' })
  assert.deepEqual(result.drafts, [])
  assert.deepEqual(result.deletes, [{ id: 'b', deletedAt: '2026-01-02T00:00:00.000Z' }])
  const kept = mergeDrafts([draft('a', '2026-01-01T00:00:00.000Z')], server, {}, 'a')
  assert.deepEqual(kept.drafts.map(item => item.id).sort(), ['a', 'b'])
})

test('Beispiele werden nie hochgeladen', () => {
  assert.deepEqual(changedDrafts([example, draft('a', '2026-01-01T00:00:00.000Z')], {}).map(item => item.id), ['a'])
  assert.deepEqual(changedDrafts([draft('a', '2026-01-01T00:00:00.000Z')], { a: '2026-01-01T00:00:00.000Z' }), [])
})
