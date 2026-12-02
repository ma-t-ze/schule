import projectStyleKit from './styleKitConfig.json'
export const LEGACY_STYLE_KIT_KEY = 'school-primevue-style-kit-v1'
export const projectStyle = projectStyleKit
const colors = { primary: '#187b5b', accent: '#8a75b8', background: '#f4f7f5', surface: '#ffffff', text: '#23332d', border: '#dce7e0' }
export function applyStyleKit(data) {
  const root = document.documentElement
  for (const [id, fallback] of Object.entries(colors)) {
    const value = data?.colors?.find?.(item => item.id === id)?.value
    root.style.setProperty(`--school-${id}`, typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback)
  }
  const radius = ['4', '8', '16', '999'].includes(data?.radius) ? data.radius : '8'
  root.style.setProperty('--school-button-radius', `${radius}px`)
  const panelRadius = ['0', '4', '6', '8', '12'].includes(data?.panelRadius) ? data.panelRadius : '4'
  root.style.setProperty('--school-panel-radius', `${panelRadius}px`)
  root.dataset.schoolButtonSize = ['small', 'normal', 'large'].includes(data?.buttonSize) ? data.buttonSize : 'normal'
}
export function loadStyleKit() {
  applyStyleKit(projectStyleKit)
}
export async function migrateLegacyStyleKit() {
  if (!import.meta.env.DEV) return
  try {
    const response = await fetch('/__local-style-kit', { cache: 'no-store' })
    if (!response.ok || !(await response.json()).legacyMigrationPending) return
    const legacy = JSON.parse(localStorage.getItem(LEGACY_STYLE_KIT_KEY) || 'null')
    if (!legacy?.colors?.length) return
    const saved = await fetch('/__local-style-kit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...legacy, migrate: true }) })
    if (saved.ok) applyStyleKit(legacy)
  } catch { /* Leave the project configuration untouched if migration is unavailable. */ }
}
