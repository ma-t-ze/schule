import { test } from 'node:test'
import assert from 'node:assert/strict'
import { htmlToRuns, layoutRuns, fitCell, paginate, LINE_HEIGHT, PADDING, MIN_FONT_SIZE, FONT_SIZE } from './verlaufsplanPdfLayout.js'

// 1 mm pro Zeichen, fett 1,5 mm: einfache, nachvollziehbare Messung
const measure = (text, bold) => text.length * (bold ? 1.5 : 1)
const texts = lines => lines.map(parts => parts.map(part => (part.bold ? `*${part.text}*` : part.text)).join(''))

test('htmlToRuns liest Fett, Zeilenumbrüche und maskierte Zeichen', () => {
  assert.deepEqual(htmlToRuns('<strong>Einstieg</strong><br>10:35'), [
    { text: 'Einstieg', bold: true }, { text: '\n', bold: false }, { text: '10:35', bold: false }
  ])
  assert.deepEqual(htmlToRuns('a &lt;b&gt; &amp; c'), [{ text: 'a <b> & c', bold: false }])
  assert.deepEqual(htmlToRuns('<span>x</span>'), [{ text: 'x', bold: false }])
  assert.deepEqual(htmlToRuns(''), [])
  assert.deepEqual(htmlToRuns('<strong>Schüler\u2217innen</strong>'), [{ text: 'Schüler*innen', bold: true }])
})

test('layoutRuns bricht an Wortgrenzen um und behält Fett', () => {
  // Breite 30: „Die SuS “ (8) + „analysieren“ fett (16,5) passt, „Werbung“ (7) nicht mehr
  const lines = layoutRuns(htmlToRuns('Die SuS <strong>analysieren</strong> Werbung genau'), 30, measure)
  assert.deepEqual(texts(lines), ['Die SuS *analysieren*', 'Werbung genau'])
  // x-Position: der fette Teil beginnt nach „Die SuS “
  assert.equal(lines[0][0].x, 0)
  assert.equal(lines[0][1].x, 8)
  assert.equal(lines[0][1].bold, true)
})

test('layoutRuns: Zeilenumbrüche, Leerzeilen und überlange Wörter', () => {
  assert.deepEqual(texts(layoutRuns(htmlToRuns('a<br><br>b'), 10, measure)), ['a', '', 'b'])
  assert.deepEqual(texts(layoutRuns(htmlToRuns('Gestaltungsprinzip'), 6, measure)), ['Gestal', 'tungsp', 'rinzip'])
  // Umbruch nach Bindestrich, Schrägstrich und Halbgeviertstrich
  assert.deepEqual(texts(layoutRuns(htmlToRuns('Ausbilder/-in'), 11, measure)), ['Ausbilder/-', 'in'])
  assert.deepEqual(texts(layoutRuns(htmlToRuns('10:35–11:20'), 7, measure)), ['10:35–', '11:20'])
  assert.deepEqual(texts(layoutRuns(htmlToRuns('a   b'), 10, measure)), ['a   b'])
  assert.deepEqual(texts(layoutRuns([], 10, measure)), [''])
})

test('layoutRuns hält jede Zeile innerhalb der Breite', () => {
  const text = 'Die Lehrkraft zeigt drei Werbevideos, moderiert das anschließende Unterrichtsgespräch und fragt nach den Ursachen.'
  for (const width of [8, 15, 33, 60]) {
    for (const parts of layoutRuns(htmlToRuns(text), width, measure)) {
      const last = parts[parts.length - 1]
      if (last) assert.ok(last.x + measure(last.text, last.bold) <= width + 1e-9, `Breite ${width}`)
    }
  }
})

const table = (rows, headers = ['A', 'B']) => ({ headers, widths: headers.map(() => 50), rows })

test('paginate: Kopf, Zeilen, Abstand zwischen Tabellen, Zeilenhöhe', () => {
  const pages = paginate([table([['x', 'y']]), table([['a', 'b<br>c']])], measure, { usableHeight: 500, width: 100 })
  assert.equal(pages.length, 1)
  const items = pages[0]
  assert.deepEqual(items.map(item => item.kind), ['header', 'row', 'header', 'row'])
  assert.equal(items[3].height, 2 * LINE_HEIGHT + 2 * PADDING)
  assert.ok(items[2].y > items[1].y + items[1].height) // Abstand zwischen den Tabellen
  assert.deepEqual(items[0].widths, [50, 50])
})

test('paginate: Zeilen werden nicht geteilt, Kopf wird auf neuer Seite wiederholt', () => {
  const rowHeight = LINE_HEIGHT + 2 * PADDING
  const rows = Array.from({ length: 10 }, (_, index) => [`Zeile ${index}`, 'x'])
  const pages = paginate([table(rows)], measure, { usableHeight: rowHeight * 4.5, width: 100 })
  assert.ok(pages.length > 1)
  for (const items of pages) {
    assert.equal(items[0].kind, 'header')
    for (const item of items) assert.ok(item.y + item.height <= rowHeight * 4.5 + 1e-9)
  }
  assert.equal(pages.flat().filter(item => item.kind === 'row').length, 10)
})

test('paginate: Tabellenkopf steht nie allein am Seitenende', () => {
  const rowHeight = LINE_HEIGHT + 2 * PADDING
  const pages = paginate([table([['a', 'b'], ['c', 'd']]), table([['e', 'f']])], measure, { usableHeight: rowHeight * 3.5, width: 100 })
  for (const items of pages) assert.notEqual(items[items.length - 1].kind, 'header')
})

test('paginate: Spaltenbreiten werden auf die Seitenbreite skaliert', () => {
  const [[header]] = paginate([{ headers: ['A', 'B', 'C'], widths: [12.5, 25, 12.5], rows: [] }], measure, { usableHeight: 100, width: 200 })
  assert.deepEqual(header.widths, [50, 100, 50])
})

test('fitCell verkleinert nur, wenn ein einzelnes Wort nicht passt', () => {
  assert.equal(fitCell(htmlToRuns('Die SuS hören zu'), 10, measure).size, FONT_SIZE)
  const date = fitCell(htmlToRuns('17.11.2026'), 9, measure)
  assert.ok(date.size < FONT_SIZE && date.size >= MIN_FONT_SIZE)
  assert.deepEqual(texts(date.lines), ['17.11.2026'])
  // Lange Wörter werden zuerst getrennt; nur wenn selbst das nicht passt, wird verkleinert (nie unter die Mindestgröße)
  assert.equal(fitCell(htmlToRuns('Donaudampfschifffahrt'), 5, measure).size, FONT_SIZE)
  assert.equal(fitCell(htmlToRuns('Donaudampfschifffahrt'), 3, measure).size, MIN_FONT_SIZE)
})

test('paginate fasst Zellen mit Spaltenspanne zusammen (Thema der Stunde)', () => {
  const table = { headers: ['A', 'B', 'C'], widths: [20, 30, 50], rows: [['a', 'b', 'c'], ['Thema', 'Text']], spans: [[1, 1, 1], [1, 2]] }
  const [page] = paginate([table], measure, { width: 100 })
  const topicRow = page.filter(item => item.kind === 'row')[1]
  assert.deepEqual(topicRow.widths, [20, 80])
  assert.equal(topicRow.cells.length, 2)
})

test('überlange Wörter werden getrennt statt verkleinert (Erkenntnissicherung)', () => {
  const cell = fitCell([{ text: 'Erkenntnissicherung', bold: true }], 20, measure)
  assert.equal(cell.size, FONT_SIZE)
  assert.deepEqual(texts(cell.lines), ['*Erkenntnis-*', '*sicherung*'])
})
