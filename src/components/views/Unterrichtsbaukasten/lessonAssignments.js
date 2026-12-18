// Feste Zuordnung von Arbeitsaufträgen zu einer Stunde über die Entwurfs-ID (nicht über den Titel).
// Quelle der Wahrheit ist die Liste assignmentUrls im Unterrichtsentwurf. Einträge in assignmentClasses.js
// mit lessonIds: ['<Entwurfs-ID>'] werden einmalig in diese Liste übernommen; danach lassen sie sich wie jede
// andere Zuordnung mit × entfernen und kommen nicht wieder. autoAssigned merkt sich, was schon übernommen wurde.
// Altbestand: Das frühere Feld lesson (Titelvergleich) wird nur ein einziges Mal je Entwurf ausgewertet
// (solange autoAssigned noch null ist), damit bestehende Stunden ihre Arbeitsblätter behalten.

const normalize = text => String(text || '').toLowerCase().replace(/[–—-]/g, ' ').replace(/\s+/g, ' ').trim()

/** Früheres Zuordnen über den Stundentitel (nur noch für die einmalige Übernahme). */
export function legacyTitleMatch(item, title) {
  const wanted = normalize(title)
  const lessons = (Array.isArray(item?.lesson) ? item.lesson : [item?.lesson]).map(normalize).filter(Boolean)
  return Boolean(wanted) && lessons.some(lesson => wanted === lesson || wanted.includes(lesson))
}

/** Gehört ein Arbeitsauftrag laut assignmentClasses.js fest zu diesem Entwurf? */
export const boundToDraft = (item, draftId) => Boolean(draftId) && Array.isArray(item?.lessonIds) && item.lessonIds.includes(draftId)

/**
 * Übernimmt feste Zuordnungen in die Liste des Entwurfs.
 * documents: Arbeitsaufträge der Klasse; assigned: assignmentUrls des Entwurfs; autoAssigned: bereits übernommene URLs oder null.
 * Ergebnis: { assigned, autoAssigned } oder null, wenn sich nichts ändert.
 */
export function applyFixedAssignments({ documents, draftId, title, assigned, autoAssigned }) {
  if (!draftId || !Array.isArray(documents)) return null
  const done = Array.isArray(autoAssigned) ? autoAssigned : null
  const bound = documents
    .filter(item => boundToDraft(item, draftId) || (done === null && legacyTitleMatch(item, title)))
    .map(item => item.url)
  const fresh = bound.filter(url => !(done || []).includes(url))
  if (done !== null && !fresh.length) return null
  const list = Array.isArray(assigned) ? assigned : []
  return {
    assigned: [...list, ...fresh.filter(url => !list.includes(url))],
    autoAssigned: [...(done || []), ...fresh]
  }
}
