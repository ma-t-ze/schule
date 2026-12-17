// Abgleich der Unterrichtsentwürfe mit STRATO, damit sie lokal und online verfügbar sind.
import { computed, ref, watch, onScopeDispose } from 'vue'
import { SYNCED_KEY, PENDING_DELETES_KEY, isSyncable, mergeDrafts, changedDrafts } from './lessonDraftSync.js'

const readJson = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback } }
const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Ohne Speicher nur für diese Sitzung. */ } }

// isReady: ob die Eingaben vollständig geladen sind; canReload/reload: geöffneten Entwurf nach Änderung auf einem anderen Gerät neu laden
// beforeSync: ausstehende Änderungen in die Entwürfe übernehmen; afterMerge(ids): vom Server übernommene Entwürfe verarbeiten
export function useDraftSync({ draftHistory, activeDraftId, isReady, canReload, reload, beforeSync = () => {}, afterMerge = () => {} }) {
  const draftsEndpoint = import.meta.env.DEV ? '/site-auth/lesson-drafts.php' : '/lesson-drafts.php'
  const syncState = ref('idle')
  const syncMessage = ref('')
  let syncCsrf = ''
  let syncRunning = false
  let syncAgain = false
  let pushTimer
  async function draftsRequest(options = {}) {
    const response = await fetch(draftsEndpoint, { credentials: 'same-origin', ...options, signal: AbortSignal.timeout(20_000) })
    const type = response.headers.get('content-type') || ''
    if (!type.includes('application/json')) throw Object.assign(new Error('Die Speicherung auf STRATO ist noch nicht eingerichtet.'), { status: response.status })
    const data = await response.json()
    if (!response.ok) throw Object.assign(new Error(data.error || 'Die Unterrichtsentwürfe konnten nicht abgeglichen werden.'), { status: response.status })
    if (data.csrf) syncCsrf = data.csrf
    return data
  }
  const postDrafts = body => draftsRequest({ method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': syncCsrf }, body: JSON.stringify(body) })
  async function syncDrafts() {
    if (!isReady()) return
    if (syncRunning) { syncAgain = true; return }
    syncRunning = true
    syncState.value = 'syncing'
    try {
      beforeSync()
      // Ältere Entwürfe ohne Zeitstempel erhalten einen, damit sie hochgeladen werden.
      const stamp = new Date().toISOString()
      for (const record of draftHistory.value) if (isSyncable(record) && typeof record.updatedAt !== 'string') record.updatedAt = stamp
      const server = await draftsRequest()
      const pending = readJson(PENDING_DELETES_KEY, {})
      const result = mergeDrafts(draftHistory.value, server, pending, activeDraftId.value)
      const active = result.replaced.has(activeDraftId.value) ? result.drafts.find(item => item.id === activeDraftId.value) : null
      draftHistory.value = result.drafts
      afterMerge(result.received)
      const synced = {}
      for (const record of server.drafts || []) if (isSyncable(record)) synced[record.id] = record.updatedAt
      for (const record of result.upload) { await postDrafts({ action: 'save', draft: record }); synced[record.id] = record.updatedAt }
      for (const item of result.deletes) { await postDrafts({ action: 'delete', id: item.id, deletedAt: item.deletedAt }); delete pending[item.id] }
      writeJson(PENDING_DELETES_KEY, pending)
      writeJson(SYNCED_KEY, synced)
      // Auf einem anderen Gerät geänderten, gerade geöffneten Entwurf neu laden (ohne den alten Stand zurückzuschreiben)
      if (active && canReload()) await reload(active)
      syncState.value = 'ok'
      syncMessage.value = ''
    } catch (failure) {
      syncState.value = 'error'
      syncMessage.value = failure.status === 401 ? 'Nicht angemeldet: Die Entwürfe werden nur in diesem Browser gespeichert.' : failure.message || 'Die Unterrichtsentwürfe konnten nicht abgeglichen werden.'
    } finally {
      syncRunning = false
      if (syncAgain) { syncAgain = false; schedulePush() }
    }
  }
  async function pushDrafts() {
    if (!isReady() || syncState.value === 'error' || syncState.value === 'idle') return syncDrafts()
    if (syncRunning) { syncAgain = true; return }
    const synced = readJson(SYNCED_KEY, {})
    const pending = readJson(PENDING_DELETES_KEY, {})
    const changed = changedDrafts(draftHistory.value, synced)
    if (!changed.length && !Object.keys(pending).length) return
    syncRunning = true
    syncState.value = 'syncing'
    try {
      for (const record of changed) { await postDrafts({ action: 'save', draft: record }); synced[record.id] = record.updatedAt }
      for (const [id, deletedAt] of Object.entries(pending)) { await postDrafts({ action: 'delete', id, deletedAt }); delete pending[id]; delete synced[id] }
      writeJson(SYNCED_KEY, synced)
      writeJson(PENDING_DELETES_KEY, pending)
      syncState.value = 'ok'
      syncMessage.value = ''
    } catch (failure) {
      syncState.value = 'error'
      syncMessage.value = failure.status === 401 ? 'Nicht angemeldet: Die Entwürfe werden nur in diesem Browser gespeichert.' : failure.message || 'Die Unterrichtsentwürfe konnten nicht gespeichert werden.'
    } finally {
      syncRunning = false
      if (syncAgain) { syncAgain = false; schedulePush() }
    }
  }
  function schedulePush() { clearTimeout(pushTimer); pushTimer = setTimeout(pushDrafts, 2000) }
  watch(draftHistory, () => { if (isReady()) schedulePush() }, { deep: true })
  // Beim Zurückkehren in den Tab neu abgleichen: Änderungen aus einem anderen Tab oder Gerät übernehmen,
  // bevor hier mit einem veralteten Stand weitergearbeitet wird.
  let lastFocusSync = 0
  function syncOnReturn() {
    if (document.visibilityState !== 'visible' || Date.now() - lastFocusSync < 3000) return
    lastFocusSync = Date.now()
    syncDrafts()
  }
  window.addEventListener('focus', syncOnReturn)
  document.addEventListener('visibilitychange', syncOnReturn)
  onScopeDispose(() => { window.removeEventListener('focus', syncOnReturn); document.removeEventListener('visibilitychange', syncOnReturn); clearTimeout(pushTimer) })
  const syncLabel = computed(() => syncState.value === 'syncing' ? 'Wird mit STRATO abgeglichen …' : syncState.value === 'ok' ? 'Online gespeichert · lokal und online verfügbar' : syncState.value === 'error' ? syncMessage.value : '')

  // Gelöschten Entwurf merken, damit er beim nächsten Abgleich auch auf STRATO gelöscht wird
  function markDeleted(record) {
    if (isSyncable(record)) writeJson(PENDING_DELETES_KEY, { ...readJson(PENDING_DELETES_KEY, {}), [record.id]: new Date().toISOString() })
  }
  // Beim Verlassen ausstehende Änderungen sofort hochladen
  function flush() { if (pushTimer) { clearTimeout(pushTimer); pushDrafts() } }

  return { syncState, syncLabel, syncDrafts, markDeleted, flush }
}
