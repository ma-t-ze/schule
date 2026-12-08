// Layout des Verlaufsplan-PDFs ohne jsPDF: Zell-HTML lesen, Zeilen umbrechen, Seiten aufteilen. Testbar mit Node.

export const PAGE = { width: 297, height: 210, margin: 15 }
export const FONT_SIZE = 9 // pt, wie die Vorlage
export const LINE_HEIGHT = FONT_SIZE * 0.3528 * 1.4 // mm
export const PADDING = 2 // mm
export const BORDER = 0.35 // mm (1 pt)
export const MIN_FONT_SIZE = 7 // pt; nur für Zellen, in denen ein einzelnes Wort sonst nicht passt
export const lineHeightFor = size => size * 0.3528 * 1.4 // mm
// Umbruchstellen: nach Leerraum sowie nach „-“, „/“ und „–“ (z. B. „Ausbilder/-in“, „10:35–11:20“)
const TOKENS = /[^\s\-/–]+[-/–]*\s*|[-/–]+\s*|\s+/g
const TABLE_GAP = 3 // mm

/** Bereinigtes Zell-HTML (nur <strong>, <br>, maskierter Text) in Abschnitte [{ text, bold }] mit „\n“ für Zeilenumbrüche. */
export function htmlToRuns(html) {
  const runs = []
  let bold = false
  for (const [token] of String(html || '').matchAll(/<br\s*\/?>|<\/?strong>|<[^>]*>|[^<]+/gi)) {
    const tag = token.toLowerCase()
    if (tag === '<strong>') bold = true
    else if (tag === '</strong>') bold = false
    else if (/^<br/.test(tag)) runs.push({ text: '\n', bold })
    else if (token.startsWith('<')) continue
    // Ähnliche Zeichen ohne Glyphe in den PDF-Schriften ersetzen: „∗“ (Genderstern in Fett) → „*“, geschützter Bindestrich → „-“
    else runs.push({ text: token.replace(/\u2217/g, '*').replace(/\u2011/g, '-').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'), bold })
  }
  return runs
}

/**
 * Bricht Abschnitte in Zeilen um. measure(text, bold) liefert die Breite in mm.
 * Ergebnis: [[{ text, bold, x }]]; Wörter, die breiter als die Zelle sind, werden zeichenweise getrennt.
 */
export function layoutRuns(runs, width, measure) {
  const lines = [[]]
  let x = 0
  const line = () => lines[lines.length - 1]
  const newLine = () => { lines.push([]); x = 0 }
  const place = (text, bold) => {
    const last = line()[line().length - 1]
    if (last && last.bold === bold) last.text += text
    else line().push({ text, bold, x })
    x += measure(text, bold)
  }
  for (const run of runs) {
    if (run.text === '\n') { newLine(); continue }
    // Wörter samt folgendem Leerraum, damit Leerzeichen am Zeilenende nicht in die nächste Zeile rutschen
    for (const [word] of run.text.matchAll(TOKENS)) {
      const trimmed = word.trimEnd()
      const wordWidth = measure(trimmed, run.bold)
      if (!trimmed) { if (x > 0) place(word, run.bold); continue }
      if (x > 0 && x + wordWidth > width) newLine()
      if (wordWidth <= width) { place(x === 0 ? word.trimStart() : word, run.bold); continue }
      // Überlanges Wort zeichenweise trennen
      for (const char of word) {
        const charWidth = measure(char, run.bold)
        if (x > 0 && x + charWidth > width) newLine()
        place(char, run.bold)
      }
    }
  }
  // Leerzeichen am Zeilenende entfernen
  for (const parts of lines) {
    const last = parts[parts.length - 1]
    if (last) last.text = last.text.replace(/\s+$/, '')
  }
  return lines
}

function columnWidths(table, totalWidth) {
  const raw = table.widths?.length === table.headers.length ? table.widths : table.headers.map(() => 1)
  const sum = raw.reduce((a, b) => a + (b > 0 ? b : 0), 0) || 1
  return raw.map(value => (value > 0 ? value : 0) / sum * totalWidth)
}

/**
 * Setzt eine Zelle: Passt das längste nicht trennbare Wort nicht in die Spalte, wird nur diese Zelle
 * verkleinert (bis MIN_FONT_SIZE), statt das Wort zu zerteilen. Ergebnis: { lines, size }.
 */
// Silbentrennung für Wörter, die breiter als die Spalte sind (wie „hyphens: auto“ in der Vorlage).
// Bevorzugt Wortfugen nach typischen Endungen (z. B. „Erkenntnis-sicherung“), sonst Silbenanfänge (Konsonant vor Vokal).
const SUFFIXES = ['nis', 'ung', 'heit', 'keit', 'schaft', 'tion', 'sion', 'ling', 'tum', 'ment', 'ität']
const VOWEL = /[aeiouäöüy]/i
export function hyphenateWord(word, width, measure, bold) {
  if (measure(word, bold) <= width || word.length < 6) return [word]
  const fits = index => measure(`${word.slice(0, index)}-`, bold) <= width
  const candidates = []
  for (let index = 3; index <= word.length - 3; index++) if (fits(index)) candidates.push(index)
  if (!candidates.length) return [word]
  const head = index => word.slice(0, index).toLowerCase()
  const atJoint = index => !VOWEL.test(word[index]) && SUFFIXES.some(suffix => head(index).endsWith(suffix) || head(index).endsWith(`${suffix}s`))
  const atSyllable = index => !VOWEL.test(word[index]) && VOWEL.test(word[index + 1] || '') && /[a-zäöüß]/i.test(word[index - 1])
  const pick = candidates.filter(atJoint).pop() ?? candidates.filter(atSyllable).pop() ?? candidates.pop()
  return [`${word.slice(0, pick)}-`, ...hyphenateWord(word.slice(pick), width, measure, bold)]
}
function hyphenateRuns(runs, width, measure) {
  return runs.map(run => run.text === '\n' ? run : {
    ...run,
    // Nur reine Buchstabenwörter trennen; Zahlen wie Datum oder Uhrzeit bleiben ganz (notfalls kleiner)
    text: run.text.replace(/[A-Za-zÄÖÜäöüß]+/g, word => hyphenateWord(word, width, measure, run.bold).join(''))
  })
}

export function fitCell(rawRuns, width, measure) {
  const runs = hyphenateRuns(rawRuns, width, measure)
  let longest = 0
  for (const run of runs) {
    if (run.text === '\n') continue
    for (const [word] of run.text.matchAll(TOKENS)) longest = Math.max(longest, measure(word.trim(), run.bold))
  }
  const size = longest > width ? Math.max(MIN_FONT_SIZE, Math.floor(FONT_SIZE * width / longest * 10) / 10) : FONT_SIZE
  const scaled = (text, bold) => measure(text, bold) * size / FONT_SIZE
  return { lines: layoutRuns(runs, width, scaled), size }
}

// spans: Spaltenspanne je Zelle (colspan); zusammengefasste Zellen erhalten die Summe der Spaltenbreiten
function layoutRow(cells, widths, measure, { bold = false, spans = null } = {}) {
  let column = 0
  const cellWidths = cells.map((_, index) => {
    const span = Math.max(1, spans?.[index] || 1)
    const width = widths.slice(column, column + span).reduce((sum, value) => sum + value, 0)
    column += span
    return width
  })
  const laidOut = cells.map((html, index) => {
    const runs = bold ? htmlToRuns(html).map(run => ({ ...run, bold: true })) : htmlToRuns(html)
    return fitCell(runs, Math.max(1, cellWidths[index] - 2 * PADDING), measure)
  })
  const height = Math.max(LINE_HEIGHT, ...laidOut.map(cell => cell.lines.length * lineHeightFor(cell.size)))
  return { cells: laidOut, widths: cellWidths, height: height + 2 * PADDING }
}

/** Berechnet die Seitenaufteilung beider Tabellen; reine Funktion für Tests. */
export function paginate(tables, measure, { usableHeight = PAGE.height - 2 * PAGE.margin, width = PAGE.width - 2 * PAGE.margin } = {}) {
  const pages = [[]]
  let y = 0
  tables.forEach((table, tableIndex) => {
    const widths = columnWidths(table, width)
    const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const header = layoutRow(table.headers.map(escape), widths, measure, { bold: true })
    if (tableIndex > 0) y += TABLE_GAP
    const place = (row, kind) => {
      pages[pages.length - 1].push({ kind, table: tableIndex, widths, y, ...row })
      y += row.height
    }
    // Kopf nicht allein am Seitenende
    const firstRow = table.rows[0] ? layoutRow(table.rows[0], widths, measure, { spans: table.spans?.[0] }) : null
    if (y > 0 && y + header.height + (firstRow?.height || 0) > usableHeight) { pages.push([]); y = 0 }
    place(header, 'header')
    table.rows.forEach((cells, rowIndex) => {
      const row = rowIndex === 0 && firstRow ? firstRow : layoutRow(cells, widths, measure, { spans: table.spans?.[rowIndex] })
      // Zeilen nicht über Seiten teilen; auf neuer Seite den Tabellenkopf wiederholen
      if (y + row.height > usableHeight && y > header.height) { pages.push([]); y = 0; place(header, 'header') }
      place(row, 'row')
    })
  })
  return pages
}
