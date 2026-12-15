<script setup>
import { onMounted, ref } from 'vue'
import WeihnachtsFigur5 from './WeihnachtsFigur5.vue'
const figure = ref(null)
onMounted(() => requestAnimationFrame(() => {
  figure.value?.getAnimations({ subtree: true }).filter(animation => /^(arm|elbow|leg|knee)-/.test(animation.animationName)).forEach(animation => { animation.startTime = 0 })
}))
const puppetDelay = `-${(document.timeline.currentTime || 0) % 3600}ms`
defineProps({ part: { type: String, required: true }, character: { type: Number, required: true } })
</script>
<template>
  <svg ref="figure" v-if="part === 'kopf'" viewBox="0 0 720 265.2" preserveAspectRatio="xMidYMax meet" class="figure-part" :style="{ '--puppet-delay': puppetDelay }" aria-hidden="true">
    <g v-if="character === 0">
      <!-- Vierte Figur (eigene Figma-Gestaltung): wackelnde Mütze und blinzelnde Augen -->
      <path d="M444.537 216C442.704 226 444.537 244.6 466.537 239" stroke-width="5" stroke="#421D0B" fill="none" />
      <path d="M443.483 216.618C446.206 226.413 455.986 242.34 473.324 227.686" stroke-width="5" stroke="#421D0B" fill="none" />
      <path d="M438.537 223C436.704 233 438.537 251.6 460.537 246" stroke-width="5" stroke="#421D0B" fill="none" />
      <path d="M437.483 223.618C440.206 233.413 449.986 249.34 467.324 234.686" stroke-width="5" stroke="#421D0B" fill="none" />
      <path d="M280.475 216C282.265 225.988 280.475 244.564 259 238.971" stroke-width="5" stroke="#421D0B" fill="none" />
      <path d="M281.653 216.618L284.048 217.31C282.65 222.447 279.373 229.543 273.833 233.399C270.982 235.383 267.517 236.513 263.513 236.014C259.557 235.521 255.331 233.471 250.841 229.594L252.441 227.686L254.04 225.778C258.037 229.228 261.373 230.683 264.069 231.019C266.717 231.349 268.994 230.632 270.992 229.241C275.148 226.348 277.991 220.583 279.259 215.925L281.653 216.618Z" fill="#421D0B" />
      <path d="M286.475 223C288.265 232.988 286.475 251.564 265 245.971" stroke-width="5" stroke="#421D0B" fill="none" />
      <ellipse cx="361.5" cy="166.5" rx="107.5" ry="98.5" fill="#421D0B" />
      <path d="M289.527 230.618L291.921 231.31C290.523 236.447 287.247 243.543 281.706 247.399C278.856 249.383 275.391 250.513 271.386 250.014C267.43 249.521 263.205 247.471 258.715 243.594L260.314 241.686L261.914 239.778C265.91 243.228 269.246 244.683 271.943 245.019C274.591 245.349 276.868 244.632 278.866 243.241C283.022 240.348 285.865 234.583 287.132 229.925L289.527 230.618Z" fill="#421D0B" />
      <ellipse cx="260.5" cy="180.5" rx="17.5" ry="19.5" fill="#7D4D3D" /><ellipse cx="456.5" cy="180.5" rx="17.5" ry="19.5" fill="#7D4D3D" />
      <path d="M459 170V188.5C459.167 182.833 460.3 172.5 463.5 176.5C466.7 180.5 465.833 186.167 465 188.5M260 170V188.5C259.84 182.833 258.752 172.5 255.681 176.5C252.609 180.5 253.441 186.167 254.241 188.5" stroke="#6B3232" fill="none" />
      <path d="M267.7 113.4H453V182.25C453 234.383 422.117 261.867 360.35 264.7C298.583 261.867 267.7 234.383 267.7 182.25V113.4Z" fill="#895A4A" />
      <path d="M363.734 123C352.6 131.377 356.419 143.61 361.058 146.435C361.058 146.435 375.511 148.928 381.399 146.435C387.287 143.942 386.752 134.468 384.075 129.482C381.399 124.496 376.919 120.841 367.481 129.482C365.068 135.007 365.439 137.397 373.905 138.457M265.242 138.457C258.461 152.419 253.251 195.691 271.665 192.5C290.079 189.309 285.886 181.5 283.5 173.5C280.824 164.525 262.718 169.021 267 176.5" stroke-width="5" stroke="#421D0B" fill="none" />
      <path d="M433.5 119C426 122.667 429.6 135.7 442 144.5C454.4 153.3 458.833 145.833 461 138.5C457.5 134.833 445.6 124.2 442 133" stroke-width="5" stroke="#421D0B" fill="none" />
      <path d="M287.906 116C295.79 119.606 292.006 132.423 278.972 141.077C265.938 149.732 261.277 142.389 259 135.177C262.679 131.571 275.188 121.114 278.972 129.768" stroke-width="5" stroke="#421D0B" fill="none" />
      <g class="figur4-hat">
        <path d="M249.313 114.811L469.306 113.041L469.459 132.113L249.466 133.883L249.313 114.811Z" fill="#EDD7D7" />
        <path d="M259.694 115.288C325.289 13.0334 391.702 12.4991 458.933 113.685L259.694 115.288Z" fill="#B9433F" />
        <ellipse cx="361.808" cy="37.6103" rx="19.717" ry="19.6341" transform="rotate(-0.460965 361.808 37.6103)" fill="#EDD7D7" />
      </g>
      <g class="figur4-blink">
        <path d="M301.2 187.4C306.833 187.4 311.4 182.833 311.4 177.2C311.4 171.567 306.833 167 301.2 167C295.567 167 291 171.567 291 177.2C291 182.833 295.567 187.4 301.2 187.4Z" fill="black" />
        <line x1="287.257" y1="170.571" x2="297.257" y2="176.571" stroke="black" /><line x1="291.257" y1="166.571" x2="301.257" y2="172.571" stroke="black" />
        <line x1="428.797" y1="171.543" x2="437.797" y2="167.543" stroke="black" /><line x1="430.797" y1="175.543" x2="439.797" y2="171.543" stroke="black" />
        <path d="M424.986 187.37C430.603 186.936 434.804 182.031 434.37 176.414C433.936 170.797 429.031 166.596 423.414 167.03C417.797 167.464 413.596 172.369 414.03 177.986C414.464 183.603 419.369 187.804 424.986 187.37Z" fill="black" />
      </g>
      <ellipse cx="362" cy="238" rx="17" ry="9" fill="#B9433F" />
      <path d="M391.933 223.933L398.933 233.433" stroke="black" />
      <path d="M328.774 231.83C355.851 243.221 370.375 243.34 394.674 228.186" stroke-width="3" stroke="black" fill="none" />
      <path d="M423.988 220C422.488 221.5 420.388 225.5 423.988 229.5" stroke-width="2" stroke="#7B3B30" fill="none" />
      <path d="M400 203H447" stroke-width="30" stroke="#895A4A" />
      <path d="M416.25 180.623C422.198 166.805 429.666 173.721 432.656 178.907" stroke-width="5" stroke="black" fill="none" />
      <ellipse cx="429.5" cy="202" rx="19.5" ry="14" fill="#894A4A" /><ellipse cx="291.5" cy="203" rx="19.5" ry="14" fill="#894A4A" />
      <ellipse cx="362" cy="192" rx="24" ry="14" fill="#894A4A" fill-opacity="0.48" />
      <circle cx="334" cy="161" r="2" fill="black" /><circle cx="289" cy="191" r="2" fill="black" />
      <ellipse cx="422.41" cy="150.78" rx="21" ry="5.5" fill="#421D0B" /><ellipse cx="299" cy="155.5" rx="21" ry="5.5" fill="#421D0B" />
      <circle cx="261" cy="202" r="7" fill="#E5BD60" /><circle cx="460" cy="201" r="7" fill="#E5BD60" />
      <path d="M362 214C372.493 214 381 209.523 381 204C381 198.477 372.493 194 362 194C351.507 194 343 198.477 343 204C343 209.523 351.507 214 362 214Z" fill="#7B3B30" />
    </g>
    <WeihnachtsFigur5 v-else part="kopf" />
  </svg>
  <svg ref="figure" v-else-if="part === 'koerper'" viewBox="0 0 720 180" class="figure-part" :style="{ '--puppet-delay': puppetDelay }" aria-hidden="true">
    <g v-if="character === 0">
      <!-- Vierte Figur: Mantel, Bart und Schal; die Arme folgen unten -->
      <path d="M268.35 4.52942H453.65L476 184.529H246L268.35 4.52942Z" fill="#EAD4A2" />
      <path d="M300.931 117.522L480.271 201.019L452.707 -9.35929L300.931 117.522Z" fill="#7B5B46" />
      <path d="M430.576 114.387L238.082 190.173L272.595 -19.177L430.576 114.387Z" fill="#593F2E" />
      <ellipse cx="360.5" cy="34.5" rx="65.5" ry="56.5" fill="#EBD195" />
      <line x1="363" y1="32" x2="363" y2="91" stroke-width="4" stroke="#E0BE6F" /><line x1="344" y1="30" x2="344" y2="89" stroke-width="4" stroke="#E0BE6F" /><line x1="385" y1="5" x2="385" y2="64" stroke-width="4" stroke="#E0BE6F" />
      <circle cx="368.5" cy="110.5" r="14.5" fill="#E5BD60" />
      <rect x="270" width="181" height="39" fill="#B9433F" />
      <path d="M273 0V39" stroke-width="10" stroke="white" /><path d="M291 0V39" stroke-width="10" stroke="white" /><path d="M310 0V39" stroke-width="10" stroke="white" /><path d="M329 0V39" stroke-width="10" stroke="white" /><path d="M348 0V39" stroke-width="10" stroke="white" /><path d="M367 0V39" stroke-width="10" stroke="white" /><path d="M386 0V39" stroke-width="10" stroke="white" />
      <rect x="400" width="47" height="129" fill="#A93330" />
      <path d="M447 8H400" stroke-width="10" stroke="#EDD7D7" /><path d="M447 27H400" stroke-width="10" stroke="#EDD7D7" /><path d="M447 46H400" stroke-width="10" stroke="#EDD7D7" /><path d="M447 64H400" stroke-width="10" stroke="#EDD7D7" /><path d="M447 83H400" stroke-width="10" stroke="#EDD7D7" /><path d="M447 103H400" stroke-width="10" stroke="#EDD7D7" /><path d="M447 120H400" stroke-width="10" stroke="#EDD7D7" />
      <path d="M401 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M406 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M411 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M416 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M421 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M426 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M431 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M436 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M441 129V139" stroke-width="3" stroke="#EDD7D7" /><path d="M445 129V139" stroke-width="3" stroke="#EDD7D7" />
    </g>
    <template v-if="character === 0">
      <!-- Arme der vierten Figur: eigene Schulter- und Ellbogenpunkte, Takt wie bei den anderen Figuren -->
      <g class="arm arm-left figur4-arm-left">
        <ellipse cx="238.328" cy="70.0314" rx="53.7617" ry="64.3444" transform="rotate(3.61517 238.328 70.0314)" fill="#E0BE6F" />
        <path d="M243.396 30.5068L232.905 95.6138" stroke-width="50" stroke-linecap="round" stroke="#E0BE6F" />
        <g class="forearm forearm-left figur4-forearm-left">
          <path d="M232.905 95.6138L230.818 143.828" stroke-width="46" stroke-linecap="round" stroke="#895A4A" />
          <path d="M243.372 164.283C254.669 157.349 258.206 142.57 251.272 131.274C244.338 119.977 229.56 116.44 218.263 123.374C206.966 130.308 203.43 145.086 210.363 156.383C217.297 167.68 232.076 171.217 243.372 164.283Z" fill="#7D4D3D" stroke="#895A4A" />
        </g>
      </g>
      <g class="arm arm-right figur4-arm-right">
        <path d="M459.998 70.0317L525.397 78.5161" stroke-width="50" stroke-linecap="round" stroke="#E0BE6F" />
        <ellipse cx="499.882" cy="70.9031" rx="53.7617" ry="64.3444" transform="rotate(-80.3057 499.882 70.9031)" fill="#E0BE6F" />
        <g class="forearm forearm-right figur4-forearm-right">
          <path d="M525.397 78.5161L572.209 90.2467" stroke-width="46" stroke-linecap="round" stroke="#895A4A" />
          <path d="M588.241 108.107C598.105 99.2525 598.924 84.0786 590.069 74.2148C581.215 64.351 566.041 63.5326 556.178 72.3868C546.314 81.241 545.495 96.4149 554.35 106.279C563.204 116.142 578.378 116.961 588.241 108.107Z" fill="#7D4D3D" stroke="#895A4A" />
          <!-- Zuckerstange -->
          <path d="M614.742 62.7784C619.072 48.1411 596.449 37.9592 589.962 56.1308L578.244 92.8529L566.527 129.575" stroke-width="19" stroke="#EDC3CB" fill="none" />
          <path d="M558.731 123.135L576.488 128.696M561.268 115.483L579.025 121.043M563.805 107.83L581.562 113.391" stroke-width="5" stroke="#B9433F" />
        </g>
      </g>
    </template>
    <WeihnachtsFigur5 v-if="character === 1" part="koerper" />
  </svg>
  <svg ref="figure" v-else viewBox="0 0 720 195" preserveAspectRatio="xMidYMin meet" class="figure-part figure-legs" :style="{ '--puppet-delay': puppetDelay }" aria-hidden="true">
    <template v-if="character === 0">
    <g v-for="(side, index) in [-1, 1]" :key="side" :class="['leg', index ? 'leg-right' : 'leg-left']" :style="{ transformOrigin: index ? '413px 0' : '298px 0' }">
      <!-- Oberschenkel und Unterschenkel bewegen sich um Hüfte und Knie. -->
      <g>
        <path v-if="index" d="M434.043 -7.98247L384.524 -3.45329C379.054 -2.95301 374.946 1.01938 375.348 5.41929L381.906 77.12C382.309 81.5199 387.069 84.6812 392.539 84.1809L442.058 79.6517C447.528 79.1515 451.636 75.1791 451.233 70.7792L444.676 -0.921563C444.273 -5.32148 439.513 -8.48275 434.043 -7.98247Z" fill="#895A4A" />
        <path v-else d="M323.181 -4H273.455C267.963 -4 263.51 -0.418278 263.51 4V76C263.51 80.4183 267.963 84 273.455 84H323.181C328.674 84 333.127 80.4183 333.127 76V4C333.127 -0.418278 328.674 -4 323.181 -4Z" fill="#895A4A" />
        <g :class="['shin', index ? 'shin-right' : 'shin-left']" :style="{ transformOrigin: index ? '416px 76px' : '298px 78px' }">
          <template v-if="index">
            <path d="M440.874 66.7058L391.355 71.235C385.885 71.7353 381.777 75.7076 382.18 80.1076L388.282 146.829C388.685 151.229 393.445 154.39 398.915 153.89L448.434 149.361C453.904 148.861 458.012 144.888 457.609 140.488L451.507 73.7667C451.104 69.3668 446.344 66.2055 440.874 66.7058Z" fill="#895A4A" />
            <path d="M387.827 141.85L457.154 135.509C472.338 146.84 487.358 151.826 502.214 150.467C501.413 159.912 496.474 165.05 487.395 165.881L390.833 174.713L387.827 141.85Z" fill="#7B5B46" />
          </template>
          <template v-else>
            <path d="M323.181 71H273.455C267.963 71 263.51 74.5817 263.51 79V146C263.51 150.418 267.963 154 273.455 154H323.181C328.674 154 333.127 150.418 333.127 146V79C333.127 74.5817 328.674 71 323.181 71Z" fill="#895A4A" />
            <path d="M263.51 141H333.127V174H236.161C227.045 174 221.658 169.333 220 160C234.918 160 249.421 153.667 263.51 141Z" fill="#7B5B46" />
          </template>
        </g>
      </g>
    </g>
    </template>
    <WeihnachtsFigur5 v-if="character === 1" part="beine" />
  </svg>
</template>
<style scoped>
.figure-part { display: block; width: 100%; height: 100%; overflow: hidden; }
.figure-legs { overflow: visible; }
.arm, .forearm, .leg, .shin { transform-box: view-box; animation-duration: 3.6s; animation-timing-function: linear; animation-iteration-count: infinite; animation-direction: normal; }
.leg-left { transform-origin: 310px 0; animation-name: leg-left-swing; }.leg-right { transform-origin: 410px 0; animation-name: leg-right-swing; }
.shin-left { transform-origin: 310px 78px; animation-name: knee-left-swing; }.shin-right { transform-origin: 410px 78px; animation-name: knee-right-swing; }
@keyframes blink { 0%, 42%, 46%, 100% { transform: scaleY(1); } 44% { transform: scaleY(.07); } }
@keyframes leg-left-swing { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(55deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
@keyframes leg-right-swing { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(-55deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
@keyframes knee-left-swing { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(-35deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
@keyframes knee-right-swing { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(35deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
.figur4-hat { transform-box: fill-box; transform-origin: 50% 100%; animation: hat-wobble 2.2s ease-in-out infinite; }.figur4-blink { transform-box: fill-box; transform-origin: center; animation: blink 4s infinite; animation-delay: .6s; }
.figur4-arm-left { transform-origin: 255px 25px; animation-name: arm-figur4-left; }.figur4-arm-right { transform-origin: 465px 45px; animation-name: arm-figur4-right; }
.figur4-forearm-left { transform-origin: 233px 96px; animation-name: elbow-figur4-left; }.figur4-forearm-right { transform-origin: 525px 78px; animation-name: elbow-figur4-right; }
@keyframes hat-wobble { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
@keyframes arm-figur4-left { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(30deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
@keyframes arm-figur4-right { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(-22deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
@keyframes elbow-figur4-left { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(18deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
@keyframes elbow-figur4-right { 0%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.15,.85,.35,1); } 18% { transform: rotate(-15deg); animation-timing-function: cubic-bezier(.45,0,.55,1); } }
@media (prefers-reduced-motion: reduce) { .figur4-hat,.figur4-blink,.arm,.forearm,.leg,.shin { animation: none; } }
</style>
