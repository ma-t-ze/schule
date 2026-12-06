import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseBold, boldToHtml, plainLength, runsToBold, domToRuns, normalizeDomChars } from './richText.js'
import { storyInline } from './storyMapping.js'

// Minimaler DOM-Nachbau für domToRuns
function el(tagName, children = [], style = {}) {
  const node = { nodeType: 1, tagName, style, childNodes: children }
  children.forEach((child, index) => { child.parentNode = node; child.nextSibling = children[index + 1] || null })
  node.lastChild = children[children.length - 1] || null
  return node
}
const txt = nodeValue => ({ nodeType: 3, nodeValue })
const br = () => el('BR')
const serialize = root => runsToBold(domToRuns(root))

test('parseBold zerlegt Text in fette und normale Abschnitte', () => {
  assert.deepEqual(parseBold('Lest **genau** und markiert'), [
    { text: 'Lest ', bold: false }, { text: 'genau', bold: true }, { text: ' und markiert', bold: false }
  ])
  assert.deepEqual(parseBold(''), [])
  assert.deepEqual(parseBold(null), [])
})

test('boldToHtml maskiert HTML und setzt Zeilenumbrüche', () => {
  assert.equal(boldToHtml('a < b & **c**\nd'), 'a &lt; b &amp; <strong>c</strong><br>d')
  assert.equal(boldToHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;')
  assert.equal(boldToHtml('Zeile\n'), 'Zeile<br><br>')
})

test('plainLength zählt Markierungen nicht mit', () => {
  assert.equal(plainLength('**abc** de'), 6)
  assert.equal(plainLength(''), 0)
})

test('runsToBold verschmilzt Abschnitte und schiebt Leerzeichen nach außen', () => {
  assert.equal(runsToBold([{ text: 'a', bold: true }, { text: 'b', bold: true }, { text: ' c', bold: false }]), '**ab** c')
  assert.equal(runsToBold([{ text: 'Lest ', bold: false }, { text: ' genau ', bold: true }, { text: 'nach', bold: false }]), 'Lest  **genau** nach')
  assert.equal(runsToBold([{ text: '   ', bold: true }]), '   ')
  assert.equal(runsToBold([{ text: 'Schüler*innen', bold: true }]), '**Schüler\u2217innen**')
  assert.equal(runsToBold([{ text: '**Achtung**', bold: false }]), '*Achtung*')
  assert.equal(runsToBold([{ text: 'a**b ', bold: false }, { text: 'c', bold: true }]), 'a*b **c**')
  assert.equal(runsToBold([{ text: 'a', bold: true }, { text: ' ', bold: true }, { text: 'b', bold: false }]), '**a** b')
  assert.equal(runsToBold([{ text: '', bold: true }, { text: 'x', bold: false }]), 'x')
})

test('Hin- und Rückweg bleiben stabil', () => {
  for (const source of ['Lest **genau** und markiert', '**Alles fett**', 'ohne', 'a\n**b**\nc', '']) {
    assert.equal(runsToBold(parseBold(source)), source)
  }
})

test('Gespeicherter Text wird von storyInline ebenfalls als fett erkannt', () => {
  const tokens = storyInline(runsToBold([{ text: 'Lest ', bold: false }, { text: 'genau', bold: true }]))
  assert.equal(tokens[1].type, 'strong')
})

test('domToRuns liest b, strong und font-weight', () => {
  const root = el('DIV', [txt('Lest '), el('B', [txt('genau')]), txt(' und '), el('SPAN', [txt('markiert')], { fontWeight: '700' })])
  assert.equal(serialize(root), 'Lest **genau** und **markiert**')
  const nested = el('DIV', [el('STRONG', [txt('a'), el('SPAN', [txt('b')], { fontWeight: 'normal' }), txt('c')])])
  assert.equal(serialize(nested), '**a**b**c**')
})

test('domToRuns behandelt Zeilenumbrüche und Platzhalter-<br>', () => {
  assert.equal(serialize(el('DIV', [txt('a'), br(), txt('b')])), 'a\nb')
  assert.equal(serialize(el('DIV', [txt('a'), br(), br()])), 'a\n')
  assert.equal(serialize(el('DIV', [txt('a'), br()])), 'a')
  assert.equal(serialize(el('DIV', [br()])), '')
  assert.equal(serialize(el('DIV', [txt('a'), el('DIV', [txt('b')]), el('DIV', [txt('c')])])), 'a\nb\nc')
  assert.equal(serialize(el('DIV', [txt('a\u00a0b')])), 'a b')
  // Text nach einem Block (Chrome teilt beim Einfügen mit Umbruch in <div>) bleibt in eigener Zeile
  assert.equal(serialize(el('DIV', [txt('ab1'), el('DIV', [txt('2')]), txt('cd')])), 'ab1\n2\ncd')
})

test('boldToHtml und domToRuns passen zueinander (abschließender Umbruch)', () => {
  // boldToHtml('a\n') erzeugt 'a<br><br>' – genau diese Struktur liest domToRuns als 'a\n'
  assert.equal(boldToHtml('a\n'), 'a<br><br>')
  assert.equal(serialize(el('DIV', [txt('a'), br(), br()])), 'a\n')
})

test('Gespeicherter Text liest sich nach Normalisierung stabil zurück', () => {
  const cases = [
    [{ text: 'Schüler*innen ', bold: false }, { text: 'Lehrer*innen', bold: true }],
    [{ text: 'x*', bold: false }, { text: 'y', bold: true }, { text: '*z', bold: false }],
    [{ text: '***', bold: false }, { text: 'fett', bold: true }]
  ]
  for (const runs of cases) {
    const stored = runsToBold(runs)
    assert.equal(runsToBold(parseBold(stored)), stored)
    assert.equal(parseBold(stored).filter(run => run.bold).length, runs.filter(run => run.bold).length)
  }
})

test('Backticks werden zu Apostrophen, damit die Storymapping-Tabelle intakt bleibt', () => {
  assert.equal(runsToBold([{ text: 'Lies `das`', bold: false }, { text: ' `x`', bold: true }]), "Lies 'das' **'x'**")
})

test('normalizeDomChars ersetzt in Textknoten ohne Längenänderung', () => {
  const plainNode = txt('a`b*c')
  const boldNode = txt('Schüler*innen')
  const root = el('DIV', [plainNode, el('STRONG', [boldNode])])
  assert.equal(normalizeDomChars(root), true)
  assert.equal(plainNode.nodeValue, "a'b*c")
  assert.equal(boldNode.nodeValue, 'Schüler\u2217innen')
  assert.equal(normalizeDomChars(root), false)
})
