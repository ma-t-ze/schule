import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { validStyleKit } from './localStyleKitPlugin.js'
const config = JSON.parse(await readFile(new URL('../src/styles/styleKitConfig.json', import.meta.url), 'utf8'))
test('project design validates required colors and rejects invalid settings', () => {
  assert.equal(validStyleKit(config), true)
  assert.equal(validStyleKit({ ...config, colors: config.colors.slice(1) }), false)
  assert.equal(validStyleKit({ ...config, colors: [...config.colors, config.colors[0]] }), false)
  assert.equal(validStyleKit({ ...config, colors: config.colors.map((c, i) => i ? c : { ...c, value: 'red' }) }), false)
  assert.equal(validStyleKit({ ...config, radius: '9999' }), false)
})
