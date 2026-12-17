// Abgleich der Unterrichtsentwürfe zwischen Browser (localStorage) und STRATO-Datenbank.
// Regel: Der Stand mit dem neueren updatedAt gewinnt; eine Löschung gilt, wenn sie nicht älter als der Entwurf ist.
// Beispielentwürfe bleiben ausschließlich lokal.

export const SYNCED_KEY = 'school-lesson-drafts-synced-v1'
export const PENDING_DELETES_KEY = 'school-lesson-drafts-deleted-v1'

const time = record => (typeof record?.updatedAt === 'string' ? record.updatedAt : '')
const validId = id => typeof id === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(id)
export const isSyncable = record => Boolean(record) && !record.isExample && validId(record.id) && typeof record.text === 'string' && typeof record.title === 'string'

/**
 * Führt lokale Liste und Serverstand zusammen.
 * local: bisherige Liste (inkl. Beispiele); server: { drafts, deleted }; pendingDeletes: { [id]: deletedAt }
 * keepId: geöffneter Entwurf, der nicht durch eine fremde Löschung verschwinden soll.
 * Ergebnis: { drafts, upload: [Entwürfe], deletes: [{ id, deletedAt }], replaced: Set(ids, die vom Server neuer kamen),
 *   received: Set(alle ids, deren Stand vom Server übernommen wurde, auch neu hinzugekommene) }
 */
export function mergeDrafts(local, server, pendingDeletes = {}, keepId = '') {
  const byId = new Map()
  const replaced = new Set()
  const received = new Set()
  for (const record of local) if (isSyncable(record)) byId.set(record.id, record)
  const serverById = new Map()
  for (const record of server.drafts || []) if (isSyncable(record)) serverById.set(record.id, record)

  for (const [id, remote] of serverById) {
    const mine = byId.get(id)
    const deletedAt = pendingDeletes[id]
    if (deletedAt && deletedAt >= time(remote)) continue
    if (!mine || time(remote) > time(mine)) { byId.set(id, remote); received.add(id); if (mine) replaced.add(id) }
  }
  for (const { id, deletedAt } of server.deleted || []) {
    const mine = byId.get(id)
    if (mine && id !== keepId && time(mine) <= deletedAt) byId.delete(id)
  }
  for (const id of Object.keys(pendingDeletes)) if (id !== keepId) byId.delete(id)

  const upload = [...byId.values()].filter(record => {
    const remote = serverById.get(record.id)
    return !remote || time(record) > time(remote)
  })
  const deletes = Object.entries(pendingDeletes).map(([id, deletedAt]) => ({ id, deletedAt }))
  const examples = local.filter(record => record?.isExample)
  const drafts = [...byId.values()].sort((a, b) => time(b).localeCompare(time(a)))
  return { drafts: [...drafts, ...examples], upload, deletes, replaced, received }
}

/** Entwürfe, deren Stand noch nicht bestätigt auf dem Server liegt. */
export function changedDrafts(list, synced) {
  return list.filter(record => isSyncable(record) && time(record) && synced[record.id] !== time(record))
}
