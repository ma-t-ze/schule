<script setup>
import ArbeitsblattSeiten from './ArbeitsblattSeiten.vue'
import { RULE, text, runs, line, box, dot, shape, section, terms, gapText, header, meta, title } from './arbeitsblattLayout.js'

// Seite 1: Quader 8,5 × 6 × 2,5 hochkant in der Zweipunktperspektive (wie in der Schattenfall-Demo),
// Sonne links hinten oben mit parallelen Lichtstrahlen; der Schlagschatten fällt nach vorne rechts.
// Die Szene wird in 3D berechnet, perspektivisch projiziert und in den Rahmen eingepasst.
// Schattenpunkt = Punkt, in dem der Lichtstrahl durch eine obere Ecke den Boden trifft.
const FRAME = { x: 25.3, y: 63.9, w: 170.6, h: 121.1 }
const YAW = 30 * Math.PI / 180
const u = [Math.cos(YAW), 0, Math.sin(YAW)], v = [-Math.sin(YAW), 0, Math.cos(YAW)]
const WIDTH = 8.5, DEPTH = 2.5, HEIGHT = 6
const SUN = [-0.9, 3.2, 1] // Richtung zur Sonne: links oben, leicht hinten, sehr hoch
const corner = (a, b, y) => [-2 + a * u[0] + b * v[0], y, 24 + a * u[2] + b * v[2]]
const groundShadow = ([x, y, z]) => [x - SUN[0] * y / SUN[1], 0, z - SUN[2] * y / SUN[1]]
const EYE = 13, FOCAL = 100
const raw = ([x, y, z]) => [FOCAL * x / z, -FOCAL * (y - EYE) / z]
const base = [[0, 0], [WIDTH, 0], [WIDTH, DEPTH], [0, DEPTH]] // vorne, rechts, hinten, links
const bottoms3d = base.map(([a, b]) => corner(a, b, 0)), tops3d = base.map(([a, b]) => corner(a, b, HEIGHT))
const shadows3d = tops3d.map(groundShadow)
// Perspektivische Konstruktion: Der Schattenfluchtpunkt liegt auf der Horizontlinie, die Sonne S senkrecht
// darüber. S liegt sehr hoch über dem Rahmen, deshalb fallen die Lichtstrahlen fast parallel von links oben ein.
const footRaw = [FOCAL * SUN[0] / SUN[2], 0]
const allRaw = [...bottoms3d, ...tops3d, ...shadows3d].map(raw).concat([footRaw])
const xs = allRaw.map(p => p[0]), ys = allRaw.map(p => p[1])
const SCALE = Math.min((FRAME.w - 16) / (Math.max(...xs) - Math.min(...xs)), (FRAME.h - 40) / (Math.max(...ys) - Math.min(...ys)))
const OFFSET = [FRAME.x + 7 - SCALE * Math.min(...xs), FRAME.y + 14 + FRAME.h / 2 - SCALE * (Math.max(...ys) + Math.min(...ys)) / 2]
const toFrame = ([x, y]) => [OFFSET[0] + SCALE * x, OFFSET[1] + SCALE * y]
const project = point => toFrame(raw(point))
const [frontBottom, rightBottom, backBottom, leftBottom] = bottoms3d.map(project)
const [frontTop, rightTop, backTop, leftTop] = tops3d.map(project)
const shadowPoints = shadows3d.map(project)
const FOOT = toFrame(footRaw), HORIZON = FOOT[1]
const SUN_IMAGE = toFrame([FOCAL * SUN[0] / SUN[2], -FOCAL * SUN[1] / SUN[2]])
// Lichtstrahl vom Schattenpunkt in Richtung S bis kurz unter den oberen Rahmenrand
const TOP = FRAME.y + 14
const toTop = point => [point[0] + (SUN_IMAGE[0] - point[0]) * (TOP - point[1]) / (SUN_IMAGE[1] - point[1]), TOP]
const SUN_POINT = [FOOT[0], FRAME.y + 7]

const thick = points => ({ t: 'poly', points, sw: 0.7 })
const label = (x, y, value, anchor = 'middle') => text(x, y, value, 3.5, 'bold', anchor)
const lightSource = [
  dot(...SUN_POINT, 1.6),
  ...Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4, c = Math.cos(angle), s = Math.sin(angle)
    return line(SUN_POINT[0] + 2.6 * c, SUN_POINT[1] + 2.6 * s, SUN_POINT[0] + 4.2 * c, SUN_POINT[1] + 4.2 * s, RULE, 0.3)
  }),
  label(SUN_POINT[0] + 6, SUN_POINT[1] + 1.2, 'Lichtquelle', 'start')
]
const horizonAndFoot = [
  line(FRAME.x, HORIZON, FRAME.x + FRAME.w, HORIZON, RULE, 0.15),
  label(FRAME.x + FRAME.w - 2, HORIZON - 2, 'Horizontlinie', 'end'),
  line(FOOT[0], SUN_POINT[1] + 4.5, ...FOOT, RULE, 0.15),
  dot(...FOOT, 0.9), label(FOOT[0] + 2.5, FOOT[1] - 2, 'Schattenfluchtpunkt', 'start')
]
const cube = [
  thick([leftBottom, frontBottom, rightBottom, rightTop, backTop, leftTop, leftBottom, leftTop, frontTop, rightTop]),
  thick([frontTop, frontBottom])
]
const SOLUTION = '#c0392b', LIGHT_RAY = '#d98c00', SHADOW_RAY = '#2f6fb3'
// Umriss des Schlagschattens: konvexe Hülle aus den unteren Ecken und den Schattenpunkten
function convexHull(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = list => list.reduce((hull, p) => { while (hull.length >= 2 && cross(hull.at(-2), hull.at(-1), p) <= 0) hull.pop(); hull.push(p); return hull }, [])
  const lower = half(sorted), upper = half([...sorted].reverse())
  return [...lower.slice(0, -1), ...upper.slice(0, -1)]
}
const bottoms = [frontBottom, rightBottom, backBottom, leftBottom], tops = [frontTop, rightTop, backTop, leftTop]
const shadowOutline = convexHull([...bottoms, ...shadowPoints])
// Schraffur: Linien unter 45° im Abstand von 1,6 mm, auf das konvexe Schattenpolygon zugeschnitten
function hatch(polygon, spacing = 1.6) {
  const values = polygon.map(([x, y]) => y - x)
  const result = []
  for (let c = Math.min(...values) + spacing / 2; c < Math.max(...values); c += spacing) {
    const hits = []
    polygon.forEach((p, i) => {
      const q = polygon[(i + 1) % polygon.length], dp = p[1] - p[0] - c, dq = q[1] - q[0] - c
      if (dp * dq < 0) { const t = dp / (dp - dq); hits.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]) }
    })
    if (hits.length === 2) result.push(line(...hits[0], ...hits[1], RULE, 0.2))
  }
  return result
}
const constructionDrawing = [
  box(FRAME.x, FRAME.y, FRAME.w, FRAME.h),
  ...horizonAndFoot,
  ...hatch(shadowOutline),
  { t: 'poly', points: [...shadowOutline, shadowOutline[0]], sw: 0.4 },
  // Konstruktion: Lichtstrahlen durch die oberen Ecken, Schattenstrahlen von den unteren Ecken, Schattenpunkte
  ...shadowPoints.map(point => line(...point, ...toTop(point), LIGHT_RAY, 0.25)),
  ...shadowPoints.map(point => line(...FOOT, ...point, SHADOW_RAY, 0.25)),
  ...shadowPoints.map(point => dot(...point, 0.7)),
  // Quaderflächen verdecken alles, was hinter dem Quader liegt; die vordere rechte Fläche liegt im Eigenschatten
  shape([leftTop, leftBottom, frontBottom, frontTop], '#ffffff'),
  shape([leftTop, frontTop, rightTop, backTop], '#ffffff'),
  shape([frontTop, frontBottom, rightBottom, rightTop], '#b5b5b5'),
  ...cube,
  // Lichtstrahlen vor dem Quader über die Flächen zeichnen
  ...tops.map((top, i) => line(...top, ...toTop(shadowPoints[i]), LIGHT_RAY, 0.25)),
  ...lightSource
]
const answer = (x, y, value) => ({ ...text(x + 1.5, y - 0.9, value), c: SOLUTION })
// Lösung zu 02: Beschriftung der Zeichnung (weiß hinterlegt, damit sie auf Linien und Schraffur lesbar bleibt)
const along = (p, q, t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]
const tag = ([x, y], value, anchor = 'start') => {
  const width = value.length * 1.75 + 1.6, left = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x
  return [box(left, y - 3.4, width, 4.6, { fill: '#ffffff', stroke: 'none' }), { ...label(left + 0.8, y, value, 'start'), c: SOLUTION }]
}
const frontShadow = shadowPoints[0]
const faceCenter = [frontTop, frontBottom, rightBottom, rightTop].reduce(([x, y], p) => [x + p[0] / 4, y + p[1] / 4], [0, 0])
const outlineCenter = shadowOutline.reduce(([x, y], p) => [x + p[0] / shadowOutline.length, y + p[1] / shadowOutline.length], [0, 0])
const drawingLabels = [
  ...tag(along(frontTop, toTop(shadowPoints[0]), 0.5), 'Lichtstrahl'),
  ...tag((([x, y]) => [x - 2, y + 5])(along(FOOT, frontBottom, 0.55)), 'Schattenstrahl', 'end'),
  ...tag([frontShadow[0] + 2.5, frontShadow[1] + 4], 'Schattenpunkt'),
  ...tag([faceCenter[0], faceCenter[1] + 1.2], 'Eigenschatten', 'middle'),
  ...tag([outlineCenter[0] + 6, outlineCenter[1] + 6], 'Schlagschatten', 'middle')
]

const firstPage = (drawing, answers = []) => [
  ...header(1, 2, [meta(14, 'Sozialform', 'Einzelarbeit'), meta(81.8, 'Zeitvorgabe', '30 Minuten'), title('Grundlagen der Schattenkonstruktion')]),
  // Zeichnung: Quader hochkant, Sonne S, Schattenfluchtpunkt und Schattenkonstruktion
  ...drawing,
  ...section('01', 'Licht und Schatten mit Fachbegriffen beschreiben', 192, { bold: true }),
  text(25.1, 205, 'Sieh dir die Zeichnung an. Fülle den Lückentext mit den Begriffen unten aus.'),
  ...gapText([
    { n: 'a)', parts: ['Die Sonne ist die', [72, 112], [112, '.']] },
    { n: 'b)', parts: ['Die Linie von der Sonne durch eine Ecke heißt', [126, 166], [166, '.']] },
    { n: 'c)', parts: ['Die Fläche, die vom Licht abgewandt ist, liegt im', [133, 173], [173, '.']] },
    { n: 'd)', parts: ['Den Schatten des Quaders auf dem Boden nennt man', [135, 175], [175, '.']] }
  ], 216, 11.9),
  ...terms(263, [['Schlagschatten', 44.8, 76.8], ['Lichtstrahl', 78.9, 102.4], ['Eigenschatten', 104.5, 134.5], ['Lichtquelle', 136.6, 162.6]]),
  ...answers
]
const pages = [
  firstPage(constructionDrawing),
  [
    ...header(2, 2, [runs(14, 45.8, 3.175, [{ v: 'Arbeitsblatt' }, { v: 'Grundlagen der Schattenkonstruktion', w: 'bold', gap: 1.6 }])]),
    ...section('02', 'Die Schattenkonstruktion nachvollziehen', 51.1, { bold: true }),
    text(25.1, 64.03, 'Die Zeichnung auf Seite 1 zeigt, wie der Schlagschatten entsteht:'),
    ...gapText([
      { n: 'a)', parts: ['Die Lichtstrahlen der Sonne fallen fast parallel von links oben ein.'] },
      { n: 'b)', parts: ['Vom Schattenfluchtpunkt gehen Schattenstrahlen durch die unteren Ecken.'] },
      { n: 'c)', parts: ['Lichtstrahl und Schattenstrahl derselben senkrechten Kante schneiden sich'] },
      { parts: ['im Schattenpunkt.'] },
      { n: 'd)', parts: ['Die verbundenen Schattenpunkte bilden den Umriss des Schlagschattens.'] }
    ], 74, 7.5),
    text(25.1, 113.5, 'Fahre einen Lichtstrahl und den passenden Schattenstrahl farbig nach. Beschrifte'),
    text(25.1, 119.6, 'Lichtstrahl, Schattenstrahl, Schattenpunkt, Eigenschatten und Schlagschatten.'),
    ...section('03', 'Schattenwurf konstruieren', 132, { bold: true }),
    text(25.1, 145, 'Du brauchst ein DIN-A3-Blatt, einen Bleistift und ein Lineal.'),
    ...gapText([
      { n: 'a)', parts: ['Zeichne rechts unten auf das Blatt den Holzquader freihand im Maßstab 1:1.'] },
      { n: 'b)', parts: ['Zeichne eine Horizontlinie. Lege links darauf den Schattenfluchtpunkt fest.'] },
      { n: 'c)', parts: ['Setze die Lichtquelle links oben senkrecht über den Schattenfluchtpunkt.'] },
      { n: 'd)', parts: ['Zeichne Lichtstrahlen durch die oberen Ecken und Schattenstrahlen'] },
      { parts: ['durch die unteren Ecken. Die Schnittpunkte sind die Schattenpunkte.'] },
      { n: 'e)', parts: ['Verbinde die Schattenpunkte. Schraffiere den Schlagschatten.'] }
    ], 156, 7.5),
    text(25.1, 204, 'Alle Hilfslinien sollen sichtbar bleiben. Schreibe deinen Namen auf das Blatt.')
  ]
]

const solutionPages = [
  firstPage([...constructionDrawing, ...drawingLabels], [answer(72, 216, 'Lichtquelle'), answer(126, 227.9, 'Lichtstrahl'), answer(133, 239.8, 'Eigenschatten'), answer(135, 251.7, 'Schlagschatten')]),
  pages[1]
]
</script>
<template>
  <ArbeitsblattSeiten title="Grundlagen der Schattenkonstruktion" details="Arbeitsblatt · 2 Seiten · DIN A4 · 30 Minuten" filename="Grundlagen_Schattenkonstruktion.pdf" :pages="pages" :solution-pages="solutionPages" />
</template>
