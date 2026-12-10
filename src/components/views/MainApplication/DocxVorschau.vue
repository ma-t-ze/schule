<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
const props = defineProps({ src: { type: String, required: true }, title: { type: String, required: true } })
const html = ref('')
const error = ref('')
const styles = `<style>
body{margin:0;padding:32px 40px;font:15px/1.5 Jost,Arial,sans-serif;color:#262626;background:#fff}
h1,h2,h3,h4{line-height:1.25;margin:1.2em 0 .5em}p{margin:.4em 0}
table{border-collapse:collapse;width:100%;margin:.8em 0}td,th{border:1px solid #bbb;padding:3px 5px;vertical-align:top;font-size:13px}
img{max-width:100%;height:auto}
</style>`
let lastSignature = ''
let timer
async function load(silent = false) {
  if (!silent) { html.value = ''; error.value = '' }
  try {
    const response = await fetch(props.src, { credentials: 'include', cache: 'no-store' })
    if (!response.ok) throw new Error()
    const buffer = await response.arrayBuffer()
    const signature = `${buffer.byteLength}:${new Uint8Array(buffer).reduce((sum, byte, i) => (sum + byte * (i % 251 + 1)) % 1000000007, 0)}`
    if (silent && signature === lastSignature) return
    lastSignature = signature
    const module = await import('mammoth/mammoth.browser.js')
    const result = await (module.default || module).convertToHtml({ arrayBuffer: buffer })
    html.value = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">${styles}</head><body>${result.value}</body></html>`
  } catch { if (!silent) error.value = 'Die Word-Datei konnte nicht angezeigt werden.' }
}
watch(() => props.src, src => {
  clearInterval(timer); lastSignature = ''
  load()
  // Lokale Entwürfe werden gemeinsam bearbeitet: Änderungen erscheinen ohne erneutes Öffnen.
  if (import.meta.env.DEV && (src.startsWith('/local-entwuerfe/') || src.startsWith('/__local-draft/'))) timer = setInterval(() => load(true), 2000)
}, { immediate: true })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <p class="docx-note">Vereinfachte Vorschau · Layout, Kopf- und Fußzeilen können vom Original abweichen.<template v-if="(src.startsWith('/local-entwuerfe/') || src.startsWith('/__local-draft/'))"> · Aktualisiert sich automatisch.</template></p>
  <p v-if="error" class="docx-error" role="alert">{{ error }}</p>
  <p v-else-if="!html" class="docx-note">Wird geladen …</p>
  <iframe v-else :srcdoc="html" sandbox="" :title="`Vorschau: ${title}`" class="docx-preview" />
</template>

<style scoped>
.docx-preview { display: block; width: 100%; height: 80vh; min-height: 480px; border: 1px solid #e2e5df; border-radius: 4px; background: white; }
.docx-note { font-size: 13px; color: #647168; margin: 0 0 8px; }
.docx-error { color: #b42318; }
</style>
