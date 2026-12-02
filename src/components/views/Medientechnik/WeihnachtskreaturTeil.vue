<script setup>
const puppetDelay = `-${(document.timeline.currentTime || 0) % 3600}ms`
defineProps({ part: { type: String, required: true }, character: { type: Number, required: true } })
</script>
<template>
  <svg v-if="part === 'kopf'" viewBox="0 0 720 265.2" class="figure-part" :style="{ '--puppet-delay': puppetDelay }" aria-hidden="true">
    <g transform="translate(54 0) scale(.85)">
    <g v-if="character === 0">
      <!-- Krokodil: Mütze, Schnauze und unabhängig bewegte Pupillen -->
      <path d="M275 105 L352 4 L427 105 Z" fill="#b9433f" /><circle cx="352" cy="15" r="24" fill="#f8f1e7" /><rect x="263" y="102" width="177" height="39" rx="3" fill="#f8f1e7" />
      <path d="M245 190 L269 168 H590 V292 H245 Z" fill="#498569" /><circle cx="325" cy="170" r="36" fill="#fffaf1" /><circle cx="396" cy="170" r="36" fill="#fffaf1" />
      <circle class="croc-eye" cx="334" cy="170" r="14" fill="#111" /><circle class="croc-eye" cx="405" cy="170" r="14" fill="#111" /><circle cx="535" cy="203" r="12" fill="#222" /><circle cx="575" cy="203" r="12" fill="#222" />
      <path d="M400 239 L427 282 L454 239 Z M465 239 L492 282 L519 239 Z M530 239 L557 282 L584 239 Z" fill="#fffaf1" />
    </g>
    <g v-else-if="character === 1">
      <!-- Fantasiewesen: Stern, Mütze, Ohren und lächelndes Gesicht -->
      <path class="star-spark" d="M360 8 L374 40 L409 42 L383 64 L390 99 L360 80 L330 99 L337 64 L311 42 L346 40 Z" fill="#e5bd60" />
      <path d="M278 135 Q360 27 442 135 Z" fill="#cd7291" /><path d="M252 156 L169 142 L219 239 L255 239 M468 156 L551 142 L501 239 L465 239" fill="#a7b88c" /><path d="M251 132 H469 V213 Q469 305 360 310 Q251 305 251 213 Z" fill="#a7b88c" />
      <rect x="292" y="159" width="56" height="20" fill="#5b3922" /><rect x="372" y="159" width="56" height="20" fill="#5b3922" /><g class="fairy-blink"><circle cx="326" cy="199" r="12" /><circle cx="394" cy="199" r="12" /></g><circle cx="360" cy="228" r="25" fill="#b9433f" /><path d="M310 236 L295 274 H328 Z M410 236 L392 274 H425 Z" fill="#fffaf1" /><path d="M326 280 H394" stroke="#718f4d" stroke-width="10" />

    </g>
    <g v-else>
      <!-- Affe: große Ohren, Mütze und blinzelnde Augen -->
      <path d="M264 119 L375 18 L458 71 L431 68 L446 113 Z" fill="#98a65a" /><circle cx="460" cy="100" r="25" fill="#f8f1e7" /><rect x="252" y="112" width="210" height="38" fill="#f8f1e7" />
      <circle cx="242" cy="202" r="44" fill="#886148" /><circle cx="476" cy="202" r="44" fill="#886148" /><path d="M270 151 Q360 118 449 151 Q486 183 469 247 Q451 310 360 314 Q269 310 251 247 Q235 184 270 151 Z" fill="#886148" />
      <path d="M360 186 C337 152 288 160 286 203 C285 226 298 238 311 243 C291 261 303 297 330 302 Q360 318 390 302 C417 297 429 261 409 243 C422 238 435 226 434 203 C432 160 383 152 360 186 Z" fill="#f3ddc8" />
      <g class="monkey-blink"><circle cx="331" cy="211" r="11" fill="#111" /><circle cx="389" cy="211" r="11" fill="#111" /></g><circle cx="350" cy="237" r="7" fill="#886148" /><circle cx="369" cy="237" r="7" fill="#886148" /><path d="M330 260 Q360 291 390 260" fill="none" stroke="#654638" stroke-width="7" stroke-linecap="round" />

    </g>
    </g>
  </svg>
  <svg v-else-if="part === 'koerper'" viewBox="0 0 720 180" class="figure-part" :style="{ '--puppet-delay': puppetDelay }" aria-hidden="true">
    <g v-if="character === 0">
      <path d="M262.25 0 H436.5 L493 180 H227 Z" fill="#b9433f" /><rect x="245" y="50" width="230" height="41" fill="#353535" /><rect x="330" y="38" width="60" height="62" fill="#e5bd60" /><rect x="345" y="52" width="30" height="34" fill="#333" />

      <path d="M235 118 L189 83 L189 121 L155 96 L155 150 H235 Z" fill="#498569" />
    </g>
    <g v-else-if="character === 1">
      <path d="M280 8 Q218 -20 202 20 Q195 48 226 62 Q194 86 220 119 L258 133 M440 8 Q502 -20 518 20 Q525 48 494 62 Q526 86 500 119 L462 133" fill="#edc3cb" /><path d="M267.35 0 H452.65 L475 180 H245 Z" fill="#cd7291" />
    </g>
    <g v-else>
      <path d="M266 0 H454 L478 180 H242 Z" fill="#98a65a" /><path d="M266 0 H454 L420 35 L397 24 L380 46 L360 24 L340 46 L323 24 L300 35 Z" fill="#75864b" />
      <path class="monkey-tail" d="M478 115 C590 145 604 35 551 21 C522 14 505 31 505 50" fill="none" stroke="#886148" stroke-width="25" stroke-linecap="round" />
    </g>
    <!-- Beide Arme hängen an Schulter- und Ellbogengelenken. -->
    <g v-for="(side, index) in [-1, 1]" :key="side" :class="['arm', index ? 'arm-right' : 'arm-left']">
      <path :d="index ? 'M450 30 L493 80' : 'M270 30 L227 80'" fill="none" :stroke="character === 0 ? '#b9433f' : character === 1 ? '#a7b88c' : '#98a65a'" stroke-width="50" stroke-linecap="round" />
      <g :class="['forearm', index ? 'forearm-right' : 'forearm-left']">
        <path :d="index ? 'M493 80 L520 120' : 'M227 80 L200 120'" fill="none" :stroke="character === 0 ? '#b9433f' : character === 1 ? '#a7b88c' : '#98a65a'" stroke-width="46" stroke-linecap="round" />
        <circle :cx="index ? 520 : 200" cy="120" r="24" :fill="character === 0 ? '#498569' : character === 1 ? '#a7b88c' : '#886148'" />
      </g>
    </g>
  </svg>
  <svg v-else viewBox="0 0 720 195" class="figure-part figure-legs" :style="{ '--puppet-delay': puppetDelay }" aria-hidden="true">
    <g v-for="(side, index) in [-1, 1]" :key="side" :class="['leg', index ? 'leg-right' : 'leg-left']">
      <!-- Oberschenkel und Unterschenkel bewegen sich um Hüfte und Knie. -->
      <g v-if="character === 0">
        <rect :x="index ? 384 : 280" y="0" width="56" height="88" rx="8" fill="#498569" />
        <rect :x="index ? 375 : 271" y="0" width="74" height="24" rx="8" fill="#f8f1e7" />
        <g :class="['shin', index ? 'shin-right' : 'shin-left']">
          <rect :x="index ? 384 : 280" y="75" width="56" height="83" rx="8" fill="#498569" />
          <path :d="index ? 'M384 145 H445 Q470 145 470 163 Q470 176 455 176 H384 Z' : 'M280 145 H336 V176 H265 Q250 176 250 163 Q250 145 280 145 Z'" fill="#326451" />
          <path :d="index ? 'M420 163 l9 12 l9 -12 m3 0 l9 12 l9 -12' : 'M258 163 l9 12 l9 -12 m3 0 l9 12 l9 -12'" fill="#fffaf1" />
        </g>
      </g>
      <g v-else-if="character === 1">
        <rect :x="index ? 382 : 282" y="0" width="56" height="88" rx="8" fill="#a7b88c" />
        <path :d="index ? 'M382 28 H438 M382 55 H438' : 'M282 28 H338 M282 55 H338'" stroke="#dbe4c8" stroke-width="9" />
        <g :class="['shin', index ? 'shin-right' : 'shin-left']">
          <rect :x="index ? 382 : 282" y="75" width="56" height="83" rx="8" fill="#a7b88c" />
          <path :d="index ? 'M382 105 H438 M382 132 H438' : 'M282 105 H338 M282 132 H338'" stroke="#dbe4c8" stroke-width="9" />
          <path :d="index ? 'M382 145 H438 Q455 164 473 164 Q471 178 460 178 H382 Z' : 'M282 145 H338 V178 H260 Q249 178 247 164 Q265 164 282 145 Z'" fill="#cd7291" />
          <circle :cx="index ? 462 : 258" cy="166" r="7" fill="#e5bd60" />
        </g>
      </g>
      <g v-else>
        <rect :x="index ? 380 : 284" y="0" width="55" height="88" rx="8" fill="#886148" />
        <g :class="['shin', index ? 'shin-right' : 'shin-left']">
          <rect :x="index ? 380 : 284" y="75" width="55" height="83" rx="8" fill="#886148" />
          <path :d="index ? 'M380 145 H435 Q470 145 470 163 Q470 176 455 176 H380 Z' : 'M284 145 H339 V176 H265 Q250 176 250 163 Q250 145 284 145 Z'" fill="#654638" />
          <ellipse :cx="index ? 435 : 285" cy="165" rx="24" ry="8" fill="#bc9576" />
          <circle v-for="offset in [-11, 0, 11]" :key="offset" :cx="(index ? 435 : 285) + offset" cy="154" r="5" fill="#f3ddc8" />
        </g>
      </g>
    </g>
  </svg>
</template>
<style scoped>
.figure-part { display: block; width: 100%; height: 100%; overflow: hidden; }
.figure-legs { overflow: visible; }
.croc-eye { animation: eye-roll 3.4s ease-in-out infinite; }
.croc-hand { transform-box: fill-box; transform-origin: 50% 15%; animation: wave 1.8s ease-in-out infinite; }.left-hand { animation-direction: reverse; }.right-hand { animation-delay: -.3s; }
.monkey-blink,.fairy-blink { transform-box: fill-box; transform-origin: center; animation: blink 4s infinite; }.fairy-blink { animation-delay: 1.2s; }
.star-spark { transform-box: fill-box; transform-origin: center; animation: sparkle 2.4s ease-in-out infinite; }.fairy-wand { transform-box: fill-box; transform-origin: 50% 100%; animation: wave 2.4s ease-in-out infinite; }.monkey-tail { transform-box: fill-box; transform-origin: left bottom; animation: tail 2.6s ease-in-out infinite; }.arm, .forearm, .leg, .shin { transform-box: view-box; animation-duration: 1.8s; animation-delay: var(--puppet-delay, 0s); animation-timing-function: cubic-bezier(.45,0,.55,1); animation-iteration-count: infinite; animation-direction: alternate; }
.arm-left { transform-origin: 270px 30px; animation-name: arm-left-swing; }.arm-right { transform-origin: 450px 30px; animation-name: arm-right-swing; }
.forearm-left { transform-origin: 227px 80px; animation-name: elbow-left-swing; }.forearm-right { transform-origin: 493px 80px; animation-name: elbow-right-swing; }
.leg-left { transform-origin: 310px 0; animation-name: leg-left-swing; }.leg-right { transform-origin: 410px 0; animation-name: leg-right-swing; }
.shin-left { transform-origin: 310px 78px; animation-name: knee-left-swing; }.shin-right { transform-origin: 410px 78px; animation-name: knee-right-swing; }
@keyframes eye-roll { 0%, 15%, 85%, 100% { transform: translate(0,0); } 35% { transform: translate(-8px,-5px); } 60% { transform: translate(6px,4px); } }
@keyframes wave { 0%,100% { transform: rotate(-12deg); } 50% { transform: rotate(20deg); } }
@keyframes blink { 0%, 42%, 46%, 100% { transform: scaleY(1); } 44% { transform: scaleY(.07); } }
@keyframes sparkle { 0%,100% { transform: scale(.9) rotate(-8deg); } 50% { transform: scale(1.12) rotate(8deg); } }
@keyframes tail { 0%,100% { transform: rotate(-8deg); } 50% { transform: rotate(10deg); } }
@keyframes arm-left-swing { from { transform: rotate(0deg); } to { transform: rotate(38deg); } }
@keyframes arm-right-swing { from { transform: rotate(0deg); } to { transform: rotate(-38deg); } }
@keyframes elbow-left-swing { from { transform: rotate(0deg); } to { transform: rotate(20deg); } }
@keyframes elbow-right-swing { from { transform: rotate(0deg); } to { transform: rotate(-20deg); } }
@keyframes leg-left-swing { from { transform: rotate(0deg); } to { transform: rotate(55deg); } }
@keyframes leg-right-swing { from { transform: rotate(0deg); } to { transform: rotate(-55deg); } }
@keyframes knee-left-swing { from { transform: rotate(0deg); } to { transform: rotate(-35deg); } }
@keyframes knee-right-swing { from { transform: rotate(0deg); } to { transform: rotate(35deg); } }
@media (prefers-reduced-motion: reduce) { .croc-eye,.croc-hand,.monkey-blink,.fairy-blink,.star-spark,.fairy-wand,.monkey-tail,.arm,.forearm,.leg,.shin { animation: none; } }
</style>
