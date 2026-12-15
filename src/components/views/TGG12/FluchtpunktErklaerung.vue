<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import Button from 'primevue/button'

const canvasHost = ref(null)
const frontDistance = ref(4)
const rotationY = ref(0)
const eyeHeight = ref(0)
const running = ref(false)
const cornerAngle = ref(null)
const error = ref('')
// Box proportions width : height : depth = 8.5 : 2.7 : 6, scaled to fit the scene.
const boxScale = .3
const boxWidth = 8.5 * boxScale, boxHeight = 2.7 * boxScale, boxDepth = 6 * boxScale
const boxCenterY = -.2
const minFront = 3.5, maxFront = 8
const planeDistance = 2
const planeWidth = 4.4
const planeHeight = 3.6
let renderer, scene, camera, controls, observer, animation, lastTime, eyeRig
let changingGeometry, rayGroup, vanishingGroup
let vanishingLabels = []
let boxLabel
let direction = 1

const point = (x, y, z) => new THREE.Vector3(x, y, z)
const eyePosition = () => point(0, eyeHeight.value, 0)
function projectToPlane(position) {
  // The eye is at (0, eyeHeight, 0), and the fixed image plane is z = -2.
  const eye = eyePosition()
  return position.clone().sub(eye).multiplyScalar(planeDistance / -position.z).add(eye)
}
function lineBetween(a, b, color, options = {}) {
  const geometry = new THREE.BufferGeometry().setFromPoints([a, b])
  const material = options.dashed
    ? new THREE.LineDashedMaterial({ color, dashSize: .12, gapSize: .07, transparent: true, opacity: .8, depthWrite: false, depthTest: options.depthTest !== false })
    : new THREE.LineBasicMaterial({ color, depthWrite: false, depthTest: options.depthTest !== false })
  const line = new THREE.Line(geometry, material)
  if (options.dashed) line.computeLineDistances()
  if (options.depthTest === false) line.renderOrder = 5
  return line
}
function makeLabel(text, background, color = '#ffffff') {
  const canvas = document.createElement('canvas')
  canvas.width = 512; canvas.height = 128
  const context = canvas.getContext('2d')
  context.fillStyle = background
  context.beginPath(); context.roundRect(4, 16, 504, 96, 18); context.fill()
  context.fillStyle = color; context.font = '600 46px sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillText(text, 256, 64)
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
function rebuildGeometry() {
  if (!scene) return
  if (changingGeometry) { scene.remove(changingGeometry); disposeGroup(changingGeometry) }
  changingGeometry = new THREE.Group()
  rayGroup = new THREE.Group()
  changingGeometry.add(rayGroup)
  vanishingGroup = new THREE.Group()
  changingGeometry.add(vanishingGroup)
  const near = frontDistance.value, far = near + boxDepth
  const left = -boxWidth / 2, right = boxWidth / 2, top = boxCenterY + boxHeight / 2, bottom = boxCenterY - boxHeight / 2
  const vertices = [
    point(left, top, -near), point(right, top, -near), point(right, bottom, -near), point(left, bottom, -near),
    point(left, top, -far), point(right, top, -far), point(right, bottom, -far), point(left, bottom, -far)
  ]
  const center = point(0, boxCenterY, -(near + far) / 2)
  if (boxLabel) boxLabel.position.set(0, top + .35, center.z)
  const rotation = new THREE.Euler(0, THREE.MathUtils.degToRad(rotationY.value), 0, 'YXZ')
  for (const vertex of vertices) vertex.sub(center).applyEuler(rotation).add(center)
  const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
  const body = new THREE.Mesh(new THREE.BoxGeometry(boxWidth, boxHeight, boxDepth), new THREE.MeshBasicMaterial({ color: 0x99b8ce, transparent: true, opacity: .19, depthWrite: false, side: THREE.DoubleSide }))
  body.position.copy(center)
  body.rotation.copy(rotation)
  changingGeometry.add(body)
  for (const [a, b] of edges) {
    const depthEdge = (a === 0 && b === 4) || (a === 1 && b === 5)
    changingGeometry.add(lineBetween(vertices[a], vertices[b], depthEdge ? 0x208044 : 0x425464))
    const p1 = projectToPlane(vertices[a]); const p2 = projectToPlane(vertices[b])
    // Offset the drawn projection slightly towards the observer to keep it distinct from the transparent plane.
    p1.z += .01; p2.z += .01
    changingGeometry.add(lineBetween(p1, p2, depthEdge ? 0x208044 : 0x264c86, { depthTest: false }))
  }
  const dotGeometry = new THREE.SphereGeometry(.035, 10, 8)
  const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xe3791c, depthTest: false })
  for (const vertex of vertices) {
    rayGroup.add(lineBetween(eyePosition(), vertex, 0xe3791c, { dashed: true }))
    const intersection = projectToPlane(vertex); intersection.z += .012
    const dot = new THREE.Mesh(dotGeometry, dotMaterial); dot.position.copy(intersection); dot.renderOrder = 6
    changingGeometry.add(dot)
  }
  // Highlight the sight lines to the front and back corner used for the scale calculation.
  for (const [vertex, color] of [[vertices[0], 0x208044], [vertices[4], 0xe3791c]]) {
    changingGeometry.add(lineBetween(eyePosition(), vertex, color, { depthTest: false }))
  }
  // A vanishing point is the intersection of the image plane with a line
  // through the eye parallel to the corresponding family of edges.
  const families = [
    { label: 'F₁', edges: [[0, 4], [1, 5], [3, 7], [2, 6]], color: 0x208044 },
    { label: 'F₂', edges: [[0, 1], [4, 5], [3, 2], [7, 6]], color: 0x264c86 }
  ]
  families.forEach((family, index) => {
    const directionVector = vertices[family.edges[0][1]].clone().sub(vertices[family.edges[0][0]]).normalize()
    if (Math.abs(directionVector.z) < .005) {
      if (vanishingLabels[index]) vanishingLabels[index].visible = false
      return
    }
    const target = directionVector.multiplyScalar(-planeDistance / directionVector.z)
    if (Math.abs(target.x) > 8 || Math.abs(target.y) > 8) {
      if (vanishingLabels[index]) vanishingLabels[index].visible = false
      return
    }
    target.y += eyeHeight.value
    target.z += .018
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 8), new THREE.MeshBasicMaterial({ color: family.color, depthTest: false }))
    dot.position.copy(target); dot.renderOrder = 7; vanishingGroup.add(dot)
    for (const [a, b] of family.edges) {
      const start = projectToPlane(vertices[b]); start.z += .018
      vanishingGroup.add(lineBetween(start, target, family.color, { dashed: true, depthTest: false }))
    }
    if (vanishingLabels[index]) { vanishingLabels[index].position.copy(target).add(point(0, .22, 0)); vanishingLabels[index].visible = true }
  })
  cornerAngle.value = null
  computeCornerAngle(vertices)
  scene.add(changingGeometry)
}
// Corner angle in the image (shown only in the control panel): angle between the two horizontal edges at the front corner of the depicted box.
// At least 90° (obtuse) looks believable; below 90° (acute) the box looks distorted.
const lengthEdges = [[0, 4], [1, 5], [3, 7], [2, 6]]
const widthEdges = [[0, 1], [4, 5], [3, 2], [7, 6]]
const neighbour = (edges, index) => { const edge = edges.find(pair => pair.includes(index)); return edge[0] === index ? edge[1] : edge[0] }
function computeCornerAngle(vertices) {
  // Front corner: closest to the eye; of the upper and lower corner the one farther from the horizon (smaller angle).
  const nearest = Math.max(...vertices.map(vertex => vertex.z))
  const candidates = vertices.map((vertex, index) => ({ index, image: projectToPlane(vertex) })).filter(({ index }) => vertices[index].z > nearest - .02)
  const { index, image } = candidates.sort((a, b) => Math.abs(b.image.y - eyeHeight.value) - Math.abs(a.image.y - eyeHeight.value))[0]
  // The 90° rule belongs to two-point perspective: both vanishing points finite, front corner between them.
  const vanishingX = edges => { const [a, b] = edges[0]; const edge = vertices[b].clone().sub(vertices[a]); return Math.abs(edge.z) < .005 ? null : -planeDistance * edge.x / edge.z }
  const f1 = vanishingX(lengthEdges), f2 = vanishingX(widthEdges)
  if (f1 == null || f2 == null || image.x <= Math.min(f1, f2) || image.x >= Math.max(f1, f2)) return
  const toLength = projectToPlane(vertices[neighbour(lengthEdges, index)]).sub(image)
  const toWidth = projectToPlane(vertices[neighbour(widthEdges, index)]).sub(image)
  const startAngle = Math.atan2(toLength.y, toLength.x)
  let sweep = Math.atan2(toWidth.y, toWidth.x) - startAngle
  if (sweep > Math.PI) sweep -= 2 * Math.PI
  if (sweep < -Math.PI) sweep += 2 * Math.PI
  cornerAngle.value = Math.round(Math.abs(THREE.MathUtils.radToDeg(sweep)))
}
function resetView() {
  if (!camera || !controls) return
  camera.position.set(7.7, 5.5, 7.8)
  controls.target.set(0, -.15, -3.9)
  controls.update()
}
function animate(time) {
  animation = requestAnimationFrame(animate)
  if (!renderer) return
  if (running.value && lastTime != null) {
    frontDistance.value += direction * Math.min((time - lastTime) / 1000, .05) * .48
    if (frontDistance.value >= maxFront) { frontDistance.value = maxFront; direction = -1 }
    if (frontDistance.value <= minFront) { frontDistance.value = minFront; direction = 1 }
  }
  lastTime = time
  controls.update()
  renderer.render(scene, camera)
}
// Wide screens: the controls lie over the left part of the scene, so the view is shifted to the right.
function applyViewOffset(w, h) {
  const shift = w > 850 ? Math.min(190, w * .2) : 0
  if (shift) camera.setViewOffset(w, h, -shift, 0, w, h); else camera.clearViewOffset()
  camera.updateProjectionMatrix()
}
function changeDistance(event) { running.value = false; frontDistance.value = Number(event.target.value) }
watch([frontDistance, rotationY, eyeHeight], rebuildGeometry)
watch(eyeHeight, height => { if (eyeRig) eyeRig.position.y = height })
onMounted(() => {
  try {
    scene = new THREE.Scene(); scene.background = new THREE.Color('#f5f7f6')
    renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace
    canvasHost.value.appendChild(renderer.domElement)
    camera = new THREE.PerspectiveCamera(42, 1, .1, 100)
    controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true; controls.enablePan = true; controls.minDistance = 3; controls.maxDistance = 30
    resetView()
    // Eye and horizon move up and down together; the image plane stays fixed.
    eyeRig = new THREE.Group(); eyeRig.position.y = eyeHeight.value; scene.add(eyeRig)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 12), new THREE.MeshBasicMaterial({ color: 0x23384f }))
    eyeRig.add(eye)
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(planeWidth, planeHeight), new THREE.MeshBasicMaterial({ color: 0x68aade, side: THREE.DoubleSide, transparent: true, opacity: .22, depthWrite: false }))
    plane.position.z = -planeDistance; scene.add(plane)
    const planeFrame = new THREE.LineSegments(new THREE.EdgesGeometry(plane.geometry), new THREE.LineBasicMaterial({ color: 0x4287bb }))
    planeFrame.position.copy(plane.position); scene.add(planeFrame)
    const horizon = lineBetween(point(-planeWidth / 2 - 1, 0, -planeDistance + .02), point(planeWidth / 2 + 1, 0, -planeDistance + .02), 0x687a80, { dashed: true, depthTest: false })
    eyeRig.add(horizon)
    for (const [label, color, x, y, z, parent] of [['Auge', '#263c50', 0, .38, 0, eyeRig], ['Bildebene', '#377cae', 0, planeHeight / 2 + .25, -2, scene], ['Horizont', '#687a80', -planeWidth / 2 - .6, .16, -2, eyeRig]]) {
      const marker = makeLabel(label, color); marker.position.set(x, y, z); parent.add(marker)
    }
    eyeRig.children.at(-1).scale.set(1.1, .28, 1)
    boxLabel = makeLabel('Quader', '#4e6d81'); scene.add(boxLabel)
    vanishingLabels = [makeLabel('F₁', '#208044'), makeLabel('F₂', '#264c86')]
    for (const label of vanishingLabels) { label.scale.set(.65, .2, 1); label.visible = false; scene.add(label) }
    rebuildGeometry()
    observer = new ResizeObserver(() => { if (!renderer || !canvasHost.value) return; const w = canvasHost.value.clientWidth, h = canvasHost.value.clientHeight; if (!w || !h) return; camera.aspect = w / h; applyViewOffset(w, h); renderer.setSize(w, h, false) })
    observer.observe(canvasHost.value)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) running.value = false
    animation = requestAnimationFrame(animate)
  } catch { error.value = 'Die 3D-Szene konnte nicht gestartet werden. Bitte prüfe, ob WebGL im Browser aktiviert ist.' }
})
onBeforeUnmount(() => { cancelAnimationFrame(animation); observer?.disconnect(); controls?.dispose(); disposeGroup(scene); renderer?.dispose(); renderer?.domElement.remove() })
</script>

<template>
  <section class="explainer" aria-labelledby="vanishing-explainer-title">
    <div class="heading"><div><p class="eyebrow">PROJEKTION VERSTEHEN</p><h2 id="vanishing-explainer-title">Warum entsteht ein Fluchtpunkt?</h2><p>Drehe die Szene und verfolge, wie die Kanten des Quaders auf die Bildebene projiziert werden.</p></div><div class="actions"><Button :label="running ? 'Animation pausieren' : 'Animation abspielen'" outlined size="small" @click="running = !running" /><Button label="Ansicht zurücksetzen" outlined size="small" @click="resetView" /></div></div>
    <div class="stage"><div class="scene-controls"><label for="front-distance">Entfernung des Quaders <strong>{{ frontDistance.toFixed(1).replace('.', ',') }} Einheiten</strong></label><input id="front-distance" type="range" :min="minFront" :max="maxFront" step="0.05" :value="frontDistance" @input="changeDistance" /><label for="cube-yaw">Quader seitlich drehen <strong>{{ rotationY }}°</strong></label><input id="cube-yaw" v-model.number="rotationY" type="range" min="-60" max="60" step="1" /><label for="eye-height">Auge hoch und runter bewegen <strong>{{ eyeHeight > 0 ? '+' : '' }}{{ eyeHeight.toFixed(2).replace('.', ',') }} Einheiten</strong></label><input id="eye-height" v-model.number="eyeHeight" type="range" min="-1.5" max="1.5" step="0.05" /><p class="corner-line" role="status">Eckwinkel: <span class="corner-value" :class="{ warning: cornerAngle != null && cornerAngle < 90, inactive: cornerAngle == null }">{{ cornerAngle != null ? `${cornerAngle}°` : '–' }}</span></p></div><div ref="canvasHost" class="three-scene" role="img" aria-label="Drehbare 3D-Szene mit Auge, Bildebene, Quader und Projektionsstrahlen" /></div>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </section>
</template>

<style scoped>
.explainer { margin-top: 24px; padding: 24px; background: var(--school-surface); border: 1px solid var(--school-border); border-radius: var(--school-panel-radius); }.heading { display: flex; justify-content: space-between; align-items: start; gap: 20px; }.heading h2 { font-size: 1.45rem; font-weight: 500; margin: 6px 0; }.heading p:not(.eyebrow) { color: var(--school-text); opacity: .75; line-height: 1.5; }.eyebrow { color: var(--school-primary); font-size: .75rem; letter-spacing: .1em; font-weight: 600; margin: 0; }.actions { display: flex; gap: 8px; flex-wrap: wrap; }.stage { position: relative; margin-top: 18px; }.scene-controls { display: grid; gap: 8px; margin: 0 0 18px; max-width: 570px; }@media(min-width: 851px) { .scene-controls { position: absolute; z-index: 1; top: 12px; left: 12px; width: 300px; max-height: calc(100% - 24px); overflow-y: auto; margin: 0; padding: 14px; box-sizing: border-box; font-size: .85rem; background: color-mix(in srgb, var(--school-surface) 92%, transparent); border: 1px solid var(--school-border); border-radius: var(--school-panel-radius); } }.scene-controls > label:first-child { display: flex; justify-content: space-between; gap: 12px; }.scene-controls input[type=range] { width: 100%; accent-color: var(--school-primary); }.corner-line { margin: 6px 0 0; font-size: 2rem; font-weight: 600; line-height: 1.2; }.corner-value { color: #208044; }.corner-value.warning { color: #b42318; }.corner-value.inactive { color: var(--school-text); opacity: .35; }.three-scene { width: 100%; height: clamp(380px, 48vw, 600px); border: 1px solid var(--school-border); background: #f5f7f6; overflow: hidden; touch-action: none; }.three-scene :deep(canvas) { display: block; width: 100%; height: 100%; }.error { color: #b42318; } @media(max-width: 850px) { .heading { flex-direction: column; } } @media(max-width: 480px) { .explainer { padding: 16px; }.three-scene { height: 340px; } }
</style>
