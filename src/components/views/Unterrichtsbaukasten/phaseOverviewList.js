// Eigene Phasenliste der Phasenübersicht, getrennt vom Storymapping.
// Solange für einen Entwurf keine eigene Liste gespeichert ist, zeigt die Übersicht die Phasen des Storymappings als Vorlage.
// Sobald eine Phase eingefügt, verschoben, gelöscht oder ihre Dauer geändert wird, gilt nur noch die eigene Liste.
export const LIST_KEY = 'school-phase-overview-list-v1'

export function cleanPhase(phase) {
  const minutes = Number(phase?.minutes)
  return { heading: String(phase?.heading ?? 'Neue Phase'), text: String(phase?.text ?? ''), minutes: Number.isInteger(minutes) && minutes > 0 ? minutes : null, showTime: phase?.showTime === true }
}

function readAll(storage) {
  try { const all = JSON.parse(storage.getItem(LIST_KEY) || '{}'); return all && typeof all === 'object' && !Array.isArray(all) ? all : {} } catch { return {} }
}

// null: keine eigene Liste gespeichert
export function loadOwnPhases(storage, draftId) {
  const list = readAll(storage)[draftId]
  return Array.isArray(list) ? list.map(cleanPhase) : null
}

// list null entfernt die eigene Liste (Übersicht folgt wieder dem Storymapping)
export function saveOwnPhases(storage, draftId, list) {
  const all = readAll(storage)
  if (list) all[draftId] = list.map(cleanPhase)
  else delete all[draftId]
  storage.setItem(LIST_KEY, JSON.stringify(all))
}

export const addPhase = list => [...list.map(cleanPhase), cleanPhase({ heading: 'Neue Phase' })]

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
