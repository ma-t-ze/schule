// Umwandlung zwischen gespeichertem Text mit **Fett**-Markierungen (wie in storyInline)
// und dem HTML eines contenteditable-Editors. Unterstützt bewusst nur Fettschrift;
// alle anderen Zeichen bleiben wörtlich erhalten.

const BOLD = /\*\*([^*]+)\*\*/g

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Zerlegt gespeicherten Text in Abschnitte [{ text, bold }]. */
export function parseBold(source) {
  const text = String(source || '')
  const runs = []
  let cursor = 0
  for (const match of text.matchAll(BOLD)) {
    if (match.index > cursor) runs.push({ text: text.slice(cursor, match.index), bold: false })
    runs.push({ text: match[1], bold: true })
    cursor = match.index + match[0].length
  }
  if (cursor < text.length) runs.push({ text: text.slice(cursor), bold: false })
  return runs
}

/** HTML für den Editor. Zeilenumbrüche werden zu <br>, ein abschließender Umbruch braucht ein zusätzliches <br>, damit die leere Zeile sichtbar ist. */
export function boldToHtml(source) {
  const runs = parseBold(source)
  const html = runs.map(run => {
    const inner = escapeHtml(run.text).replace(/\n/g, '<br>')
    return run.bold ? `<strong>${inner}</strong>` : inner
  }).join('')
  return /\n$/.test(String(source || '')) ? `${html}<br>` : html
}

/** Länge des sichtbaren Textes ohne Markierungen. */
export function plainLength(source) {
  return parseBold(source).reduce((sum, run) => sum + run.text.length, 0)
}

/** Zeichen, die das Speicherformat stören würden. In fettem Text wird „*“ (z. B. Genderstern) durch das gleich aussehende „∗“ ersetzt,
 * „`“ wird überall zu „'“ (ein Backtick zerstört sonst die Tabellenzeile des Storymappings). Beides ändert die Länge nicht. */
export const BOLD_STAR = '\u2217'
export function normalizeChars(text, bold) {
  const clean = text.replace(/`/g, "'")
  return bold ? clean.replace(/\*/g, BOLD_STAR) : clean
}
/** Zusätzlich wird in normalem Text „**“ zu „*“, damit keine Fettmarkierung entsteht. */
export function normalizeText(text, bold) {
  const clean = normalizeChars(text, bold)
  return bold ? clean : clean.replace(/\*{2,}/g, '*')
}

/** Setzt Abschnitte wieder zu gespeichertem Text zusammen. Benachbarte gleiche Abschnitte werden verschmolzen, Leerzeichen an den Rändern fetter Abschnitte nach außen verschoben, Sterne so normalisiert, dass der Text eindeutig zurückgelesen werden kann. Fette Abschnitte aus reinem Leerraum bleiben unmarkiert. */
export function runsToBold(runs) {
  const merged = []
  for (const run of runs) {
    if (!run.text) continue
    const bold = !!run.bold && !!run.text.trim()
    const last = merged[merged.length - 1]
    if (last && last.bold === bold) last.text += run.text
    else merged.push({ text: run.text, bold })
  }
  return merged.map(run => {
    const text = normalizeText(run.text, run.bold)
    if (!run.bold) return text
    const [, lead, core, trail] = text.match(/^(\s*)([\s\S]*?)(\s*)$/)
    return `${lead}**${core}**${trail}`
  }).join('')
}

function isBoldElement(element) {
  if (element.tagName === 'B' || element.tagName === 'STRONG') return true
  const weight = element.style?.fontWeight
  return weight === 'bold' || weight === 'bolder' || Number(weight) >= 600
}
function isNormalElement(element) {
  const weight = element.style?.fontWeight
  return weight === 'normal' || (!!weight && Number(weight) < 600)
}

/** Ersetzt störende Zeichen direkt in den Textknoten, ohne die Länge zu ändern. So bleiben Cursor und Auswahl erhalten. Gibt true zurück, wenn etwas geändert wurde. */
export function normalizeDomChars(root) {
  let changed = false
  function walk(node, bold) {
    if (node.nodeType === 3) {
      const next = normalizeChars(node.nodeValue, bold)
      if (next !== node.nodeValue) { node.nodeValue = next; changed = true }
      return
    }
    if (node.nodeType !== 1) return
    const childBold = isNormalElement(node) ? false : bold || isBoldElement(node)
    Array.from(node.childNodes).forEach(child => walk(child, childBold))
  }
  Array.from(root.childNodes).forEach(child => walk(child, false))
  return changed
}

/** Liest den Inhalt eines contenteditable-Elements als Abschnitte [{ text, bold }]. */
export function domToRuns(root) {
  const runs = []
  const endsWithBreak = () => !runs.length || runs[runs.length - 1].text.endsWith('\n')
  function walk(node, bold) {
    if (node.nodeType === 3) { runs.push({ text: node.nodeValue.replace(/\u00a0/g, ' '), bold }); return }
    if (node.nodeType !== 1) return
    if (node.tagName === 'BR') {
      // Ein <br> als letztes Element ist nur Platzhalter des Browsers für die leere letzte Zeile.
      if (node === root.lastChild || (node.parentNode !== root && node === node.parentNode.lastChild && isLastInRoot(node))) return
      runs.push({ text: '\n', bold }); return
    }
    const block = node.tagName === 'DIV' || node.tagName === 'P'
    if (block && !endsWithBreak()) runs.push({ text: '\n', bold: false })
    const childBold = isNormalElement(node) ? false : bold || isBoldElement(node)
    node.childNodes.forEach(child => walk(child, childBold))
    // Nach einem Block beginnt nachfolgender Text in einer neuen Zeile.
    if (block && node.nextSibling && !endsWithBreak()) runs.push({ text: '\n', bold: false })
  }
  function isLastInRoot(node) {
    for (let current = node; current !== root; current = current.parentNode) {
      if (current.nextSibling) return false
    }
    return true
  }
  root.childNodes.forEach(child => walk(child, false))
  return runs
}
