import { test } from 'node:test'
import assert from 'node:assert/strict'
import { embedPresentationUrl, isFigmaEmbed, loadPresentationLink, savePresentationLink, workspaceUrl, WORKSPACE_KEY } from './presentationLink.js'

test('a Figma prototype link becomes an embed link with the usual presentation settings', () => {
  const url = embedPresentationUrl('https://www.figma.com/proto/ABC123/Text-und-Kontur?node-id=1-2&t=xyz-1&scaling=min-zoom')
  assert.equal(url, 'https://embed.figma.com/proto/ABC123/Text-und-Kontur?node-id=1-2&scaling=contain&footer=false&hotspot-hints=false&device-frame=false&viewport-controls=false&embed-host=share')
  assert.equal(isFigmaEmbed(url), true)
  assert.equal(embedPresentationUrl(url), url)
})

test('Figma design links, Google slides and other https pages', () => {
  assert.equal(embedPresentationUrl('https://www.figma.com/design/ABC/Name?node-id=0-1'), 'https://embed.figma.com/design/ABC/Name?node-id=0-1&footer=false&embed-host=share')
  assert.equal(embedPresentationUrl('https://docs.google.com/presentation/d/XYZ/edit'), 'https://docs.google.com/presentation/d/XYZ/embed')
  assert.equal(embedPresentationUrl('https://example.org/folien'), 'https://example.org/folien')
  assert.equal(isFigmaEmbed('https://example.org/folien'), false)
})

test('invalid links are rejected', () => {
  assert.equal(embedPresentationUrl(''), null)
  assert.equal(embedPresentationUrl('keine Adresse'), null)
  assert.equal(embedPresentationUrl('http://example.org'), null)
  assert.equal(embedPresentationUrl('javascript:alert(1)'), null)
})

test('the link is stored per draft', () => {
  const data = {}
  const storage = { getItem: key => data[key] ?? null, setItem: (key, value) => { data[key] = value } }
  savePresentationLink(storage, 'a', 'https://example.org')
  assert.equal(loadPresentationLink(storage, 'a'), 'https://example.org')
  assert.equal(loadPresentationLink(storage, 'b'), '')
  savePresentationLink(storage, 'a', '')
  assert.equal(loadPresentationLink(storage, 'a'), '')
  savePresentationLink(storage, 'a', 'https://www.figma.com/design/X/Y', WORKSPACE_KEY)
  assert.equal(loadPresentationLink(storage, 'a', WORKSPACE_KEY), 'https://www.figma.com/design/X/Y')
  assert.equal(loadPresentationLink(storage, 'a'), '')
})

test('the workspace link stays unchanged and must use https', () => {
  assert.equal(workspaceUrl(' https://www.figma.com/design/X/Y?node-id=0-1 '), 'https://www.figma.com/design/X/Y?node-id=0-1')
  assert.equal(workspaceUrl('http://www.figma.com/design/X'), null)
  assert.equal(workspaceUrl('figma'), null)
})
