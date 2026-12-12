<script setup>
// Sparte „Interaktiv“: Link und Vorschau zu interaktiven Demos.
// Demo: Ein Start-up vertreibt marokkanische Fliesen in Europa (Intro-Animation der Homepage).
import { ref } from 'vue'
import Panel from 'primevue/panel'
import Button from 'primevue/button'
const demoPath = '/material/unterrichtsbaukasten/interaktiv/marrakesch-fliesen.html'
const demoUrl = new URL(demoPath, window.location.origin).toString()
const demoKey = ref(0)
const copied = ref(false)
async function copyDemoLink() {
  try { await navigator.clipboard.writeText(demoUrl); copied.value = true; setTimeout(() => { copied.value = false }, 2000) } catch { copied.value = false }
}
</script>

<template>
  <Panel header="Interaktiv" toggleable style="margin-top: 24px">
    <p class="help">Demo: Ein Start-up verkauft marokkanische Fliesen in Europa. Beim Öffnen der Homepage blendet der Schriftzug „MARRAKECH FORMS“ ein. Dann baut sich ein Raster aus weißen Linien auf, und Fliese für Fliese fahren von außen nach innen die Formen ein – Rot, Blau und Grün jeweils gleichzeitig. Zum Schluss erscheint der Untertitel „FLIESEN IN MAROKKANISCHER TRADITION“.</p>
    <div class="interactive-links">
      <a :href="demoUrl" target="_blank" rel="noopener noreferrer">Demo öffnen ↗</a>
      <input class="demo-link" :value="demoUrl" readonly aria-label="Link zur Demo" @focus="$event.target.select()" />
      <Button :label="copied ? 'Kopiert ✓' : 'Link kopieren'" size="small" outlined @click="copyDemoLink" />
      <Button label="Neu abspielen" size="small" text @click="demoKey++" />
    </div>
    <div class="demo-frame">
      <iframe :key="demoKey" :src="demoPath" title="Demo: Fliesenmuster, Intro-Animation" loading="lazy" />
    </div>
  </Panel>
</template>

<style scoped>
.help { margin: 0; color: #526166; }
.interactive-links { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 12px; }
.demo-link { flex: 1 1 260px; min-width: 0; padding: 6px 10px; border: 1px solid #c9d3cb; border-radius: 6px; font: inherit; font-size: 14px; color: #33433a; background: #f7f9f7; }
.demo-frame { width: min(100%, 820px); aspect-ratio: 16 / 9; margin-top: 16px; border: 1px solid #dce3dd; border-radius: 6px; overflow: hidden; }
.demo-frame iframe { display: block; width: 100%; height: 100%; border: 0; }
</style>
