import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bestGrid } from './boardLayout.js'

test('23 letters always fit on one page', () => {
  for (const [width, height] of [[1920, 1080], [1280, 800], [390, 844], [800, 800]]) {
    const { columns, rows } = bestGrid(23, width, height, 0.86, 10)
    assert(columns * rows >= 23)
    assert(columns * rows - 23 < columns, `${width}x${height}: keine leere Reihe`)
  }
  assert.deepEqual(bestGrid(23, 1920, 1080, 0.86), { columns: 8, rows: 3 })
  assert.equal(bestGrid(23, 390, 844, 0.86).columns < bestGrid(23, 1920, 1080, 0.86).columns, true)
})
