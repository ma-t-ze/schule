// Fassungen des Verlaufsplans je Unterrichtsentwurf: Reiter „Vorlage“ (schreibgeschützt) und „Entwurf 1, 2, …“.
// Die Zelltexte einer Fassung liegen wie bisher unter verlaufsplan-texte-<planId>; die Liste der Fassungen
// unter verlaufsplan-versionen-<Entwurfs-ID>. storage: localStorage oder ein gleichwertiges Objekt (Tests).

export const TEMPLATE_TAB = 'vorlage'
export const versionsKey = draftId => `verlaufsplan-versionen-${draftId}`
export const textsKey = planId => `verlaufsplan-texte-${planId}`

const validId = id => typeof id === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(id)

/**
 * Liest die Fassungen eines Unterrichtsentwurfs. Ein bisher gespeicherter Verlaufsplan (unter der Entwurfs-ID)
 * wird zu „Entwurf 1“. Ergebnis: { versions: [{ id, number }], active: id | 'vorlage', next }.
 * next ist die nächste freie Nummer; sie wächst nur, damit eine ID nie zweimal vergeben wird.
 */
export function loadPlanVersions(storage, draftId) {
  const empty = { versions: [], active: TEMPLATE_TAB, next: 1 }
  if (!validId(draftId)) return empty
  let saved = null
  try { saved = JSON.parse(storage.getItem(versionsKey(draftId))) } catch { saved = null }
  if (saved && Array.isArray(saved.versions)) {
    const versions = saved.versions.filter(version => validId(version?.id) && Number.isInteger(version.number) && version.number > 0)
    const active = versions.some(version => version.id === saved.active) ? saved.active : (versions[versions.length - 1]?.id || TEMPLATE_TAB)
    const highest = Math.max(0, ...versions.map(version => version.number))
    const next = Math.max(highest + 1, Number.isInteger(saved.next) ? saved.next : 1)
    return { versions, active, next }
  }
  // Übernahme des bisherigen, einzelnen Verlaufsplans
  let legacy = null
  try { legacy = storage.getItem(textsKey(draftId)) } catch { legacy = null }
  return legacy ? { versions: [{ id: draftId, number: 1 }], active: draftId, next: 2 } : empty
}

export function savePlanVersions(storage, draftId, state) {
  if (!validId(draftId)) return
  storage.setItem(versionsKey(draftId), JSON.stringify({ versions: state.versions, active: state.active, next: state.next }))
}

export const versionLabel = version => `Entwurf ${version.number}`

/** Legt eine neue Fassung mit den angegebenen Zellen an und öffnet sie. Gibt den neuen Zustand und die Fassung zurück. */
export function addPlanVersion(storage, draftId, state, cells) {
  if (!validId(draftId)) throw new Error('Kein Unterrichtsentwurf ausgewählt.')
  if (!Array.isArray(cells) || !cells.every(cell => typeof cell === 'string')) throw new Error('Ungültiger Verlaufsplan.')
  const number = Math.max(state.next || 1, Math.max(0, ...state.versions.map(version => version.number)) + 1)
  let id = `${draftId}-v${number}`
  for (let suffix = number; state.versions.some(version => version.id === id) || storage.getItem(textsKey(id)) !== null; suffix++) id = `${draftId}-v${suffix + 1}`
  storage.setItem(textsKey(id), JSON.stringify({ v: 2, cells }))
  const version = { id, number }
  const next = { versions: [...state.versions, version], active: id, next: number + 1 }
  savePlanVersions(storage, draftId, next)
  return { state: next, version }
}

/** Löscht eine Fassung samt Texten. Ist sie geöffnet, wird die letzte verbleibende Fassung bzw. die Vorlage geöffnet. */
export function removePlanVersion(storage, draftId, state, id) {
  if (!state.versions.some(version => version.id === id)) return state
  storage.removeItem(textsKey(id))
  const versions = state.versions.filter(version => version.id !== id)
  const active = state.active === id ? (versions[versions.length - 1]?.id || TEMPLATE_TAB) : state.active
  const next = { versions, active, next: state.next }
  savePlanVersions(storage, draftId, next)
  return next
}

/** Entfernt alle Fassungen eines Unterrichtsentwurfs (beim Löschen des Entwurfs). */
export function removeAllPlanVersions(storage, draftId) {
  if (!validId(draftId)) return
  const state = loadPlanVersions(storage, draftId)
  for (const version of state.versions) storage.removeItem(textsKey(version.id))
  storage.removeItem(textsKey(draftId))
  storage.removeItem(versionsKey(draftId))
}
