<script setup>
import ArbeitsblattSeiten from './ArbeitsblattSeiten.vue'
import { RULE, text, runs, line, box, section, terms, gapText, header, meta, title } from './arbeitsblattLayout.js'

// Schnittpunkt der Geraden p1–p2 und p3–p4
function intersect([x1, y1], [x2, y2], [x3, y3], [x4, y4]) {
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
  const a = x1 * y2 - y1 * x2, b = x3 * y4 - y3 * x4
  return [(a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d]
}
const atX = (p, q, x) => [x, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])]

// Seite 1: Quader über Eck unterhalb der Horizontlinie mit zwei Fluchtpunkten
const FRAME = { x: 25.3, y: 63.9, w: 170.6, h: 71.4 }
const HORIZON = 78.9
const F1 = [33, HORIZON], F2 = [188, HORIZON]
const frontTop = [104, 98], frontBottom = [104, 122]
const leftTop = atX(frontTop, F1, 80), leftBottom = atX(frontBottom, F1, 80)
const rightTop = atX(frontTop, F2, 133), rightBottom = atX(frontBottom, F2, 133)
const backTop = intersect(leftTop, F2, rightTop, F1)
const thin = (p, q) => line(...p, ...q, RULE, 0.15)
const thick = points => ({ t: 'poly', points, sw: 0.7 })
const twoPointDrawing = [
  box(FRAME.x, FRAME.y, FRAME.w, FRAME.h),
  line(FRAME.x, HORIZON, FRAME.x + FRAME.w, HORIZON, RULE, 0.15),
  // Senkrechte Kanten bleiben senkrecht: Hilfslinien über die ganze Rahmenhöhe
  ...[leftTop[0], frontTop[0], rightTop[0]].map(x => line(x, FRAME.y, x, FRAME.y + FRAME.h, RULE, 0.15)),
  // Fluchtlinien zu F₁ und F₂
  thin(F1, frontTop), thin(F1, frontBottom), thin(F1, rightTop),
  thin(F2, frontTop), thin(F2, frontBottom), thin(F2, leftTop),
  thick([leftBottom, frontBottom, rightBottom, rightTop, backTop, leftTop, leftBottom, leftTop, frontTop, rightTop]),
  thick([frontTop, frontBottom])
]

// Seite 2: derselbe Quader in drei Drehstellungen (Lochkamera, Blick entlang z, y nach oben)
function rotatedCube(cx, horizon, yawDegrees) {
  const k = 70, depth = 4.6, eyeDrop = 1.6, yaw = yawDegrees * Math.PI / 180
  const corners = []
  for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) corners.push([x, y, z])
  const world = ([x, y, z]) => [x * Math.cos(yaw) + z * Math.sin(yaw), y - eyeDrop, -x * Math.sin(yaw) + z * Math.cos(yaw) + depth]
  const project = ([x, y, z]) => [cx + k * x / z, horizon - k * y / z]
  const faces = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]
  // Beim Würfel zeigt Flächenmitte minus Würfelmitte nach außen; sichtbar ist eine Fläche, die zum Auge (Ursprung) zeigt
  const cubeCenter = [0, -eyeDrop, depth]
  const visible = faces.filter(face => {
    const center = face.reduce((sum, i) => sum.map((v, j) => v + world(corners[i])[j] / 4), [0, 0, 0])
    return center.reduce((s, v, i) => s + (v - cubeCenter[i]) * -v, 0) > 1e-9
  })
  const edges = new Set()
  for (const face of visible) face.forEach((i, n) => { const j = face[(n + 1) % 4]; edges.add(i < j ? `${i}-${j}` : `${j}-${i}`) })
  return [...edges].map(edge => { const [i, j] = edge.split('-').map(Number); return line(...project(world(corners[i])), ...project(world(corners[j])), RULE, 0.7) })
}
const PANEL = { y: 86.08, w: 54, h: 72 }
const panels = [[0, 'Stellung 1'], [25, 'Stellung 2'], [45, 'Stellung 3']].flatMap(([yaw, label], index) => {
  const x = 25.3 + index * (PANEL.w + 4.3), horizon = PANEL.y + 16
  return [
    box(x, PANEL.y, PANEL.w, PANEL.h),
    line(x, horizon, x + PANEL.w, horizon, RULE, 0.15),
    ...rotatedCube(x + PANEL.w / 2, horizon, yaw),
    text(x + PANEL.w / 2, PANEL.y + PANEL.h - 5, label, 3.7, 'bold', 'middle')
  ]
})

const pages = [
  [
    ...header(1, 2, [meta(14, 'Sozialform', 'Einzelarbeit'), meta(81.8, 'Zeitvorgabe', '15 Minuten'), title('Grundlagen der Zweipunktperspektive')]),
    // Zeichnung ohne eigene Aufgabe: Quader über Eck mit Horizontlinie, zwei Fluchtpunkten und Fluchtlinien
    ...twoPointDrawing,
    ...section('01', 'Die Zweipunktperspektive mit Fachbegriffen beschreiben', 145, { bold: true }),
    text(25.1, 158, 'Fülle den Lückentext aus. Verwende dafür die Begriffe unten.'),
    ...gapText([
      { n: 'a)', parts: ['Senkrechte Kanten bleiben auch im Bild', [105.2, 145.2], [145.2, '.']] },
      { n: 'b)', parts: ['Die waagerechten Kanten laufen zu', [97, 127], [128.3, 'Fluchtpunkten zusammen.']] },
      { n: 'c)', parts: ['Beide Fluchtpunkte liegen auf der', [94.2, 134.2], [134.2, '.']] },
      { n: 'd)', parts: ['Der Quader steht', [64.7, 104.7], [106, 'zum Betrachter.']] },
      { parts: ['Vorne sieht man deshalb eine Kante und keine Fläche.'] }
    ], 169, 11.9),
    ...terms(225.5, [['zwei', 44.8, 57.11], ['Horizontlinie', 59.21, 86.21], ['über Eck', 88.31, 108.26], ['senkrecht', 110.36, 131.42]]),
    ...section('02', 'Zeichnung beschriften', 242, { bold: true }),
    text(25.1, 255, 'Beschrifte in der obigen Zeichnung die Horizontlinie und beide Fluchtpunkte.'),
    text(25.1, 261.1, 'Zeichne außerdem je eine Fluchtlinie zu jedem Fluchtpunkt farbig nach.')
  ],
  [
    ...header(2, 2, [runs(14, 45.8, 3.175, [{ v: 'Arbeitsblatt' }, { v: 'Grundlagen der Zweipunktperspektive', w: 'bold', gap: 1.6 }])]),
    ...section('03', 'Vom Einpunkt zum Zweipunkt', 51.1, { bold: true }),
    text(25.1, 64.03, 'Stelle den Holzquader vor dich auf den Tisch. Eine Seitenfläche zeigt frontal zu dir.'),
    text(25.1, 70.13, 'Drehe ihn langsam um seine senkrechte Achse, bis du genau auf eine Kante blickst.'),
    text(25.1, 76.23, 'Vergleiche mit den Zeichnungen und ergänze die Sätze mit den passenden Begriffen.'),
    ...panels,
    ...gapText([
      { n: 'a)', parts: ['In Stellung 1 zeichnet man den Quader in der', [115.8, 160.8], [160.8, '.']] },
      { n: 'b)', parts: ['In Stellung 3 zeichnet man den Quader in der', [116.2, 161.2], [161.2, '.']] },
      { n: 'c)', parts: ['Je weiter man den Quader dreht, desto', [103.7, 143.7]] },
      { parts: ['wird seine Vorderseite dargestellt.'] }
    ], 178.33, 11.9),
    ...terms(222.9, [['Zweipunktperspektive', 44.8, 87.57], ['schmaler', 89.67, 109.76], ['Einpunktperspektive', 111.86, 151.81], ['breiter', 153.91, 169.9]])
  ]
]
</script>
<template>
  <ArbeitsblattSeiten title="Grundlagen der Zweipunktperspektive" details="Arbeitsblatt · 2 Seiten · DIN A4 · 15 Minuten" filename="Grundlagen_Zweipunktperspektive.pdf" :pages="pages" />
</template>
