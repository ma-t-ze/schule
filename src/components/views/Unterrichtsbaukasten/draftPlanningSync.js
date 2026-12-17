// Phasenübersicht und Verlaufsplan werden im Browser (localStorage) bearbeitet. Damit sie beim Löschen der
// Browserdaten nicht verloren gehen und auf jedem angemeldeten Gerät verfügbar sind, wird ihr Stand als Feld
// „planning“ im Unterrichtsentwurf mitgespeichert und mit dem Entwurf auf STRATO abgeglichen.
// Das Feld ist ein JSON-Text: PHP würde Objekte mit Schlüsseln wie "0", "1" oder leere Objekte sonst in Listen umwandeln.
import { LIST_KEY, TEXTS_KEY } from './phaseOverviewList.js'
import { versionsKey, textsKey } from './planVersions.js'

const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
function parse(storage, key) {
  try { const raw = storage.getItem(key); return raw === null ? null : JSON.parse(raw) } catch { return null }
}
// Fassungen eines Entwurfs heißen <Entwurfs-ID> (alter Einzelplan) oder <Entwurfs-ID>-v<Nummer>
const ownsPlan = (draftId, planId) => typeof planId === 'string' && (planId === draftId || (planId.startsWith(`${draftId}-`) && /^[a-zA-Z0-9-]{1,100}$/.test(planId)))

// Gleiche Inhalte ergeben immer denselben Text (Schlüssel sortiert), damit Vergleiche zuverlässig sind.
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (isObject(value)) return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`
  return JSON.stringify(value ?? null)
}

/** Stand von Phasenübersicht und Verlaufsplan eines Entwurfs als Text; '' wenn nichts Eigenes gespeichert ist. */
export function collectPlanning(storage, draftId) {
  const phaseList = parse(storage, LIST_KEY)?.[draftId]
  const phaseTexts = parse(storage, TEXTS_KEY)?.[draftId]
  const saved = parse(storage, versionsKey(draftId))
  // Der geöffnete Reiter gehört nicht zum Inhalt: Ein Reiterwechsel soll den Entwurf nicht neu stempeln.
  const planVersions = isObject(saved) && Array.isArray(saved.versions) ? { versions: saved.versions, next: saved.next ?? null } : null
  const planIds = new Set([draftId, ...(planVersions?.versions || []).map(version => version?.id).filter(id => ownsPlan(draftId, id))])
  const planTexts = {}
  for (const id of planIds) { const texts = parse(storage, textsKey(id)); if (texts !== null) planTexts[id] = texts }
  const planning = {
    draftId,
    phaseList: Array.isArray(phaseList) ? phaseList : null,
    phaseTexts: isObject(phaseTexts) && Object.keys(phaseTexts).length ? phaseTexts : null,
    planVersions,
    planTexts
  }
  const empty = !planning.phaseList && !planning.phaseTexts && !planning.planVersions && !Object.keys(planTexts).length
  return empty ? '' : canonical(planning)
}

/**
 * Schreibt einen gespeicherten Stand in den Browser zurück. Gilt nur für den Entwurf, zu dem er gehört,
 * und berührt keine Fassungen anderer Entwürfe. Gibt true zurück, wenn etwas geschrieben wurde.
 */
export function applyPlanning(storage, draftId, text) {
  if (typeof text !== 'string') return false
  let planning = null
  if (text) { try { planning = JSON.parse(text) } catch { return false } }
  if (planning && (!isObject(planning) || planning.draftId !== draftId)) return false
  const write = (key, value) => (value === null ? storage.removeItem(key) : storage.setItem(key, JSON.stringify(value)))
  const updateShared = (key, value) => {
    const all = parse(storage, key)
    const next = isObject(all) ? all : {}
    if (value === null) delete next[draftId]
    else next[draftId] = value
    storage.setItem(key, JSON.stringify(next))
  }
  updateShared(LIST_KEY, Array.isArray(planning?.phaseList) ? planning.phaseList : null)
  // Eigene Texte des Phasenfensters samt Stundenthema und Untertitel
  updateShared(TEXTS_KEY, isObject(planning?.phaseTexts) ? planning.phaseTexts : null)
  // Fassungen, die es im gespeicherten Stand nicht mehr gibt, entfernen
  const local = parse(storage, versionsKey(draftId))
  const localIds = new Set([draftId, ...(isObject(local) && Array.isArray(local.versions) ? local.versions.map(version => version?.id) : [])])
  const texts = isObject(planning?.planTexts) ? planning.planTexts : {}
  for (const id of localIds) if (ownsPlan(draftId, id) && !(id in texts)) storage.removeItem(textsKey(id))
  for (const [id, value] of Object.entries(texts)) if (ownsPlan(draftId, id)) write(textsKey(id), value)
  // Geöffneten Reiter behalten, wenn es ihn noch gibt
  const versions = isObject(planning?.planVersions) && Array.isArray(planning.planVersions.versions) ? planning.planVersions : null
  if (versions) {
    const active = isObject(local) && versions.versions.some(version => version?.id === local.active) ? local.active : versions.versions[versions.versions.length - 1]?.id
    write(versionsKey(draftId), { versions: versions.versions, ...(active ? { active } : {}), ...(Number.isInteger(versions.next) ? { next: versions.next } : {}) })
  } else storage.removeItem(versionsKey(draftId))
  return true
}

/** Schlüssel im Browserspeicher, deren Änderung die Phasenübersicht oder den Verlaufsplan betrifft. */
export const affectsPlanning = key => key === LIST_KEY || key === TEXTS_KEY || (typeof key === 'string' && (key.startsWith('verlaufsplan-texte-') || key.startsWith('verlaufsplan-versionen-')))

/**
 * Beim Start: Stand im Browser mit dem gespeicherten Entwurf vergleichen.
 * 'fold'  – der Browser hat Eigenes, das noch nicht im Entwurf steht (z. B. bearbeitet, während der Baukasten zu war),
 * 'apply' – der Browser ist leer, der Entwurf hat einen Stand (z. B. neues Gerät oder gelöschte Browserdaten),
 * ''      – nichts zu tun.
 */
export function reconcileAction(localText, storedText) {
  const stored = typeof storedText === 'string' ? storedText : null
  if (stored === null) return localText ? 'fold' : ''
  if (localText === stored) return ''
  return localText ? 'fold' : 'apply'
}
