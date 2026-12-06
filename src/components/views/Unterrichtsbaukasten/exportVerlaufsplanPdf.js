// PDF-Export des Verlaufsplans: A4 quer wie die Vorlage, Text bleibt Text, Fettschrift auch innerhalb von Zellen.
import fontUrl from '../../../assets/fonts/Roboto-Regular.ttf?url'
import boldFontUrl from '../../../assets/fonts/Roboto-Bold.ttf?url'
import { PAGE, FONT_SIZE, PADDING, BORDER, lineHeightFor, paginate } from './verlaufsplanPdfLayout.js'

async function loadFont(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Die Schrift konnte nicht geladen werden.')
  const bytes = new Uint8Array(await response.arrayBuffer())
  let binary = ''
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  return btoa(binary)
}

// Zeichen, die die eingebaute Schrift Helvetica (WinAnsi) darstellen kann
const WIN_ANSI_EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'
function helveticaCanRender(tables) {
  const text = tables.flatMap(table => [...table.headers, ...table.rows.flat()]).join('')
    .replace(/<[^>]*>/g, '').replace(/&(lt|gt|amp|quot|#39|nbsp);/g, ' ').replace(/[\u2217\u2011]/g, '-') // wie htmlToRuns
  for (const char of text) {
    const code = char.codePointAt(0)
    if (char === '\n' || (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRA.includes(char)) continue
    return false
  }
  return true
}

/** tables: exportData() aus dem Verlaufsplan. Lädt die PDF herunter. */
export async function exportVerlaufsplanPdf(tables, fileName = 'Verlaufsplan.pdf') {
  if (!Array.isArray(tables) || !tables.length) throw new Error('Der Verlaufsplan enthält keine Tabellen.')
  // Helvetica hat die Zeichenbreiten von Arial (Schrift der Vorlage) und bricht daher wie die Vorlage um.
  // Nur wenn Zeichen außerhalb von WinAnsi vorkommen, wird Roboto eingebettet.
  const useHelvetica = helveticaCanRender(tables)
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  let family = 'helvetica'
  if (!useHelvetica) {
    const [regular, bold] = await Promise.all([loadFont(fontUrl), loadFont(boldFontUrl)])
    pdf.addFileToVFS('Roboto.ttf', regular); pdf.addFont('Roboto.ttf', 'Roboto', 'normal')
    pdf.addFileToVFS('Roboto-Bold.ttf', bold); pdf.addFont('Roboto-Bold.ttf', 'Roboto', 'bold')
    family = 'Roboto'
  }
  pdf.setFontSize(FONT_SIZE)
  pdf.setProperties({ title: fileName.replace(/\.pdf$/i, '') })
  const measure = (text, isBold) => { pdf.setFont(family, isBold ? 'bold' : 'normal'); return pdf.getTextWidth(text) }
  const pages = paginate(tables, measure)
  pdf.setLineWidth(BORDER)
  pdf.setDrawColor(0)
  pdf.setTextColor(0)
  pages.forEach((items, pageIndex) => {
    if (pageIndex > 0) pdf.addPage()
    for (const item of items) {
      let x = PAGE.margin
      const top = PAGE.margin + item.y
      item.cells.forEach(({ lines, size }, column) => {
        const width = item.widths[column]
        pdf.rect(x, top, width, item.height)
        const lineHeight = lineHeightFor(size)
        const fontHeight = size * 0.3528
        pdf.setFontSize(size)
        // Kopfzeilen vertikal mittig, Inhalte oben (wie die Vorlage)
        const textHeight = lines.length * lineHeight
        const startY = item.kind === 'header' ? top + (item.height - textHeight) / 2 : top + PADDING
        lines.forEach((parts, lineIndex) => {
          const baseline = startY + lineIndex * lineHeight + (lineHeight - fontHeight) / 2 + fontHeight * 0.8
          for (const part of parts) {
            if (!part.text) continue
            pdf.setFont(family, part.bold ? 'bold' : 'normal')
            pdf.text(part.text, x + PADDING + part.x, baseline)
          }
        })
        x += width
      })
    }
  })
  pdf.save(fileName)
}
