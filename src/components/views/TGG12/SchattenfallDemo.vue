<script setup>
// Eigenständige Seite für den Schattenfall eines Quaders (8,5 × 2,5 × 6), damit sie im
// Unterrichtsbaukasten unter „Interaktiv“ im Vorschaurahmen (iframe) gezeigt werden kann.
// Der Schlagschatten wird geometrisch konstruiert: Jeder Eckpunkt wird entlang des Lichtstrahls
// auf die Grundebene projiziert, der Schatten ist die konvexe Hülle dieser Schattenpunkte.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const canvasHost = ref(null)
const lightType = ref('sun')
const azimuth = ref(45)
const elevation = ref(35)
const yaw = ref(20)
const tiltX = ref(0)
const tiltZ = ref(0)
const showRays = ref(true)
const spinning = ref(false)
const error = ref('')

// Seitenverhältnis 8,5 : 2,5 : 6, hochkant: Breite 8,5, Höhe 6, Tiefe 2,5
const scale = .4
const size = { w: 8.5 * scale, h: 6 * scale, d: 2.5 * scale }
const lampDistance = 7
const sunDistance = 9

let renderer, scene, camera, controls, observer, animation, lastTime
let body, bodyEdges, sunLight, pointLight, lightMarker, lightLabel, dynamicGroup
let dirty = true

const format = value => String(Math.round(value))
const lightDirection = () => {
  // Einheitsvektor vom Körper zur Lichtquelle
  const a = THREE.MathUtils.degToRad(azimuth.value), e = THREE.MathUtils.degToRad(elevation.value)
  return new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a))
}
const lightPosition = () => lightDirection().multiplyScalar(lightType.value === 'sun' ? sunDistance : lampDistance)

function line(points, color, options = {}) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  const material = options.dashed
    ? new THREE.LineDashedMaterial({ color, dashSize: .14, gapSize: .08, transparent: true, opacity: .9 })
    : new THREE.LineBasicMaterial({ color, transparent: options.opacity != null, opacity: options.opacity ?? 1 })
  const result = new THREE.Line(geometry, material)
  if (options.dashed) result.computeLineDistances()
  return result
}
function makeLabel(text, background) {
  const canvas = document.createElement('canvas')
  canvas.width = 512; canvas.height = 128
  const context = canvas.getContext('2d')
  context.fillStyle = background
  context.beginPath(); context.roundRect(4, 16, 504, 96, 18); context.fill()
  context.fillStyle = '#ffffff'; context.font = '600 46px sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(text, 256, 64)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }))
  sprite.scale.set(1.6, .4, 1); sprite.renderOrder = 8
  return sprite
}
function disposeGroup(group) {
  if (!group) return
  group.traverse(object => { object.geometry?.dispose(); if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => { material.map?.dispose(); material.dispose() }) })
}
// Konvexe Hülle in der Grundebene (x, z), Monotone-Chain-Verfahren
function convexHull(points) {
  const sorted = points.map((p, index) => ({ x: p.x, z: p.z, index })).sort((a, b) => a.x - b.x || a.z - b.z)
  const cross = (o, a, b) => (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x)
  const lower = [], upper = []
  for (const p of sorted) { while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), p) <= 1e-9) lower.pop(); lower.push(p) }
  for (const p of [...sorted].reverse()) { while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), p) <= 1e-9) upper.pop(); upper.push(p) }
  return lower.slice(0, -1).concat(upper.slice(0, -1))
}
// Schattenpunkt eines Eckpunkts auf der Grundebene y = 0
function shadowPoint(vertex) {
  if (vertex.y < 1e-4) return vertex.clone()
  if (lightType.value === 'sun') {
    const d = lightDirection()
    return vertex.clone().sub(d.multiplyScalar(vertex.y / d.y))
  }
  const lamp = lightPosition()
  // Liegt ein Eckpunkt fast auf Lampenhöhe, wird der Schatten sehr lang: begrenzen
  const t = lamp.y / Math.max(lamp.y - vertex.y, lamp.y * .04)
  return lamp.clone().add(vertex.clone().sub(lamp).multiplyScalar(t)).setY(0)
}

function update() {
  dirty = false
  const rotation = new THREE.Euler(THREE.MathUtils.degToRad(tiltX.value), THREE.MathUtils.degToRad(yaw.value), THREE.MathUtils.degToRad(tiltZ.value), 'YXZ')
  const corners = []
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push(new THREE.Vector3(x * size.w / 2, y * size.h / 2, z * size.d / 2).applyEuler(rotation))
  // Der Körper liegt immer mit seinem tiefsten Punkt auf der Grundebene
  const lift = -Math.min(...corners.map(c => c.y))
  for (const c of corners) c.y += lift
  body.rotation.copy(rotation); body.position.set(0, lift, 0)
  bodyEdges.rotation.copy(rotation); bodyEdges.position.copy(body.position)

  const light = lightPosition()
  lightMarker.position.copy(light)
  lightLabel.position.copy(light).add(new THREE.Vector3(0, .55, 0))
  sunLight.visible = lightType.value === 'sun'
  pointLight.visible = lightType.value === 'lamp'
  sunLight.position.copy(lightDirection().multiplyScalar(20))
  pointLight.position.copy(light)

  if (dynamicGroup) { scene.remove(dynamicGroup); disposeGroup(dynamicGroup) }
  dynamicGroup = new THREE.Group()
  const shadows = corners.map(shadowPoint)
  const hull = convexHull(shadows)

  // Schlagschatten als Fläche knapp über der Grundebene
  const shape = new THREE.Shape(hull.map(p => new THREE.Vector2(p.x, -p.z)))
  const shadowMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: 0x2d3640, transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide }))
  shadowMesh.rotation.x = -Math.PI / 2; shadowMesh.position.y = .004; shadowMesh.renderOrder = 1
  dynamicGroup.add(shadowMesh)
  const outline = hull.map(p => new THREE.Vector3(p.x, .008, p.z))
  dynamicGroup.add(line([...outline, outline[0]], 0x1d252d))

  if (showRays.value) {
    // Lichtstrahlen nur durch die Eckpunkte, die den Schattenumriss bilden
    const dotGeometry = new THREE.SphereGeometry(.05, 12, 8)
    const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xe3791c })
    for (const { index } of hull) {
      const vertex = corners[index], shadow = shadows[index]
      if (vertex.y < 1e-4) continue
      const start = lightType.value === 'sun' ? vertex.clone().add(lightDirection().multiplyScalar(2.2)) : light
      dynamicGroup.add(line([start, vertex], 0xe3791c, { dashed: true }))
      dynamicGroup.add(line([vertex, shadow], 0xe3791c))
      for (const position of [vertex, shadow]) { const dot = new THREE.Mesh(dotGeometry, dotMaterial); dot.position.copy(position); dynamicGroup.add(dot) }
    }
  }
  scene.add(dynamicGroup)
}

function resetView() {
  if (!camera || !controls) return
  camera.position.set(8, 7, 10)
  controls.target.set(0, 1.1, 0)
  controls.update()
}
function reset() {
  lightType.value = 'sun'; azimuth.value = 45; elevation.value = 35
  yaw.value = 20; tiltX.value = 0; tiltZ.value = 0; showRays.value = true; spinning.value = false
  resetView()
}
function animate(time) {
  animation = requestAnimationFrame(animate)
  if (!renderer) return
  if (spinning.value && lastTime != null) {
    let next = yaw.value + Math.min((time - lastTime) / 1000, .05) * 30
    if (next > 180) next -= 360
    yaw.value = next
  }
  lastTime = time
  if (dirty) update()
  controls.update()
  renderer.render(scene, camera)
}
watch([lightType, azimuth, elevation, yaw, tiltX, tiltZ, showRays], () => { dirty = true })
watch(lightType, type => {
  // Die Lampe muss höher stehen als der Körper, sonst gibt es keinen Schatten auf dem Boden
  if (type === 'lamp' && elevation.value < 40) elevation.value = 40
  lightLabel.material.map.dispose(); lightLabel.material.dispose(); scene.remove(lightLabel)
  lightLabel = makeLabel(type === 'sun' ? 'Sonne' : 'Lampe', type === 'sun' ? '#c98a0a' : '#b85d12'); scene.add(lightLabel)
})

onMounted(() => {
  try {
    scene = new THREE.Scene(); scene.background = new THREE.Color('#f5f7f6')
    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace
    canvasHost.value.appendChild(renderer.domElement)
    camera = new THREE.PerspectiveCamera(40, 1, .1, 200)
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true; controls.minDistance = 4; controls.maxDistance = 40; controls.maxPolarAngle = Math.PI / 2 - .02
    resetView()

    // Grundebene mit Raster
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0xfbfcfb }))
    ground.rotation.x = -Math.PI / 2; scene.add(ground)
    const grid = new THREE.GridHelper(40, 80, 0xc9d2d6, 0xe2e7e9); grid.position.y = .001; scene.add(grid)

    // Licht: schwaches Umgebungslicht, damit der Eigenschatten sichtbar bleibt
    scene.add(new THREE.AmbientLight(0xffffff, .55))
    sunLight = new THREE.DirectionalLight(0xffffff, 2.4); scene.add(sunLight)
    pointLight = new THREE.PointLight(0xffffff, 2.6, 0, 0); scene.add(pointLight)

    body = new THREE.Mesh(new THREE.BoxGeometry(size.w, size.h, size.d), new THREE.MeshLambertMaterial({ color: 0x9fc1d8 }))
    scene.add(body)
    bodyEdges = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: 0x23384f }))
    scene.add(bodyEdges)

    lightMarker = new THREE.Mesh(new THREE.SphereGeometry(.28, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf2b705 }))
    scene.add(lightMarker)
    lightLabel = makeLabel('Sonne', '#c98a0a'); scene.add(lightLabel)

    observer = new ResizeObserver(() => { if (!renderer || !canvasHost.value) return; const w = canvasHost.value.clientWidth, h = canvasHost.value.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false) })
    observer.observe(canvasHost.value)
    animation = requestAnimationFrame(animate)
  } catch { error.value = 'Die 3D-Szene konnte nicht gestartet werden. Bitte prüfe, ob WebGL im Browser aktiviert ist.' }
})
onBeforeUnmount(() => { cancelAnimationFrame(animation); observer?.disconnect(); controls?.dispose(); disposeGroup(scene); renderer?.dispose(); renderer?.domElement.remove() })
</script>

<template>
  <main class="schattenfall-demo">
    <header>
      <p class="eyebrow">LICHT UND SCHATTEN</p>
      <h1>Schattenfall eines Quaders</h1>
      <p class="intro">Der Quader hat das Verhältnis 8,5 × 2,5 × 6 und steht hochkant. Drehe den Körper und verändere das Licht. Ziehe mit dem Finger oder der Maus, um die Ansicht zu drehen.</p>
    </header>
    <div class="layout">
    <section class="stage">
      <div ref="canvasHost" class="three-scene" role="img" aria-label="Drehbare 3D-Szene mit Quader, Lichtquelle, Lichtstrahlen und Schlagschatten" />
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="legend">
        <span><i class="swatch own" />Eigenschatten: Seiten, die vom Licht abgewandt sind</span>
        <span><i class="swatch cast" />Schlagschatten: Schatten auf dem Boden</span>
        <span><i class="swatch ray" />Lichtstrahlen durch die Umrisspunkte</span>
      </div>
    </section>
    <aside class="sidebar">
    <div class="controls">
      <fieldset>
        <legend>Körper drehen</legend>
        <label><span class="row">Um die senkrechte Achse <strong>{{ format(yaw) }}°</strong></span><input v-model.number="yaw" type="range" min="-180" max="180" step="1" @input="spinning = false" /></label>
        <label><span class="row">Nach vorne kippen <strong>{{ format(tiltX) }}°</strong></span><input v-model.number="tiltX" type="range" min="-90" max="90" step="1" /></label>
        <label><span class="row">Zur Seite kippen <strong>{{ format(tiltZ) }}°</strong></span><input v-model.number="tiltZ" type="range" min="-90" max="90" step="1" /></label>
        <div class="buttons">
          <button type="button" @click="spinning = !spinning">{{ spinning ? 'Drehung anhalten' : 'Automatisch drehen' }}</button>
          <button type="button" @click="yaw = 0; tiltX = 0; tiltZ = 0">Körper gerade stellen</button>
        </div>
      </fieldset>
      <fieldset>
        <legend>Licht</legend>
        <div class="toggle" role="radiogroup" aria-label="Lichtquelle">
          <button type="button" role="radio" :aria-checked="lightType === 'sun'" :class="{ active: lightType === 'sun' }" @click="lightType = 'sun'">Sonne (parallel)</button>
          <button type="button" role="radio" :aria-checked="lightType === 'lamp'" :class="{ active: lightType === 'lamp' }" @click="lightType = 'lamp'">Lampe (Punktlicht)</button>
        </div>
        <label><span class="row">Richtung des Lichts <strong>{{ format(azimuth) }}°</strong></span><input v-model.number="azimuth" type="range" min="0" max="360" step="1" /></label>
        <label><span class="row">Höhe des Lichts <strong>{{ format(elevation) }}°</strong></span><input v-model.number="elevation" type="range" :min="lightType === 'sun' ? 10 : 40" max="85" step="1" /></label>
        <label class="check"><input v-model="showRays" type="checkbox" /> Lichtstrahlen anzeigen</label>
        <div class="buttons">
          <button type="button" @click="resetView">Ansicht zurücksetzen</button>
          <button type="button" @click="reset">Alles zurücksetzen</button>
        </div>
      </fieldset>
    </div>
    <div class="note">
      <strong>So entsteht der Schlagschatten</strong>
      <p v-if="lightType === 'sun'">Die Sonne ist sehr weit weg. Ihre Strahlen sind parallel. Jeder Eckpunkt wirft einen Schattenpunkt auf den Boden. Verbinde die äußeren Schattenpunkte: Das ist der Umriss des Schattens. Je tiefer die Sonne steht, desto länger wird der Schatten.</p>
      <p v-else>Die Lampe ist nah. Ihre Strahlen laufen von einem Punkt aus auseinander. Deshalb wird der Schatten nach hinten breiter. Je tiefer die Lampe steht, desto länger wird der Schatten.</p>
    </div>
    </aside>
    </div>
  </main>
</template>

<style scoped>
.schattenfall-demo { box-sizing: border-box; min-height: 100vh; padding: 20px; background: var(--school-surface); color: var(--school-text); line-height: 1.5; }
.eyebrow { color: var(--school-primary); font-size: .75rem; letter-spacing: .1em; font-weight: 600; margin: 0; }
h1 { font-size: 1.45rem; font-weight: 500; margin: 6px 0; }
.intro { opacity: .75; margin: 0 0 16px; }
.three-scene { width: 100%; height: clamp(340px, 52vw, 560px); border: 1px solid var(--school-border); background: #f5f7f6; overflow: hidden; touch-action: none; }
.three-scene :deep(canvas) { display: block; width: 100%; height: 100%; }
.error { color: #b42318; }
.legend { display: flex; flex-wrap: wrap; gap: 8px 20px; margin: 12px 0 0; font-size: .85rem; }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.swatch { display: inline-block; width: 14px; height: 14px; border-radius: 3px; }
.swatch.own { background: #5d7383; }
.swatch.cast { background: #2d3640; opacity: .7; }
.swatch.ray { height: 3px; background: #e3791c; }
.controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin: 18px 0; }
fieldset { display: grid; gap: 10px; align-content: start; margin: 0; padding: 14px; border: 1px solid var(--school-border); border-radius: var(--school-panel-radius, 8px); }
legend { padding: 0 6px; font-weight: 600; }
.controls label { display: grid; gap: 4px; }
.controls label.check { display: flex; align-items: center; gap: 8px; }
.row { display: flex; justify-content: space-between; gap: 12px; }
.controls input[type=range] { width: 100%; accent-color: var(--school-primary); }
.controls input[type=checkbox] { accent-color: var(--school-primary); }
.buttons { display: flex; flex-wrap: wrap; gap: 8px; }
.controls button { padding: 6px 14px; border: 1px solid var(--school-primary); border-radius: 6px; background: transparent; color: var(--school-primary); font: inherit; cursor: pointer; }
.toggle { display: flex; flex-wrap: wrap; gap: 8px; }
.controls .toggle button.active { background: var(--school-primary); color: #fff; }
.note { padding: 16px; background: color-mix(in srgb, var(--school-primary) 8%, var(--school-surface)); border-left: 4px solid var(--school-primary); }
.note p { margin: 8px 0 0; }
/* Touch-Geräte: größere Bedienflächen (mind. 44 px) */
@media (pointer: coarse) {
  .controls button { min-height: 44px; padding: 8px 16px; }
  .controls input[type=range] { height: 32px; }
  .controls input[type=checkbox] { width: 22px; height: 22px; }
  .controls label.check { min-height: 44px; }
}
/* Tablet im Querformat (und breite Bildschirme): Szene links, Bedienung rechts, alles ohne Scrollen sichtbar */
@media (orientation: landscape) and (min-width: 900px) {
  .schattenfall-demo { display: flex; flex-direction: column; height: 100vh; height: 100dvh; min-height: 0; padding: 14px 18px; overflow: hidden; }
  header { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 14px; }
  header h1 { font-size: 1.25rem; margin: 0; }
  .intro { flex-basis: 100%; margin: 2px 0 10px; font-size: .9rem; }
  .layout { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) clamp(300px, 30vw, 380px); gap: 16px; }
  .stage { display: flex; flex-direction: column; min-height: 0; }
  .three-scene { flex: 1; height: auto; min-height: 0; }
  .legend { margin-top: 8px; font-size: .8rem; }
  .sidebar { min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-right: 2px; }
  .controls { grid-template-columns: 1fr; gap: 12px; margin: 0 0 12px; }
  fieldset { gap: 6px; padding: 10px 12px; }
  .note { padding: 12px; font-size: .9rem; }
}
</style>
