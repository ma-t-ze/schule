// Liest Buchstaben-Outlines aus SVG-Dateien und berechnet Zwischenstände zwischen zwei Fassungen.
// Alle Pfade werden in absolute kubische Kurven umgerechnet, damit beide Fassungen dieselbe Struktur haben.

const commandPattern = /([MmLlHhVvCcSsQqTtAaZz])|(-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/gi
const counts = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }

function tokens(d) {
  const result = []
  for (const match of String(d || '').matchAll(commandPattern)) result.push(match[1] ? match[1] : Number(match[2]))
  return result
}

// Ergebnis: Liste von Segmenten { type: 'M' | 'C' | 'Z', values: [...] } in absoluten Koordinaten.
export function normalizePath(d) {
  const list = tokens(d)
  const segments = []
  let index = 0, command = '', x = 0, y = 0, startX = 0, startY = 0, lastControl = null, lastQuad = null
  const line = (toX, toY) => segments.push({ type: 'C', values: [x + (toX - x) / 3, y + (toY - y) / 3, x + (toX - x) * 2 / 3, y + (toY - y) * 2 / 3, toX, toY] })
  while (index < list.length) {
    if (typeof list[index] === 'string') command = list[index++]
    else if (!command) throw new Error('Der Pfad beginnt nicht mit einem Befehl.')
    const upper = command.toUpperCase()
    const relative = command !== upper
    if (upper === 'Z') {
      segments.push({ type: 'Z', values: [] })
      x = startX; y = startY; lastControl = lastQuad = null
      continue
    }
    const values = list.slice(index, index + counts[upper])
    if (values.length < counts[upper] || values.some(value => typeof value !== 'number')) throw new Error('Der Pfad ist unvollständig.')
    index += counts[upper]
    const ox = relative ? x : 0, oy = relative ? y : 0
    let control = null, quad = null
    if (upper === 'M') {
      x = values[0] + ox; y = values[1] + oy; startX = x; startY = y
      segments.push({ type: 'M', values: [x, y] })
      command = relative ? 'l' : 'L'
    } else if (upper === 'L') { const toX = values[0] + ox, toY = values[1] + oy; line(toX, toY); x = toX; y = toY }
    else if (upper === 'H') { const toX = values[0] + ox; line(toX, y); x = toX }
    else if (upper === 'V') { const toY = values[0] + oy; line(x, toY); y = toY }
    else if (upper === 'C' || upper === 'S') {
      const [c1x, c1y] = upper === 'C' ? [values[0] + ox, values[1] + oy] : lastControl ? [2 * x - lastControl[0], 2 * y - lastControl[1]] : [x, y]
      const rest = upper === 'C' ? values.slice(2) : values
      const c2x = rest[0] + ox, c2y = rest[1] + oy, toX = rest[2] + ox, toY = rest[3] + oy
      segments.push({ type: 'C', values: [c1x, c1y, c2x, c2y, toX, toY] })
      control = [c2x, c2y]; x = toX; y = toY
    } else if (upper === 'Q' || upper === 'T') {
      const [qx, qy] = upper === 'Q' ? [values[0] + ox, values[1] + oy] : lastQuad ? [2 * x - lastQuad[0], 2 * y - lastQuad[1]] : [x, y]
      const rest = upper === 'Q' ? values.slice(2) : values
      const toX = rest[0] + ox, toY = rest[1] + oy
      segments.push({ type: 'C', values: [x + (qx - x) * 2 / 3, y + (qy - y) * 2 / 3, toX + (qx - toX) * 2 / 3, toY + (qy - toY) * 2 / 3, toX, toY] })
      quad = [qx, qy]; x = toX; y = toY
    } else throw new Error('Der Pfad enthält Kreisbögen. Wandle den Buchstaben in Figma mit „Outline stroke“ bzw. „Flatten“ in einfache Pfade um.')
    lastControl = control; lastQuad = quad
  }
  return segments
}

const round = value => Math.round(value * 100) / 100
export function segmentsToPath(segments) {
  return segments.map(segment => segment.type + segment.values.map(round).join(' ')).join(' ')
}

// Liest alle Pfade einer SVG-Datei. Es wird nur die Form übernommen, kein Code aus der Datei.
// Größe der Arbeitsfläche einer SVG-Datei aus width/height (ohne Einheit oder px), sonst aus der viewBox
export const ARTBOARD_SIZE = 300
export function svgArtboardSize(root) {
  const length = value => { const match = String(value || '').trim().match(/^(\d+(?:\.\d+)?)(px)?$/i); return match ? Number(match[1]) : null }
  const width = length(root.getAttribute('width')), height = length(root.getAttribute('height'))
  if (root.getAttribute('width') || root.getAttribute('height')) return width !== null && height !== null ? { width, height } : null
  const box = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number)
  return box.length === 4 && box.every(Number.isFinite) ? { width: box[2], height: box[3] } : null
}

export function readSvgShapes(text, parse = source => new DOMParser().parseFromString(source, 'image/svg+xml')) {
  const document = parse(String(text || ''))
  const root = document.querySelector('svg')
  if (!root || document.querySelector('parsererror')) throw new Error('Die Datei ist keine gültige SVG-Datei.')
  const paths = [...root.querySelectorAll('path')].filter(path => path.getAttribute('d'))
  if (!paths.length) throw new Error('In der SVG-Datei ist kein Pfad. Wandle den Text vor dem Export in Vektorpfade um (Outline).')
  if (root.querySelector('text')) throw new Error('Die SVG-Datei enthält noch Text. Wandle den Buchstaben vor dem Export in Vektorpfade um (Outline).')
  const viewBox = (root.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number)
  const width = parseFloat(root.getAttribute('width')), height = parseFloat(root.getAttribute('height'))
  const box = viewBox.length === 4 && viewBox.every(Number.isFinite) ? viewBox : Number.isFinite(width) && Number.isFinite(height) ? [0, 0, width, height] : null
  const color = value => /^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i.test(value || '') ? value : null
  return {
    viewBox: box,
    size: svgArtboardSize(root),
    paths: paths.map(path => ({
      segments: normalizePath(path.getAttribute('d')),
      fill: color(path.getAttribute('fill')) || '#1f2d2a',
      fillRule: path.getAttribute('fill-rule') === 'evenodd' ? 'evenodd' : 'nonzero'
    }))
  }
}

// Prüft, ob beide Fassungen dieselben Punkte haben, und liefert die Daten für die Animation.
export function prepareMorph(before, after) {
  if (before.paths.length !== after.paths.length) throw new Error(`Die Dateien haben unterschiedlich viele Formen (${before.paths.length} und ${after.paths.length}). Exportiere beide Male denselben Buchstaben.`)
  const paths = before.paths.map((path, index) => {
    const other = after.paths[index].segments
    if (path.segments.length !== other.length || path.segments.some((segment, position) => segment.type !== other[position].type)) {
      throw new Error('Die Buchstaben haben unterschiedlich viele Ankerpunkte. Verschiebe nur einen Punkt. Füge keine Punkte hinzu und lösche keine.')
    }
    return { from: path.segments, to: other, fill: path.fill, fillRule: path.fillRule }
  })
  // Exportiert Figma nur die Auswahl, verschiebt ein längerer Stachel den Rahmen und damit alle Koordinaten.
  // Da fast alle Ankerpunkte gleich bleiben, gleicht der Median ihrer Abstände diesen Versatz aus.
  const median = values => { const sorted = values.slice().sort((a, b) => a - b); return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0 }
  const deltas = axis => paths.flatMap(path => path.from.flatMap((segment, position) => segment.values.length ? [path.to[position].values[segment.values.length - 2 + axis] - segment.values[segment.values.length - 2 + axis]] : []))
  const dx = median(deltas(0)), dy = median(deltas(1))
  for (const path of paths) path.to = path.to.map(segment => ({ type: segment.type, values: segment.values.map((value, index) => value - (index % 2 ? dy : dx)) }))
  const shifted = after.viewBox ? [after.viewBox[0] - dx, after.viewBox[1] - dy, after.viewBox[2], after.viewBox[3]] : null
  const boxes = [before.viewBox, shifted].filter(Boolean)
  const viewBox = boxes.length ? [Math.min(...boxes.map(box => box[0])), Math.min(...boxes.map(box => box[1])), 0, 0] : null
  if (viewBox) {
    viewBox[2] = Math.max(...boxes.map(box => box[0] + box[2])) - viewBox[0]
    viewBox[3] = Math.max(...boxes.map(box => box[1] + box[3])) - viewBox[1]
  }
  const changed = paths.some(path => path.from.some((segment, position) => segment.values.some((value, valueIndex) => Math.abs(value - path.to[position].values[valueIndex]) > 0.01)))
  return { paths, viewBox, changed }
}

export function morphPath(path, t) {
  return segmentsToPath(path.from.map((segment, position) => ({ type: segment.type, values: segment.values.map((value, index) => value + (path.to[position].values[index] - value) * t) })))
}

// Enger Ausschnitt um beide Fassungen (vorher und verschoben), damit der Buchstabe seine Zelle füllt.
// Kontrollpunkte zählen mit; der Ausschnitt ist dadurch höchstens etwas großzügiger.
export function fitViewBox(paths, margin = 0.04) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const path of paths) for (const list of [path.from, path.to]) for (const segment of list) {
    for (let index = 0; index < segment.values.length; index += 2) {
      const x = segment.values[index], y = segment.values[index + 1]
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  if (!Number.isFinite(minX)) return null
  const pad = Math.max(maxX - minX, maxY - minY) * margin
  return [minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2]
}

// Nur Arbeitsflächen mit genau 300 × 300 (Toleranz für Rundung beim Export)
export function checkArtboard(shape, size = ARTBOARD_SIZE) {
  const ok = shape.size && Math.abs(shape.size.width - size) < 0.5 && Math.abs(shape.size.height - size) < 0.5
  if (!ok) throw new Error(`Die Arbeitsfläche muss genau ${size} × ${size} groß sein.${shape.size ? ` Deine Datei hat ${Math.round(shape.size.width)} × ${Math.round(shape.size.height)}.` : ''} Exportiere die ganze Arbeitsfläche, nicht nur den Buchstaben.`)
  return shape
}
