// Gemeinsame Regeln für das Präsentationsboard: Format eines Eintrags und Prüfung (Browser und lokaler Dev-Speicher).
// Die PHP-Datei server/letter-board.php prüft dieselben Regeln.

export const BOARD_PAGE_SIZE = 8
export const MAX_NAME = 40
export const MAX_PATHS = 20
export const MAX_SEGMENTS = 1500
export const MAX_ENTRIES = 300
const counts = { M: 2, C: 6, Z: 0 }
const round = value => Math.round(value * 100) / 100
const colorPattern = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\([\d\s.,%]{1,40}\))$/i

export function boardEndpoint(dev = import.meta.env?.DEV) {
  return dev ? '/__local-letter-board' : '/letter-board.php'
}

// Nur Name und Formdaten werden gespeichert, nie die hochgeladene SVG-Datei selbst.
export function boardEntryPayload(name, morph) {
  const segments = list => list.map(segment => ({ type: segment.type, values: segment.values.map(round) }))
  return {
    name: String(name || '').trim().slice(0, MAX_NAME),
    viewBox: morph.viewBox ? morph.viewBox.map(round) : null,
    paths: morph.paths.map(path => ({ from: segments(path.from), to: segments(path.to), fill: path.fill, fillRule: path.fillRule }))
  }
}

const validNumber = value => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= 1e6
function validSegments(list) {
  return Array.isArray(list) && list.length > 0 && list.length <= MAX_SEGMENTS && list.every(segment =>
    segment && Object.hasOwn(counts, segment.type) && Array.isArray(segment.values) && segment.values.length === counts[segment.type] && segment.values.every(validNumber))
}
export function validEntry(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false
  if (Object.keys(entry).some(key => !['name', 'viewBox', 'paths'].includes(key))) return false
  if (typeof entry.name !== 'string' || entry.name.length > MAX_NAME) return false
  if (entry.viewBox !== null && !(Array.isArray(entry.viewBox) && entry.viewBox.length === 4 && entry.viewBox.every(validNumber) && entry.viewBox[2] > 0 && entry.viewBox[3] > 0)) return false
  if (!Array.isArray(entry.paths) || !entry.paths.length || entry.paths.length > MAX_PATHS) return false
  let total = 0
  return entry.paths.every(path => {
    if (!path || !validSegments(path.from) || !validSegments(path.to) || path.from.length !== path.to.length) return false
    if (path.from.some((segment, index) => segment.type !== path.to[index].type)) return false
    total += path.from.length
    return total <= MAX_SEGMENTS && typeof path.fill === 'string' && colorPattern.test(path.fill) && ['nonzero', 'evenodd'].includes(path.fillRule)
  })
}

export function boardPages(entries, size = BOARD_PAGE_SIZE) {
  return Math.max(1, Math.ceil(entries.length / size))
}
