// Lädt die Einträge des Präsentationsboards regelmäßig neu; Löschen nur für die angemeldete Lehrkraft.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { boardEndpoint } from '../letterBoard.js'

export function useBoardEntries(interval = 8000) {
  const entries = ref([]), teacher = ref(false), error = ref(''), loaded = ref(false)
  let csrf = '', timer = 0
  async function request(options = {}) {
    const response = await fetch(boardEndpoint(), { credentials: 'same-origin', ...options, signal: AbortSignal.timeout(20_000) })
    const data = (response.headers.get('content-type') || '').includes('application/json') ? await response.json() : {}
    if (!response.ok) throw new Error(data.error || 'Das Board ist gerade nicht erreichbar.')
    return data
  }
  async function load() {
    try {
      const data = await request()
      entries.value = Array.isArray(data.entries) ? data.entries : []
      teacher.value = data.teacher === true
      csrf = data.csrf || ''
      error.value = ''
    } catch (failure) { error.value = failure.message }
    finally { loaded.value = true }
  }
  async function post(body) {
    try { await request({ method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify(body) }); await load() }
    catch (failure) { error.value = failure.message }
  }
  onMounted(() => { load(); timer = setInterval(load, interval) })
  onBeforeUnmount(() => clearInterval(timer))
  return { entries, teacher, error, loaded, load, remove: id => post({ action: 'delete', id }), clear: () => post({ action: 'clear' }) }
}
