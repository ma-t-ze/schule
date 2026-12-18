<script setup>
// Version 4 (Querformat 5:2: links der Text, rechts die Animation): Eigenständige Seite für das animierte Weihnachtsplakat, damit es im Unterrichtsbaukasten
// unter „Interaktiv“ im Vorschaurahmen (iframe) gezeigt werden kann.
// Mit ?film in der Adresse: Filmmodus mit Countdown und Zähler rechts neben dem Plakat (für eine Bildschirmaufnahme)
import WeihnachtsbuchPoster from './WeihnachtsbuchPosterV4.vue'
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRoute } from 'vue-router'
const film = 'film' in useRoute().query
const posterRef = ref(null)
const status = ref(null)
const countdown = ref(0)
const startedAt = ref(0)
const now = ref(0)
const ended = ref(false)
const phases = { bereit: 'bereit', ganz: 'ganze Figur', mischt: 'mischt …', mischung: 'Mischung' }
const COUNTDOWN = 5
let frame = 0
let countdownTimer
function onStatus(next) {
  // Ende: der Durchlauf ist wieder bei Figur 1 angekommen
  if (startedAt.value && performance.now() - startedAt.value > 1000 && next.phase === 'ganz' && next.figure === 1) ended.value = true
  status.value = next
  if (next.phase === 'bereit') {
    countdown.value = COUNTDOWN
    countdownTimer = setInterval(() => {
      countdown.value--
      if (countdown.value > 0) return
      clearInterval(countdownTimer)
      startedAt.value = performance.now()
      posterRef.value?.start()
    }, 1000)
  }
}
const elapsed = computed(() => startedAt.value ? (now.value - startedAt.value) / 1000 : 0)
const totalSeconds = computed(() => status.value ? status.value.total * status.value.cycleMs / 1000 : 0)
const clock = seconds => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(1).padStart(4, '0')}`
const tickClock = () => { now.value = performance.now(); frame = requestAnimationFrame(tickClock) }
// Vue-DevTools-Knopf (nur auf dem Entwicklungsserver) auf dieser Plakatseite ausblenden
onMounted(() => { document.documentElement.classList.add('plakat-ohne-devtools'); if (film) tickClock() })
onBeforeUnmount(() => { document.documentElement.classList.remove('plakat-ohne-devtools'); cancelAnimationFrame(frame); clearInterval(countdownTimer) })
</script>
<template>
  <main class="plakat-demo" :class="{ film }">
    <WeihnachtsbuchPoster ref="posterRef" poster-only :film="film" @status="onStatus" />
    <!-- Filmmodus: Zähler rechts neben dem Plakat (bei einer Aufnahme nur das Plakat auswählen) -->
    <aside v-if="film" class="film-info" :class="{ ended }">
      <template v-if="ended">
        <p class="film-big">ENDE</p>
        <p>Aufnahme jetzt stoppen</p>
        <p class="film-small">{{ clock(elapsed) }} · der Durchlauf beginnt wieder mit Figur 1</p>
      </template>
      <template v-else-if="!status">
        <p class="film-big">lädt …</p>
        <p>Alle Figuren werden vorbereitet</p>
      </template>
      <template v-else-if="!startedAt">
        <p class="film-big">{{ countdown }}</p>
        <p>Aufnahme starten</p>
        <p class="film-small">Durchlauf: {{ status.total }} Figuren · {{ clock(totalSeconds) }}</p>
      </template>
      <template v-else>
        <p class="film-big">{{ status.figure }} / {{ status.total }}</p>
        <p>{{ status.name }}</p>
        <p class="film-phase">{{ phases[status.phase] }}</p>
        <p class="film-small">{{ clock(elapsed) }} / {{ clock(totalSeconds) }}</p>
        <div class="film-bar"><span :style="{ width: `${Math.min(100, elapsed / totalSeconds * 100)}%` }"></span></div>
      </template>
    </aside>
  </main>
</template>
<style scoped>
.plakat-demo { box-sizing: border-box; height: 100vh; padding: 0; display: grid; place-items: center; background: #0d1d2e; overflow: hidden; }
.plakat-demo > :deep(.example) { height: 100%; }
/* Filmmodus: Querformat-Plakat links (72 % der Breite), Zähler rechts daneben im dunklen Bereich */
.plakat-demo.film { place-items: center start; padding-left: 2vw; }
.plakat-demo.film :deep(.poster-section) { justify-content: flex-start; }
.plakat-demo.film :deep(.poster) { width: min(72vw, calc(100vh * 5 / 2)); }
.film-info { position: fixed; top: 50%; left: calc(2vw + min(72vw, 100vh * 5 / 2) + 2vw); transform: translateY(-50%); color: #c9d4dc; font: 18px/1.4 system-ui, sans-serif; min-width: 12em; }
.film-info p { margin: 0 0 .4em; }
.film-big { font-size: 56px; font-weight: 700; line-height: 1; color: #fff; margin-bottom: .3em !important; font-variant-numeric: tabular-nums; }
.film-phase { color: #e5bd60; }
.film-small { font-size: 15px; font-variant-numeric: tabular-nums; }
.film-bar { width: 14em; height: 6px; margin-top: .8em; background: rgba(255, 255, 255, .15); border-radius: 3px; overflow: hidden; }
.film-bar span { display: block; height: 100%; background: #e5bd60; }
.film-info.ended .film-big { color: #ff6b5b; }
</style>
<style>
.plakat-ohne-devtools #__vue-devtools-container__ { display: none !important; }
</style>
