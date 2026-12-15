<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as THREE from 'three'
const props = defineProps({ distance: Number, eyeX: Number, eyeY: Number, cubeY: { type: Number, default: 0 }, size: { type: Number, default: 200 } })
const host = ref(null)
let renderer, scene, camera, person, horizonLine, distanceLine, cubeGroup
function render() {
  if (!renderer) return
  person.position.set(props.eyeX, props.eyeY, props.distance)
  cubeGroup.position.y = props.cubeY
  horizonLine.position.y = props.eyeY
  distanceLine.geometry.setFromPoints([new THREE.Vector3(props.eyeX, -1.78, 1), new THREE.Vector3(props.eyeX, -1.78, props.distance)])
  renderer.render(scene, camera)
}
onMounted(() => {
  try {
    scene = new THREE.Scene(); scene.background = new THREE.Color('#f5f7f6')
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(props.size, props.size * .75, false)
    host.value.appendChild(renderer.domElement)
    camera = new THREE.OrthographicCamera(-8, 8, 6, -6, .1, 100)
    camera.position.set(13, 9, 18); camera.lookAt(0, 0, 4.5)
    const cube = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial({ color: 0x8eb6dd }))
    cubeGroup = new THREE.Group(); cubeGroup.add(cube); cubeGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry), new THREE.LineBasicMaterial({ color: 0x26374d }))); scene.add(cubeGroup)
    const material = new THREE.MeshBasicMaterial({ color: 0x187b5b })
    person = new THREE.Group()
    const head = new THREE.Mesh(new THREE.SphereGeometry(.24, 16, 12), material); person.add(head)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(.18, .24, .65, 12), material); torso.position.y = -.58; person.add(torso)
    const legs = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -.9, 0), new THREE.Vector3(-.25, -1.8, 0), new THREE.Vector3(0, -.9, 0), new THREE.Vector3(.25, -1.8, 0)]), new THREE.LineBasicMaterial({ color: 0x187b5b })); person.add(legs)
    scene.add(person)
    horizonLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-8, 0, -4), new THREE.Vector3(8, 0, -4)]), new THREE.LineDashedMaterial({ color: 0x687a80, dashSize: .35, gapSize: .22 })); horizonLine.computeLineDistances(); scene.add(horizonLine)
    distanceLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xd27524 })); scene.add(distanceLine)
    const ground = new THREE.GridHelper(24, 12, 0xc3d1c9, 0xe0e8e3); ground.position.set(0, -1.8, 4); scene.add(ground)
    render()
  } catch { if (host.value) host.value.textContent = '3D-Ansicht nicht verfügbar.' }
})
watch(() => [props.distance, props.eyeX, props.eyeY, props.cubeY], render)
onBeforeUnmount(() => { scene?.traverse(object => { object.geometry?.dispose(); if (object.material) (Array.isArray(object.material) ? object.material : [object.material]).forEach(material => material.dispose()) }); renderer?.dispose(); renderer?.domElement.remove() })
</script>
<template><div ref="host" class="observer-scene" role="img" :aria-label="`3D-Ansicht: Person und Quader, Abstand zur Vorderseite ${(distance - 1).toFixed(1)} Meter. Die gestrichelte Linie markiert die Augenhöhe.`"></div></template>
<style scoped>.observer-scene { width: 100%; aspect-ratio: 4 / 3; }.observer-scene :deep(canvas) { width: 100%; height: 100%; display: block; }</style>
