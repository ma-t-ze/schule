<script setup>
// Eigenständige Seite für die Beobachter-Ansicht (Person, Quader, Augenhöhe), damit sie im
// Unterrichtsbaukasten unter „Interaktiv“ im Vorschaurahmen (iframe) gezeigt werden kann.
// Auf der Seite „Räumliche Darstellung“ steuert die Hauptszene die Werte, hier eigene Regler.
import { computed, ref } from 'vue'
import PerspektiveBeobachter from './PerspektiveBeobachter.vue'

const distance = ref(6)
const eyeX = ref(0)
const eyeY = ref(0)
const cubeY = ref(0)
const format = value => value.toFixed(1).replace('.', ',')
const front = computed(() => distance.value - 1)
const back = computed(() => distance.value + 1)
function reset() { distance.value = 6; eyeX.value = 0; eyeY.value = 0; cubeY.value = 0 }
</script>
<template>
  <main class="beobachter-demo">
    <p class="eyebrow">BETRACHTER UND OBJEKT</p>
    <h1>Wo steht die Person?</h1>
    <p class="intro">Die Person schaut auf einen Quader. Die gestrichelte Linie ist ihre Augenhöhe. Das ist der Horizont.</p>
    <PerspektiveBeobachter :distance="distance" :eye-x="eyeX" :eye-y="eyeY" :cube-y="cubeY" :size="800" class="scene" />
    <div class="controls">
      <label><span class="row">Abstand zum Quader <strong>{{ format(front) }} m</strong></span><input v-model.number="distance" type="range" min="2.4" max="12" step="0.1" /></label>
      <label><span class="row">Person nach links oder rechts <strong>{{ format(eyeX) }} m</strong></span><input v-model.number="eyeX" type="range" min="-3" max="3" step="0.1" /></label>
      <label><span class="row">Augenhöhe <strong>{{ format(eyeY) }} m</strong></span><input v-model.number="eyeY" type="range" min="-1.5" max="2.5" step="0.1" /></label>
      <label><span class="row">Quader nach oben oder unten <strong>{{ format(cubeY) }} m</strong></span><input v-model.number="cubeY" type="range" min="-4" max="4" step="0.1" /></label>
      <button type="button" @click="reset">Zurücksetzen</button>
    </div>
    <div class="calculation">
      <strong>Verkürzung</strong>
      <p>Abstand zur Vorderseite: {{ format(front) }} m<br />Abstand zur Rückseite: {{ format(front) }} m + 2 m = {{ format(back) }} m<br />Verhältnis: {{ format(front) }} ÷ {{ format(back) }} ≈ <strong>{{ Math.round(front / back * 100) }} %</strong></p>
      <p>Die Rückseite erscheint so viel kleiner als die Vorderseite. Gehe näher heran: Die Verkürzung wird stärker.</p>
    </div>
  </main>
</template>
<style scoped>
.beobachter-demo { box-sizing: border-box; min-height: 100vh; padding: 20px; background: var(--school-surface); color: var(--school-text); line-height: 1.5; }
.eyebrow { color: var(--school-primary); font-size: .75rem; letter-spacing: .1em; font-weight: 600; margin: 0; }
h1 { font-size: 1.45rem; font-weight: 500; margin: 6px 0; }
.intro { opacity: .75; margin: 0 0 16px; }
.scene { max-width: 800px; border: 1px solid var(--school-border); }
.controls { display: grid; gap: 10px; max-width: 570px; margin: 18px 0; }
.controls label { display: grid; gap: 4px; }
.row { display: flex; justify-content: space-between; gap: 12px; }
.controls input { width: 100%; accent-color: var(--school-primary); }
.controls button { justify-self: start; padding: 6px 14px; border: 1px solid var(--school-primary); border-radius: 6px; background: transparent; color: var(--school-primary); font: inherit; cursor: pointer; }
.calculation { padding: 16px; background: color-mix(in srgb, var(--school-primary) 8%, var(--school-surface)); border-left: 4px solid var(--school-primary); }
.calculation p { margin: 8px 0 0; }
</style>
