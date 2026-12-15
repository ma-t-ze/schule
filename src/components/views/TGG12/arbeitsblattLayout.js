// Gemeinsames Layout der GMT-Arbeitsblätter (Maße in mm auf DIN A4).
// Dieselbe Beschreibung wird als SVG-Vorschau und als PDF (jsPDF) ausgegeben.
import fontUrl from '../../../assets/fonts/Jost-Regular.ttf?url'
import boldFontUrl from '../../../assets/fonts/Jost-Medium.ttf?url'

export const BODY = 4.233 // 12 pt
export const INK = '#141414'
export const RULE = '#111111'
export const SOFT = '#d6d6d6'
const LOGO = '/designvorlagen/chs.svg'

export const text = (x, y, v, s = BODY, w = 'normal', anchor = 'start') => ({ t: 'text', x, y, v, s, w, anchor })
export const runs = (x, y, s, parts) => ({ t: 'runs', x, y, s, parts })
export const line = (x1, y1, x2, y2, c = RULE, sw = 0.26) => ({ t: 'line', x1, y1, x2, y2, c, sw })
export const box = (x, y, w, h, extra = {}) => ({ t: 'rect', x, y, w, h, fill: 'none', stroke: RULE, sw: 0.26, ...extra })
export const blank = (x1, x2, y) => line(x1, y, x2, y, RULE, 0.26)
// Gefüllte Fläche ohne Kontur (z. B. Schatten in der Lösung)
export const shape = (points, fill) => ({ t: 'shape', points, fill })
export const dot = (x, y, r = 0.75) => ({ t: 'dot', x, y, r })
// Gefülltes Dreieck (z. B. Maßpfeil)
export const tri = points => ({ t: 'tri', points })
// Gedrehter Text (Winkel gegen den Uhrzeigersinn, z. B. 90 für senkrechte Maßzahlen)
export const rotated = (x, y, v, s, angle, anchor = 'middle') => ({ ...text(x, y, v, s, 'normal', anchor), angle })

// Aufgabenkopf: graue Nummernbox und Titel (eine oder mehrere Zeilen)
export const section = (number, title, top, { bold = false } = {}) => [
  box(14, top, 8, 7.4, { fill: '#f1f1ef', stroke: 'none' }),
  text(15.5, top + 5.6, number, BODY, 'bold'),
  ...[].concat(title).map((value, index) => text(25.1, top + 5.3 + index * 6.4, value, 4.41, bold ? 'bold' : 'normal'))
]
export const terms = (y, items) => [
  text(25.1, y + 4.9, 'Begriffe:', BODY, 'bold'),
  ...items.flatMap(([label, x1, x2]) => [box(x1, y, x2 - x1, 7.1), text(x1 + 2.1, y + 4.9, label)])
]
// Lückentext: Zeilen ab Baseline y im Abstand step. Teile: Text (am Zeilenanfang), [x1, x2] = Lücke, [x, Text] = Text an fester Position
export const gapText = (rows, y, step) => rows.flatMap((row, index) => {
  const baseline = y + index * step
  return [
    ...(row.n ? [text(26.3, baseline, row.n, BODY, 'bold')] : []),
    ...row.parts.map(part => typeof part === 'string' ? text(32.5, baseline, part)
      : typeof part[1] === 'number' ? blank(part[0], part[1], baseline + 0.35)
        : text(part[0], baseline, part[1]))
  ]
})
export const header = (page, total, info) => [
  { t: 'image', href: LOGO, x: 88.1, y: 10.3, w: 33.9, h: 13 },
  text(105, 28.84, 'GESTALTUNGS- UND MEDIENTECHNIK', 3.966, 'bold', 'middle'),
  text(105, 35.16, 'Eingangsklasse | CHS | Heckel', 3.7, 'normal', 'middle'),
  line(14, 39.8, 196, 39.8, SOFT, 0.26),
  ...info,
  line(14, 282.6, 196, 282.6, SOFT, 0.26),
  text(14, 287.9, '3TGG1/2 · Gestaltungs- und Medientechnik', 2.91),
  text(196, 287.9, `${page} / ${total}`, 2.91, 'normal', 'end')
]
export const meta = (x, label, value) => runs(x, 45.8, 3.175, [{ v: label }, { v: value, w: 'bold', gap: 1.6 }])
export const title = value => text(14, 56.88, value, 6.615)

// SVG-Grafik für das PDF in ein scharfes PNG umwandeln
async function rasterize(href, width, height, factor = 12) {
  const image = new Image(); image.src = href; await image.decode()
  const canvas = document.createElement('canvas'); canvas.width = Math.round(width * factor); canvas.height = Math.round(height * factor)
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}
const PT = 72 / 25.4
export async function exportPdf(pages, { title: documentTitle, filename }) {
  const [{ jsPDF }, regular, medium] = await Promise.all([import('jspdf'), fetch(fontUrl), fetch(boldFontUrl)])
  if (!regular.ok || !medium.ok) throw new Error('Die Schrift konnte nicht geladen werden.')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  for (const [response, file, style] of [[regular, 'Jost.ttf', 'normal'], [medium, 'JostMedium.ttf', 'bold']]) {
    let binary = ''; for (const byte of new Uint8Array(await response.arrayBuffer())) binary += String.fromCharCode(byte)
    pdf.addFileToVFS(file, btoa(binary)); pdf.addFont(file, 'Jost', style)
  }
  const images = {}
  for (const item of pages.flat()) if (item.t === 'image' && !images[item.href]) images[item.href] = await rasterize(item.href, item.w, item.h)
  pages.forEach((items, index) => {
    if (index) pdf.addPage()
    for (const item of items) {
      if (item.t === 'text') {
        pdf.setFont('Jost', item.w); pdf.setFontSize(item.s * PT); pdf.setTextColor(item.c || INK)
        const align = item.anchor === 'middle' ? 'center' : item.anchor === 'end' ? 'right' : undefined
        if (item.angle) {
          // jsPDF richtet gedrehten Text nicht aus: Startpunkt entlang der Leserichtung verschieben
          const shift = align === 'center' ? pdf.getTextWidth(item.v) / 2 : align === 'right' ? pdf.getTextWidth(item.v) : 0
          const rad = item.angle * Math.PI / 180
          pdf.text(item.v, item.x - shift * Math.cos(rad), item.y + shift * Math.sin(rad), { angle: item.angle })
        } else pdf.text(item.v, item.x, item.y, align ? { align } : undefined)
      } else if (item.t === 'runs') {
        let x = item.x
        for (const part of item.parts) {
          x += part.gap || 0
          pdf.setFont('Jost', part.w || 'normal'); pdf.setFontSize(item.s * PT); pdf.setTextColor(INK)
          pdf.text(part.v, x, item.y); x += pdf.getTextWidth(part.v)
        }
      } else if (item.t === 'line') {
        pdf.setDrawColor(item.c); pdf.setLineWidth(item.sw); pdf.line(item.x1, item.y1, item.x2, item.y2)
      } else if (item.t === 'rect') {
        if (item.fill !== 'none') { pdf.setFillColor(item.fill); pdf.rect(item.x, item.y, item.w, item.h, 'F') }
        if (item.stroke !== 'none') { pdf.setDrawColor(item.stroke); pdf.setLineWidth(item.sw); pdf.rect(item.x, item.y, item.w, item.h, 'S') }
      } else if (item.t === 'poly') {
        pdf.setDrawColor(item.c || RULE); pdf.setLineWidth(item.sw); pdf.setLineJoin('miter')
        for (let i = 1; i < item.points.length; i++) pdf.line(...item.points[i - 1], ...item.points[i])
      } else if (item.t === 'shape') {
        const [first, ...rest] = item.points
        const deltas = rest.map((point, i) => [point[0] - (i ? rest[i - 1][0] : first[0]), point[1] - (i ? rest[i - 1][1] : first[1])])
        pdf.setFillColor(item.fill); pdf.lines(deltas, first[0], first[1], [1, 1], 'F', true)
      } else if (item.t === 'tri') {
        pdf.setFillColor(RULE); pdf.triangle(...item.points.flat(), 'F')
      } else if (item.t === 'dot') {
        pdf.setFillColor(item.c || RULE); pdf.circle(item.x, item.y, item.r, 'F')
      } else if (item.t === 'image') {
        pdf.addImage(images[item.href], 'PNG', item.x, item.y, item.w, item.h)
      }
    }
  })
  pdf.setProperties({ title: documentTitle }); pdf.save(filename)
}
