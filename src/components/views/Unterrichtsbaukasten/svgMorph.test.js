import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizePath, prepareMorph, morphPath, segmentsToPath } from './svgMorph.js'

const shape = d => ({ viewBox: [0, 0, 100, 100], paths: [{ segments: normalizePath(d), fill: '#000', fillRule: 'nonzero' }] })

test('relative and shorthand commands become absolute cubic curves', () => {
  const segments = normalizePath('m10 10 h20 v20 l-20 0 z')
  assert.deepEqual(segments.map(segment => segment.type), ['M', 'C', 'C', 'C', 'Z'])
  assert.deepEqual(segments[2].values.slice(4), [30, 30])
  assert.deepEqual(segments[3].values.slice(4), [10, 30])
  assert.equal(normalizePath('M0 0 Q10 10 20 0 T40 0').length, 3)
  assert.throws(() => normalizePath('M0 0 A5 5 0 0 1 10 10'), /Kreisbögen/)
})

test('moving one anchor animates only that point', () => {
  const morph = prepareMorph(shape('M10 10 L30 10 L30 30 Z'), shape('M10 10 L60 10 L30 30 Z'))
  assert.equal(morph.changed, true)
  assert.equal(morphPath(morph.paths[0], 0), segmentsToPath(normalizePath('M10 10 L30 10 L30 30 Z')))
  assert.match(morphPath(morph.paths[0], 0.5), /C\S* \S* \S* \S* 45 10/)
})

test('a shifted export frame is aligned before animating', () => {
  // Gleicher Buchstabe, ein Punkt nach links gezogen; Figma verschiebt dadurch alle Koordinaten um 20.
  const before = shape('M10 10 L30 10 L30 30 L10 30 Z')
  const after = { viewBox: [0, 0, 120, 100], paths: [{ segments: normalizePath('M30 10 L50 10 L50 30 L0 30 Z'), fill: '#000', fillRule: 'nonzero' }] }
  const morph = prepareMorph(before, after)
  assert.deepEqual(morph.paths[0].to[0].values, [10, 10])
  assert.deepEqual(morph.paths[0].to[3].values.slice(4), [-20, 30])
  assert.deepEqual(morph.viewBox, [-20, 0, 120, 100])
})

test('different anchor counts are rejected with a clear message', () => {
  assert.throws(() => prepareMorph(shape('M0 0 L10 0 Z'), shape('M0 0 L10 0 L10 10 Z')), /unterschiedlich viele Ankerpunkte/)
})

test('the view box fits both shapes including the pulled anchor', async () => {
  const { fitViewBox } = await import('./svgMorph.js')
  const morph = prepareMorph(shape('M10 10 L30 10 L30 30 Z'), shape('M10 10 L60 10 L30 30 Z'))
  const [x, y, width, height] = fitViewBox(morph.paths, 0)
  assert.deepEqual([x, y, width, height], [10, 10, 50, 20])
})

test('only artboards of exactly 300 × 300 are accepted', async () => {
  const { svgArtboardSize, checkArtboard } = await import('./svgMorph.js')
  const root = attributes => ({ getAttribute: name => attributes[name] ?? null })
  assert.deepEqual(svgArtboardSize(root({ width: '300', height: '300', viewBox: '0 0 300 300' })), { width: 300, height: 300 })
  assert.deepEqual(svgArtboardSize(root({ viewBox: '0 0 300 300' })), { width: 300, height: 300 })
  assert.deepEqual(svgArtboardSize(root({ width: '300px', height: '300px' })), { width: 300, height: 300 })
  assert.equal(svgArtboardSize(root({ width: '10cm', height: '10cm' })), null)
  assert.doesNotThrow(() => checkArtboard({ size: { width: 300, height: 300 } }))
  assert.throws(() => checkArtboard({ size: { width: 180, height: 220 } }), /genau 300 × 300.*180 × 220/)
  assert.throws(() => checkArtboard({ size: null }), /genau 300 × 300/)
})
