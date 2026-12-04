<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import WeihnachtskreaturTeil from './WeihnachtskreaturTeil.vue'
const poster = ref(null)
const cord = ref(null)
const puppetDelay = `-${(document.timeline.currentTime || 0) % 3600}ms`
const library = ref({ kopf: [], koerper: [], beine: [] })
const picks = ref({ kopf: 0, koerper: 0, beine: 0 })
const automatic = ref(true)
const movements = ref({ kopf: 'wackeln', koerper: 'pulsieren', beine: 'schweben' })
const labels = { kopf: 'Kopf', koerper: 'Körper', beine: 'Beine' }
const artists = [['Mila', 'Winter'], ['Jona', 'Stern'], ['Nika', 'Frost']]
const pieces = computed(() => Object.keys(labels).map(key => {
  const uploaded = library.value[key]
  return { key, label: labels[key], uploaded: uploaded.length > 0, url: uploaded[picks.value[key] % Math.max(uploaded.length, 1)]?.url || '', animated: uploaded[picks.value[key] % Math.max(uploaded.length, 1)]?.animated || false, position: picks.value[key] }
}))
let timer
let reducedMotion = false
function randomize() {
  const next = {}
  for (const key of Object.keys(labels)) {
    const count = library.value[key].length || 3
    next[key] = count > 1 ? (picks.value[key] + 1 + Math.floor(Math.random() * (count - 1))) % count : 0
  }
  picks.value = next
}
function addFiles(key, event) {
  const files = [...event.target.files].filter(file => ['image/png', 'image/webp', 'image/gif'].includes(file.type))
  library.value[key] = [...library.value[key], ...files.map(file => ({ name: file.name, url: URL.createObjectURL(file), animated: file.type === 'image/gif' }))]
  if (files.length) picks.value = { ...picks.value, [key]: 0 }
  event.target.value = ''
}
function resetFiles() {
  for (const list of Object.values(library.value)) for (const item of list) URL.revokeObjectURL(item.url)
  library.value = { kopf: [], koerper: [], beine: [] }
  picks.value = { kopf: 0, koerper: 0, beine: 0 }
}
async function fullscreen() {
  if (document.fullscreenElement === poster.value) await document.exitFullscreen()
  else if (poster.value?.requestFullscreen) await poster.value.requestFullscreen()
}
onMounted(() => { requestAnimationFrame(() => { cord.value?.getAnimations().filter(animation => animation.animationName?.startsWith('pull-cord')).forEach(animation => { animation.startTime = 0 }) }); reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (reducedMotion) automatic.value = false; timer = setInterval(() => { if (automatic.value) randomize() }, 6000) })
onBeforeUnmount(() => { clearInterval(timer); resetFiles() })
</script>
<template>
  <div class="example">
    <div class="example-layout">
      <div class="figure-gallery-section">
        <h3>Schritt 1 – Figur aus einfachen geometrischen Formen entwerfen, zunächst zeichnerisch und anschließend in Figma umsetzen.</h3>
      <div class="figure-gallery" aria-label="Die drei Weihnachtskreaturen">
        <div v-for="(name, index) in ['Krokodil', 'Fee', 'Affe']" :key="name" class="gallery-figure" role="img" :aria-label="name">
          <WeihnachtskreaturTeil v-for="part in ['kopf', 'koerper', 'beine']" :key="part" :part="part" :character="index" />
        </div>
      </div>
        <h3 class="animation-heading">Schritt 2 – Figur animieren.</h3>
        <div class="figure-gallery figure-gallery-animated" aria-label="Die drei animierten Weihnachtskreaturen">
          <div v-for="(name, index) in ['Krokodil', 'Fee', 'Affe']" :key="name" class="gallery-figure" role="img" :aria-label="`Animiertes ${name}`">
            <WeihnachtskreaturTeil v-for="part in ['kopf', 'koerper', 'beine']" :key="part" :part="part" :character="index" />
          </div>
        </div>
      </div>
    <div class="poster-section">
      <h3>Schritt 3 – Wir machen daraus ein animiertes Mix-and-Match Plakat und stellen es neben der Haupttreppe auf einem großen Bildschirm aus.</h3>
    <div ref="poster" class="poster" aria-label="Beispiel für das animierte Mix-and-Match-Weihnachtsbuch">
      <div class="poster-inner"><h2><span class="poster-title-first">Have a Weird</span><br><span>Christmas!</span></h2>
        <div class="creature" role="img" :aria-label="`Gemischte Weihnachtskreatur aus Kopf, Körper und Beinen`">
          <div v-for="piece in pieces" :key="piece.key" class="piece" :class="piece.key">
            <Transition :name="piece.key === 'koerper' ? 'slide-right' : 'slide-left'">
              <div :key="`${piece.uploaded ? piece.url : 'svg'}-${piece.position}`" class="piece-layer">
                <div v-if="piece.uploaded" class="piece-art" :class="piece.animated ? null : `move-${movements[piece.key]}`" :style="{ backgroundImage: `url('${piece.url}')` }"></div>
                <WeihnachtskreaturTeil v-else :part="piece.key" :character="piece.position" />
                <div class="poster-artist" :aria-label="`Gestaltung ${piece.label}`">{{ artists[piece.position % artists.length][0] }}<br>{{ artists[piece.position % artists.length][1] }}</div>
              </div>
            </Transition>
          </div>
          <div class="puppet-cord" :style="{ '--puppet-delay': puppetDelay }" aria-hidden="true"><span class="cord-line"></span><span ref="cord" class="cord-pull"><span class="cord-end"></span></span></div>
        </div>
        <div class="poster-bottom"><span><strong class="poster-signature">First Moves!</strong><b>BERUFSKOLLEG GRAFIKDESIGN</b><br>ANIMATIONSKLASSE · 2026/27<br>BETREUUNG: M. HECKEL</span></div>
      </div>
    </div>
    </div>
    </div>

  </div>
</template>
<style scoped>
.example { margin: 36px auto; max-width: 900px; }.example-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 290px); gap: 32px; align-items: center; justify-content: center; }.poster-section { width: 100%; }.poster-section h3 { margin: 0 0 24px; text-align: center; font-size: 19px; }.figure-gallery-section { width: 100%; }.figure-gallery-section h3 { margin: 0 0 24px; text-align: center; font-size: 19px; }.figure-gallery-section h3.animation-heading { margin: 24px 0 0; }.figure-gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: center; width: 100%; }.gallery-figure { display: grid; grid-template-rows: 265.2fr 180fr 195fr; width: 100%; aspect-ratio: 720 / 640.2; min-width: 0; }.gallery-figure > * { min-width: 0; min-height: 0; }.figure-gallery:not(.figure-gallery-animated) :deep(*) { animation: none !important; }.figure-gallery-animated { margin-top: 24px; } @media (max-width: 700px) { .example-layout { grid-template-columns: minmax(0, 430px); gap: 24px; }.figure-gallery { max-width: 430px; justify-self: center; } }.poster { width: min(100%, 430px); aspect-ratio: 9/16; margin: auto; overflow: hidden; background: #152b43; color: #f8f1e7; container-type: inline-size; }.poster:fullscreen { width: auto; height: 100vh; max-width: 100vw; aspect-ratio: 9/16; margin: auto; }.poster-inner { height: 100%; box-sizing: border-box; padding: 8%; display: flex; flex-direction: column; }.eyebrow { font-size: clamp(8px,2.4cqw,11px); letter-spacing: .12em; font-weight: 700; margin: 0 0 5%; color: #b92432; }.poster h2 { text-align: left; color: #f8f1e7; font: 400 9.5cqw/1.02 'Permanent', cursive; letter-spacing: -.05em; margin: 0; }.poster h2 span { color: inherit; }.poster h2 .poster-title-first { white-space: nowrap; }.subtitle { font-size: clamp(11px,3.4cqw,15px); margin: 5% 0 7%; line-height: 1.3; }.creature { position: relative; width: 104%; align-self: center; margin: auto 0; aspect-ratio: 720 / 640.2; flex: 0 0 auto; background: transparent; display: grid; grid-template-rows: 265.2fr 180fr 195fr; overflow: visible; }.piece { position: relative; min-width: 0; min-height: 0; overflow: hidden; background: transparent; }.puppet-cord { position: absolute; z-index: 0; width: 16px; height: 75px; top: auto; bottom: -30px; left: 50%; transform: translateX(-50%); pointer-events: none; }.cord-line { position: absolute; left: 7px; top: 0; width: 2px; height: 52px; background: #f8f1e7; }.cord-pull { position: absolute; left: 0; top: 23px; width: 16px; height: 46px; animation: pull-cord 1.8s cubic-bezier(.45,0,.55,1) infinite alternate; }.cord-pull::before { content: ""; position: absolute; left: 7px; top: 0; width: 2px; height: 38px; background: #f8f1e7; }.cord-end { position: absolute; left: 3px; bottom: 0; width: 10px; height: 10px; border-radius: 50%; background: #e5bd60; }.piece { z-index: 1; }.koerper::before, .beine::before { content: ""; position: absolute; z-index: 3; top: 0; left: 0; right: 0; height: 1px; background: #fff; pointer-events: none; }.beine { overflow: visible; }.piece-layer { position: absolute; inset: 0; }.piece-layer > :deep(.figure-part) { transform: scale(.9); transform-origin: center; }.slide-left-enter-active, .slide-left-leave-active, .slide-right-enter-active, .slide-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }.slide-left-enter-from, .slide-right-leave-to { transform: translateX(100%); }.slide-left-leave-to, .slide-right-enter-from { transform: translateX(-100%); }.piece-art { position: absolute; inset: 0; background-repeat: no-repeat; background-size: contain; background-position: center; transform-origin: center; }.move-wackeln { animation: wiggle 2.8s ease-in-out infinite; }.move-schweben { animation: float 2.8s ease-in-out infinite; }.move-pulsieren { animation: pulse 2.8s ease-in-out infinite; }.poster-bottom { margin-top: auto; display: flex; align-items: end; justify-content: space-between; gap: 8px;  font-size: clamp(8px,2.4cqw,11px); line-height: 1.35; font-weight: 400; }.poster-bottom .poster-signature { display: block; margin-bottom: 5px; color: inherit; font: 400 clamp(12px, 4cqw, 19px)/1.2 'Permanent', cursive; }.poster-artist { position: absolute; z-index: 4; right: 0; top: 50%; transform: translateY(-50%); text-align: right; font-size: clamp(8px, 2.6cqw, 12px); line-height: 1.4; color: #f8f1e7; }.kopf .poster-artist, .beine .poster-artist { left: 0; right: auto; text-align: left; }.artist-row { position: relative; width: 14cqw; height: 2.8em; overflow: hidden; white-space: nowrap; }.artist-row span { position: absolute; inset: 0; display: block; }.artist-left-enter-active, .artist-left-leave-active, .artist-right-enter-active, .artist-right-leave-active { transition: transform .75s cubic-bezier(.65, 0, .35, 1); }.artist-left-enter-from, .artist-right-leave-to { transform: translateX(100%); }.artist-left-leave-to, .artist-right-enter-from { transform: translateX(-100%); }.poster-bottom b { font-weight: 800; }.poster-bottom strong small { display: block; font-size: .45em; letter-spacing: .08em; } .poster-bottom strong { color: #c62837; font-size: clamp(18px,5cqw,25px); white-space: nowrap; }.controls { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }.controls button,.upload button,.upload-file { border: 1px solid #b6c8b7; border-radius: 6px; background: white; color: #20553a; padding: 9px 12px; font: inherit; cursor: pointer; }.caption { font-size: 14px; color: #526166; }.upload { margin-top: 20px; border: 1px solid #d5e0d5; border-radius: 8px; padding: 14px; }.upload summary { cursor: pointer; font-weight: 600; }.upload-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin: 12px 0; }.upload-row span { font-size: 13px; }.upload-row select { padding: 6px; font: inherit; }.upload-file input { position: absolute; width: 1px; height: 1px; opacity: 0; }.upload-file:focus-within { outline: 2px solid #20553a; }.upload p { line-height: 1.5; }.piece-art { transition: background-position .2s ease; }
@keyframes pull-cord { from { transform: translateY(0); } to { transform: translateY(20px); } } @keyframes wiggle { 0%,100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } } @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } } @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.035); } } @media (prefers-reduced-motion: reduce) { .artist-left-enter-active, .artist-left-leave-active, .artist-right-enter-active, .artist-right-leave-active { transition: none; } .cord-pull { animation: none; } .piece-art { animation: none; transition: none; } .slide-left-enter-active, .slide-left-leave-active, .slide-right-enter-active, .slide-right-leave-active { transition: none; } }
</style>
