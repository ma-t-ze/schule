// Links der Phasenübersicht, je Entwurf gespeichert:
// P öffnet die Präsentation eingebettet, D die Figma-Arbeitsfläche direkt in einem eigenen Tab.
export const LINK_KEY = 'school-phase-overview-link-v1'
export const WORKSPACE_KEY = 'school-phase-overview-workspace-v1'

const FIGMA_EMBED = { 'scaling': 'contain', 'footer': 'false', 'hotspot-hints': 'false', 'device-frame': 'false', 'viewport-controls': 'false', 'embed-host': 'share' }

// Wandelt einen eingegebenen Link in eine einbettbare Adresse um; null bei ungültigem Link.
// Figma: figma.com/proto|design|deck/… → embed.figma.com/…; Google Präsentationen: …/edit → …/embed
export function embedPresentationUrl(input) {
  let url
  try { url = new URL(String(input || '').trim()) } catch { return null }
  if (url.protocol !== 'https:') return null
  if (/(^|\.)figma\.com$/.test(url.hostname)) {
    const match = url.pathname.match(/^\/(proto|design|deck|file|board|slides)\/([^/]+)(\/[^?]*)?/)
    if (!match) return null
    const kind = match[1] === 'file' ? 'design' : match[1]
    const embed = new URL(`https://embed.figma.com/${kind}/${match[2]}${match[3] || ''}`)
    url.searchParams.forEach((value, key) => { if (key !== 't' && key !== 'embed-host') embed.searchParams.set(key, value) })
    Object.entries(FIGMA_EMBED).forEach(([key, value]) => { if (kind === 'proto' || key === 'embed-host' || key === 'footer') embed.searchParams.set(key, value) })
    return embed.toString()
  }
  if (url.hostname === 'docs.google.com' && url.pathname.startsWith('/presentation/')) {
    url.pathname = url.pathname.replace(/\/(edit|view|pub|present)$/, '/embed')
    return url.toString()
  }
  return url.toString()
}

// Arbeitsfläche: wird unverändert in einem eigenen Tab geöffnet; nur https-Links
export function workspaceUrl(input) {
  try { const url = new URL(String(input || '').trim()); return url.protocol === 'https:' ? url.toString() : null } catch { return null }
}

export const isFigmaEmbed = url => /^https:\/\/embed\.figma\.com\//.test(url || '')

export function loadPresentationLink(storage, draftId, key = LINK_KEY) {
  try { const all = JSON.parse(storage.getItem(key) || '{}'); return typeof all?.[draftId] === 'string' ? all[draftId] : '' } catch { return '' }
}
export function savePresentationLink(storage, draftId, link, key = LINK_KEY) {
  let all = {}
  try { all = JSON.parse(storage.getItem(key) || '{}') || {} } catch { /* Neu anlegen. */ }
  if (link) all[draftId] = link
  else delete all[draftId]
  storage.setItem(key, JSON.stringify(all))
}
