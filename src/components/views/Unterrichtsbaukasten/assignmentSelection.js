// Auswahl der Sparte „Arbeitsauftrag“ (Klasse und Dokument) pro Unterrichtsentwurf,
// gespeichert unter arbeitsauftrag-auswahl-<Entwurfs-ID>. storage: localStorage oder ein gleichwertiges Objekt (Tests).
export const selectionKey = draftId => `arbeitsauftrag-auswahl-${draftId}`

export function loadAssignmentSelection(storage, draftId) {
  if (!draftId) return null
  try {
    const value = JSON.parse(storage.getItem(selectionKey(draftId)) || 'null')
    if (!value || typeof value.className !== 'string') return null
    return { className: value.className, documentUrl: typeof value.documentUrl === 'string' ? value.documentUrl : '' }
  } catch { return null }
}

export function saveAssignmentSelection(storage, draftId, selection) {
  if (!draftId) return
  try {
    if (selection?.className) storage.setItem(selectionKey(draftId), JSON.stringify({ className: selection.className, documentUrl: selection.documentUrl || '' }))
    else storage.removeItem(selectionKey(draftId))
  } catch { /* Ohne Speicher bleibt die Auswahl nur bis zum Neuladen erhalten. */ }
}

export function removeAssignmentSelection(storage, draftId) {
  try { storage.removeItem(selectionKey(draftId)) } catch { /* Eintrag bleibt dann erhalten. */ }
}
