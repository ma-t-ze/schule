// Hampelmann für die Schülerfiguren im Weihnachtsplakat (Version 2).
// Lädt ein Figurteil (SVG), macht den Hintergrund transparent und zerlegt Körper und Beine in Ebenen:
// Mitte (steht still), linke und rechte Seite (Arme bzw. Beine, drehen sich um Schulter bzw. Hüfte).
// Kopf: nur Hintergrund entfernen, eigene Animation bleibt. Körper und Beine: eigene Animationen aus.
// Die SVG-Dateien selbst bleiben unverändert; erzeugt werden Blob-URLs.

const NOT_GRAPHIC = new Set(['defs', 'style', 'title', 'desc', 'clippath', 'mask', 'metadata', 'script', 'lineargradient', 'radialgradient', 'filter', 'pattern', 'symbol', 'marker', 'animate', 'animatetransform', 'animatemotion', 'set'])
const CONTAINERS = new Set(['g', 'a', 'switch'])
const LEAVES = new Set(['path', 'rect', 'ellipse', 'circle', 'polygon', 'polyline', 'line', 'use', 'image', 'text'])

// Korrekturen, wo die automatische Zuordnung danebenliegt. Schlüssel: Vorname_Nachname aus dem Dateinamen.
// Werte: CSS-Selektoren im SVG, die fest einer Ebene zugeordnet werden (static, left, right); optional pivot: { left, right } als fester Drehpunkt.
export const overrides = {
  koerper: {
    // Ärmel und Pullover sind eine gemeinsame Form: Arme können nicht getrennt schwingen, Körper bleibt ganz stehen
    Elena_Graf: { static: ['#Koerper'] },
    // Kordel der Jacke hängt vom Kragen, gehört nicht zum Arm
    // Fellstrich links am Saum (Vector_163) gehört zum Rumpf, nicht zum Arm
    Marharyta_Lyzlova: { static: ['#Vector_11', '#Vector_12', '#Vector_163'] },
    // Feenflügel bleiben am Rücken stehen (Flügel und ihre Umrisslinie)
    Kerstin_Thomas: { static: ['path[fill="#FAD3F8"]', 'path[fill="#FAD3F8"] + path'] },
    // Jackenflügel, Saum- und Kragenfell gehören zum Rumpf
    // Arme als ganze Gruppen; Rumpf (Seitenstreifen, Schulterkappen) bleibt stehen, sonst standen die Streifen schräg unter den Armen
    Lennox_Goehner: { left: ['#Group_259'], right: ['#Group_261'], static: ['#Group_260'] },
    Luca_Lisske: { static: ['#Polygon_3', '#Polygon_4', '#Vector_6', '#Vector_7', '#Ellipse_62', '#Ellipse_69', ...[140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150].map(n => `#Ellipse_${n}`)] }
  },
  beine: {
    // Hose ist eine Form über beide Beine: im SVG dreifach zugeschnitten (Bund, links, rechts); Drehpunkt fest an der Hüfte,
    // weil die Maße der zugeschnittenen Hälften sonst die ganze Hose umfassen. pivot: Drehpunkt in Prozent der Bildfläche
    Charlotte_Bartel: { static: ['#hose_bund', '#hose_fuellung', '#tail', '#tail_2'], left: ['#hose_links'], right: ['#hose_rechts'], pivot: { left: '40.3% 10%', right: '59.7% 10%' } },
    // Rock samt Seitenfalten bleibt stehen, nur Hosenbeine und Schuhe schwingen
    Elena_Graf: { static: ['#Rock'] },
    // Beine als ganze Gruppen (Gruppe „bein_limks“ ist das rechte Bein); Hüfte, Mittelnaht, Taschenstreifen und Schwanz bleiben stehen
    Luca_Lisske: { left: ['#Group_278'], right: ['#bein_limks'], static: ['#Group_277', '#Rectangle_7', '#Vector_16', '#Rectangle_15', '#Rectangle_11', '#Rectangle_12'] }
  }
}

// Ganzflächige Rechtecke (Hintergründe) entfernen
function removeBackgrounds(svg, width, height) {
  for (const rect of [...svg.querySelectorAll('rect')]) {
    if (rect.closest('defs, clipPath, mask, pattern, symbol, marker')) continue
    const transform = rect.getAttribute('transform') || ''
    const shift = transform.match(/^\s*translate\(\s*([-\d.e]+)(?:[\s,]+([-\d.e]+))?\s*\)\s*$/)
    if (transform && !shift) continue
    const number = name => parseFloat(rect.getAttribute(name)) || 0
    const x = number('x') + (shift ? parseFloat(shift[1]) : 0)
    const y = number('y') + (shift ? parseFloat(shift[2] || 0) : 0)
    if (x <= 0 && y <= 0 && x + number('width') >= width && y + number('height') >= height) rect.remove()
  }
}

// Eigene Animationen ausschalten (CSS-Keyframes und SMIL).
// Ausnahme: Elemente mit der Klasse „eigene-animation“ behalten ihre Animation (z. B. sich drehende Sterne).
function stopOwnAnimations(svg) {
  for (const element of [...svg.querySelectorAll('animate, animateTransform, animateMotion, set')]) element.remove()
  const style = svg.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'style')
  style.textContent = '*:not(.eigene-animation){animation:none!important;transition:none!important}'
  svg.append(style)
}

const toUrl = svg => URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }))
const isGraphic = element => element.namespaceURI === 'http://www.w3.org/2000/svg' && !NOT_GRAPHIC.has(element.localName.toLowerCase())
const jackId = element => element.getAttribute('data-jack')

const TIMING_KEYS = new Set(['offset', 'easing', 'composite', 'computedOffset'])
const kebab = name => name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())

// SVG kurz unsichtbar in einen Shadow-Root einsetzen (Stile bleiben dort gekapselt).
// Alle Animationen auf ihr erstes Bild anhalten: Figma legt die Lage vieler Teile nur in den Keyframes ab.
// Ergebnis: Lage aller Elemente in viewBox-Einheiten und die eingefrorenen Werte je animiertem Element.
function inspect(svg, width, height) {
  const live = document.importNode(svg, true)
  live.setAttribute('width', width)
  live.setAttribute('height', height)
  const host = document.createElement('div')
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${width}px;height:${height}px;visibility:hidden;pointer-events:none;overflow:hidden`
  host.attachShadow({ mode: 'open' }).append(live)
  document.body.append(host)
  live.pauseAnimations?.()
  live.setCurrentTime?.(0)
  const frozen = new Map()
  for (const element of live.querySelectorAll('[data-jack]')) {
    const animations = element.getAnimations?.() || []
    if (!animations.length) continue
    const properties = new Set()
    for (const animation of animations) {
      animation.pause()
      animation.currentTime = Math.max(0, animation.effect?.getTiming().delay || 0)
      for (const frame of animation.effect?.getKeyframes() || []) for (const name of Object.keys(frame)) if (!TIMING_KEYS.has(name)) properties.add(kebab(name))
    }
    const computed = getComputedStyle(element)
    if (properties.has('transform')) properties.add('transform-origin')
    frozen.set(jackId(element), [...properties].map(name => [name, computed.getPropertyValue(name)]).filter(([, value]) => value))
  }
  const origin = live.getBoundingClientRect()
  const boxes = new Map()
  for (const element of live.querySelectorAll('[data-jack]')) {
    const r = element.getBoundingClientRect()
    boxes.set(jackId(element), { left: r.left - origin.left, right: r.right - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top, width: r.width, height: r.height, tag: element.tagName.toLowerCase(), children: [...element.children].filter(isGraphic).map(child => jackId(child)) })
  }
  host.remove()
  return { boxes, frozen }
}

// Eingefrorene Werte als Inline-Stil übernehmen, danach alle Animationen aus
function freeze(svg, frozen) {
  for (const element of svg.querySelectorAll('[data-jack]')) {
    const values = frozen.get(jackId(element))
    if (!values?.length) continue
    const own = element.getAttribute('style')
    element.setAttribute('style', (own ? own.replace(/;?\s*$/, ';') : '') + values.map(([name, value]) => `${name}:${value}`).join(';'))
  }
  stopOwnAnimations(svg)
}

// Rumpf für die Arme: hohe Formen, die über die Bildmitte reichen
function torsoOf(boxes, width, height) {
  const middle = width / 2
  let left = Infinity
  let right = -Infinity
  for (const box of boxes.values()) {
    if (!LEAVES.has(box.tag) || box.height < 0.45 * height || box.width > 0.75 * width) continue
    if (box.left < middle - 8 && box.right > middle + 8) { left = Math.min(left, box.left); right = Math.max(right, box.right) }
  }
  return Number.isFinite(left) ? { left, right } : { left: width * 0.39, right: width * 0.61 }
}

function classify(boxes, rootId, key, width, height) {
  const middle = width / 2
  const torso = key === 'koerper' ? torsoOf(boxes, width, height) : null
  const reach = torso ? 0.15 * (torso.right - torso.left) : 0
  const kinds = new Map()
  const side = box => {
    if (key === 'beine') {
      if (box.right <= middle + 8) return 'left'
      if (box.left >= middle - 8) return 'right'
      return 'cross'
    }
    const center = (box.left + box.right) / 2
    if (box.left < torso.left && box.right > torso.right) return 'cross'
    if (center < torso.left + reach && box.left < torso.left) return 'left'
    if (center > torso.right - reach && box.right > torso.right) return 'right'
    return 'static'
  }
  const visit = id => {
    for (const childId of boxes.get(id).children) {
      const box = boxes.get(childId)
      const outside = box.right < 0 || box.left > width || box.bottom < 0 || box.top > height
      if (outside || (box.width === 0 && box.height === 0)) { kinds.set(childId, 'static'); continue }
      const kind = side(box)
      if (kind === 'cross' && CONTAINERS.has(box.tag) && box.children.length) visit(childId)
      else kinds.set(childId, kind === 'cross' ? 'static' : kind)
    }
  }
  visit(rootId)
  if (torso) keepArmsTogether(boxes, kinds, torso)
  return kinds
}

// Arme: Gruppen bis zu den Einzelformen auflösen und nur das zusammenhängende Hauptstück drehen.
// Abgetrennte kleine Stücke am Rumpf (Saum-Bommel, Kragenfell) bleiben stehen.
function keepArmsTogether(boxes, kinds, torso) {
  const spread = (id, kind) => {
    const box = boxes.get(id)
    if (CONTAINERS.has(box.tag) && box.children.length) { kinds.delete(id); for (const child of box.children) spread(child, kind) }
    else kinds.set(id, kind)
  }
  for (const [id, kind] of [...kinds]) if (kind !== 'static') spread(id, kind)
  const near = (a, b, margin) => a.left - margin <= b.right && b.left - margin <= a.right && a.top - margin <= b.bottom && b.top - margin <= a.bottom
  const margin = 0.15 * (torso.right - torso.left)
  for (const side of ['left', 'right']) {
    const ids = [...kinds].filter(([id, kind]) => kind === side && (boxes.get(id).width || boxes.get(id).height)).map(([id]) => id)
    if (!ids.length) continue
    const area = id => boxes.get(id).width * boxes.get(id).height
    ids.sort((a, b) => area(b) - area(a))
    const main = new Set([ids[0]])
    for (let grown = true; grown;) {
      grown = false
      for (const id of ids) if (!main.has(id) && [...main].some(other => near(boxes.get(id), boxes.get(other), 3))) { main.add(id); grown = true }
    }
    for (const id of ids) {
      if (main.has(id)) continue
      const box = boxes.get(id)
      const center = (box.left + box.right) / 2
      if (center > torso.left - margin && center < torso.right + margin) kinds.set(id, 'static')
    }
  }
}

// Drehpunkt in Prozent: Schulter (oben, zum Rumpf hin) bzw. Hüfte (oben, Mitte des Beins)
function pivotOf(boxes, ids, kind, key, width, height) {
  const list = ids.map(id => boxes.get(id)).filter(box => (box.width || box.height) && box.right >= 0 && box.left <= width)
  const left = Math.max(0, Math.min(...list.map(box => box.left)))
  const right = Math.min(width, Math.max(...list.map(box => box.right)))
  const top = Math.max(0, Math.min(...list.map(box => box.top)))
  const bottom = Math.min(height, Math.max(...list.map(box => box.bottom)))
  let x, y
  if (key === 'beine') { x = (left + right) / 2; y = top }
  else {
    const inset = Math.min(0.15 * (right - left), 20)
    x = kind === 'left' ? right - inset : left + inset
    y = top + Math.min(0.2 * (bottom - top), 25)
  }
  return `${(x / width * 100).toFixed(2)}% ${(y / height * 100).toFixed(2)}%`
}

// Ergebnis: Ebenen in Zeichenreihenfolge, je { src, kind: 'static' | 'left' | 'right', origin }
export async function buildPart(url, key, figureId = '') {
  const text = await (await fetch(url)).text()
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const svg = doc.documentElement
  const [, , width, height] = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number)
  if (!width || !height) return [{ src: url, kind: 'static' }]
  removeBackgrounds(svg, width, height)
  if (key === 'kopf') return [{ src: toUrl(svg), kind: 'static' }]
  // Alle Elemente nummerieren, damit Messung (Kopie im Dokument) und Ausgabe zusammenpassen
  let counter = 0
  svg.setAttribute('data-jack', 'root')
  for (const element of svg.querySelectorAll('*')) element.setAttribute('data-jack', String(counter++))
  const { boxes, frozen } = inspect(svg, width, height)
  freeze(svg, frozen)
  if (!boxes.has('root')) boxes.set('root', { children: [...svg.children].filter(isGraphic).map(child => jackId(child)) })
  const kinds = classify(boxes, 'root', key, width, height)
  for (const [kind, selectors] of Object.entries(overrides[key][figureId] || {})) {
    if (kind === 'pivot') continue
    for (const selector of selectors) for (const element of svg.querySelectorAll(selector)) {
      // Feste Zuordnung gilt für das Element; seine Nachkommen verlieren eigene Zuordnungen
      for (const inner of element.querySelectorAll('[data-jack]')) kinds.delete(jackId(inner))
      kinds.set(jackId(element), kind)
    }
  }
  // Feste Teile, die im Original hinter allen Armen bzw. Beinen liegen, kommen in eine eigene hintere Ebene
  const firstMoving = Math.min(...[...kinds].filter(([, kind]) => kind !== 'static').map(([id]) => Number(id)))
  for (const [id, kind] of kinds) if (kind === 'static' && Number(id) < firstMoving) kinds.set(id, 'behind')
  const groups = { behind: [], static: [], left: [], right: [] }
  for (const [id, kind] of kinds) groups[kind].push(id)
  const firstIndex = ids => Math.min(...ids.map(id => Number(id)))
  const layers = Object.entries(groups)
    .filter(([kind, ids]) => ids.length && (kind === 'static' || kind === 'behind' || ids.some(id => boxes.get(id)?.width)))
    .sort(([, a], [, b]) => firstIndex(a) - firstIndex(b))
    .map(([kind, ids]) => {
      const copy = svg.cloneNode(true)
      for (const element of [...copy.querySelectorAll('[data-jack]')]) {
        const own = kinds.get(jackId(element))
        if (own && own !== kind) element.remove()
      }
      const moving = kind === 'left' || kind === 'right'
      return { src: toUrl(copy), kind: moving ? kind : 'static', origin: moving ? overrides[key][figureId]?.pivot?.[kind] || pivotOf(boxes, ids, kind, key, width, height) : null }
    })
  return layers.length ? layers : [{ src: toUrl(svg), kind: 'static' }]
}
