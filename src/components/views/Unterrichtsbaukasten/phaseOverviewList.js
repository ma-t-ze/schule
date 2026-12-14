// Eigene Phasenliste der Phasenübersicht, vollständig getrennt vom Storymapping (in beide Richtungen).
// Solange für einen Entwurf keine eigene Liste gespeichert ist, zeigt die Übersicht den Grundvorschlag.
// Sobald eine Phase eingefügt, verschoben, gelöscht oder ihre Dauer geändert wird, gilt die eigene Liste.
export const LIST_KEY = 'school-phase-overview-list-v1'

// Feste Phasenfarben (Panel und Präsentationsfenster). Jede Phase behält ihre Farbe beim Löschen und Verschieben.
export const PHASE_PALETTE = [
  { bg: '#9ed2c6', ink: '#12332d' }, // Seegrün, hell
  { bg: '#2f8a7c', ink: '#ffffff' }, // Petrol
  { bg: '#2b4c8c', ink: '#ffffff' }, // Tiefblau
  { bg: '#b23a63', ink: '#ffffff' }, // Himbeere
  { bg: '#f3b784', ink: '#4a2a12' } // Aprikose, hell
]
const validColor = value => Number.isInteger(value) && value >= 0 && value < PHASE_PALETTE.length
export const paletteFor = (phase, index = 0) => PHASE_PALETTE[validColor(phase?.color) ? phase.color : index % PHASE_PALETTE.length]

export function cleanPhase(phase) {
  const minutes = Number(phase?.minutes)
  return { heading: String(phase?.heading ?? 'Neue Phase'), text: String(phase?.text ?? ''), minutes: Number.isInteger(minutes) && minutes > 0 ? minutes : null, showTime: phase?.showTime === true, showCountdown: phase?.showCountdown === true, color: validColor(phase?.color) ? phase.color : null }
}

// Früher gab es den Countdown fest in Phase 2 und 4. Gespeicherte Listen ohne Countdown-Angabe behalten das.
const COUNTDOWN_PHASES = [1, 3]
function withLegacyCountdown(list) {
  if (list.some(phase => phase && 'showCountdown' in phase)) return list
  return list.map((phase, index) => ({ ...phase, showCountdown: COUNTDOWN_PHASES.includes(index) }))
}
// Ältere Listen ohne gespeicherte Farbe: Farbe einmalig nach Position festlegen
const withColors = list => list.map((phase, index) => validColor(phase?.color) ? phase : { ...phase, color: index % PHASE_PALETTE.length })
// Neue Phase: eine Farbe, die noch keine Phase hat; sonst die nächste nach der letzten Phase
function nextColor(list) {
  const used = new Set(list.map(phase => phase.color))
  const free = PHASE_PALETTE.findIndex((_, color) => !used.has(color))
  if (free >= 0) return free
  const last = list[list.length - 1]?.color
  return validColor(last) ? (last + 1) % PHASE_PALETTE.length : 0
}

function readAll(storage) {
  try { const all = JSON.parse(storage.getItem(LIST_KEY) || '{}'); return all && typeof all === 'object' && !Array.isArray(all) ? all : {} } catch { return {} }
}

// null: keine eigene Liste gespeichert
export function loadOwnPhases(storage, draftId) {
  const list = readAll(storage)[draftId]
  return Array.isArray(list) ? withColors(withLegacyCountdown(list)).map(cleanPhase) : null
}

// list null entfernt die eigene Liste (Übersicht folgt wieder dem Storymapping)
export function saveOwnPhases(storage, draftId, list) {
  const all = readAll(storage)
  if (list) all[draftId] = list.map(cleanPhase)
  else delete all[draftId]
  storage.setItem(LIST_KEY, JSON.stringify(all))
}

export function addPhase(list) {
  const current = withColors(list).map(cleanPhase)
  return [...current, cleanPhase({ heading: 'Neue Phase', color: nextColor(current) })]
}

// order: alte Positionen in neuer Reihenfolge
export function movePhase(list, from, to) {
  const order = list.map((_, index) => index)
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return { list, order }
  const next = list.map(cleanPhase)
  const [phase] = next.splice(from, 1); next.splice(to, 0, phase)
  const [moved] = order.splice(from, 1); order.splice(to, 0, moved)
  return { list: next, order }
}

export function removePhase(list, index) {
  const order = list.map((_, position) => position)
  if (index < 0 || index >= list.length) return { list, order }
  return { list: list.filter((_, position) => position !== index).map(cleanPhase), order: order.filter(position => position !== index) }
}

// Gibt null zurück, wenn der Wert keine gültige Dauer (1–720 Min. oder leer) ist.
export function setMinutes(list, index, value) {
  if (!list[index]) return null
  const minutes = value === '' || value === null ? null : Number(value)
  if (minutes !== null && !(Number.isInteger(minutes) && minutes >= 1 && minutes <= 720)) return null
  return list.map((phase, position) => position === index ? { ...cleanPhase(phase), minutes } : cleanPhase(phase))
}

const isPosition = key => /^\d+$/.test(key)

// Zeit (Dauer) in der Präsentationsansicht unter dem Titel anzeigen
export function setShowTime(list, index, value) {
  if (!list[index]) return null
  return list.map((phase, position) => position === index ? { ...cleanPhase(phase), showTime: value === true } : cleanPhase(phase))
}

// Überschrift oder Text einer Phase ändern (nur in dieser Phasenübersicht)
export function setPhaseField(list, index, field, value) {
  if (!list[index] || !['heading', 'text'].includes(field)) return null
  return list.map((phase, position) => position === index ? { ...cleanPhase(phase), [field]: String(value ?? '') } : cleanPhase(phase))
}

// Eigene Texte des Admin-Fensters ({ heading, text } je Position) über die Phasenliste legen, damit Panel und Fenster dasselbe zeigen
export function withOwnTexts(list, texts) {
  return list.map((phase, index) => {
    const own = texts?.[index] || {}
    return { ...phase, heading: typeof own.heading === 'string' ? own.heading : phase.heading, text: typeof own.text === 'string' ? own.text : phase.text }
  })
}

// Countdown (Timer) in der Präsentationsansicht für diese Phase anbieten
export function setShowCountdown(list, index, value) {
  if (!list[index]) return null
  return list.map((phase, position) => position === index ? { ...cleanPhase(phase), showCountdown: value === true } : cleanPhase(phase))
}

// Eigene Texte der Präsentationsansicht ({ [Position]: … }) an die neue Reihenfolge anpassen.
// Alles andere (Stundenthema, Untertitel) bleibt unverändert erhalten.
export function reorderByPosition(values, order) {
  const result = Object.fromEntries(Object.entries(values || {}).filter(([key]) => !isPosition(key)))
  order.forEach((oldIndex, newIndex) => { if (values?.[oldIndex] !== undefined) result[newIndex] = values[oldIndex] })
  return result
}

// Nur die Phasentexte entfernen; Stundenthema und Untertitel bleiben.
export function withoutPhaseTexts(values) {
  return Object.fromEntries(Object.entries(values || {}).filter(([key]) => !isPosition(key)))
}

// Grundvorschlag: steht in jeder Phasenübersicht, bis eigene Phasen gespeichert werden
const DEFAULT_HEADINGS = ['Exposition: Der Einstieg', 'Steigende Handlung: Erarbeitung', 'Höhep.: Erkenntnis vgl.', 'Festigung, Lernzielkontrolle', 'Abschluss & Ausblick']
export const defaultPhases = () => DEFAULT_HEADINGS.map((heading, index) => cleanPhase({ heading, showCountdown: COUNTDOWN_PHASES.includes(index), color: index }))

export const TEXTS_KEY = 'school-phase-overview-texts-v1'

// Phasenübersicht eines anderen Entwurfs übernehmen: eigene Phasenliste oder, falls keine gespeichert ist,
// den Grundvorschlag; dazu die eigenen Phasentexte (Überschrift, Text, Vorschau).
// Stundenthema und Untertitel des aktuellen Entwurfs bleiben erhalten. Gibt die neue Liste zurück oder null.
export function copyPhasesFrom(storage, source, toId) {
  if (!source || source.id === toId) return null
  const list = loadOwnPhases(storage, source.id) ?? defaultPhases()
  if (!list.length) return null
  saveOwnPhases(storage, toId, list)
  let texts = {}
  try { const parsed = JSON.parse(storage.getItem(TEXTS_KEY) || '{}'); if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) texts = parsed } catch { /* Leer beginnen. */ }
  const own = Object.fromEntries(Object.entries(texts[source.id] || {}).filter(([key]) => isPosition(key) && Number(key) < list.length))
  texts[toId] = { ...withoutPhaseTexts(texts[toId]), ...JSON.parse(JSON.stringify(own)) }
  storage.setItem(TEXTS_KEY, JSON.stringify(texts))
  return list
}
