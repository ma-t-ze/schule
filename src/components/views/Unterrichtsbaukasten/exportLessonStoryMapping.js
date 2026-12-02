import { storyMappingGrid, storyPhaseHeading, storyPhaseContent, storyInline } from './storyMapping.js'
import { displayDramaturgyTask, dramaturgyInfo } from './dramaturgy.js'
import { timeForTask, taskWidthMinutes } from './storyTiming.js'
import fontUrl from '../../../assets/fonts/Roboto-Regular.ttf?url'

function plain(text) {
  const flatten = tokens => tokens.map(token => token.children ? flatten(token.children) : (token.text || '')).join('')
  return flatten(storyInline(text)).trim()
}
export function storyPdfData(map) {
  const grid = storyMappingGrid(map)
  const columns = grid.phases.flatMap(phase => phase.tasks.length ? phase.tasks.map(task => ({ phase: storyPhaseHeading(phase.title), title: displayDramaturgyTask(task.title), number: task.displayNumber, minutes: timeForTask(map, task.title), weight: taskWidthMinutes(map, task), subtasks: task.subtasks.map(subtask => `${subtask.number} ${plain(subtask.text)}`), peak: dramaturgyInfo(task.title)?.title === 'Höhepunkt' })) : [{ phase: storyPhaseHeading(phase.title), title: '', number: '', minutes: null, weight: 6, subtasks: [], peak: false }])
  return { title: plain(map.title), phases: grid.phases.map(phase => ({ title: storyPhaseHeading(phase.title), text: plain(storyPhaseContent(phase.title)), span: phase.span })), columns }
}
export async function exportLessonStoryMapping(map) {
  const data = storyPdfData(map)
  if (!data.columns.length) throw new Error('Das Storymapping enthält noch keine Aktivitäten.')
  const [{ jsPDF }, { default: autoTable }, response] = await Promise.all([import('jspdf'), import('jspdf-autotable'), fetch(fontUrl)])
  if (!response.ok) throw new Error('Die Schrift konnte nicht geladen werden.')
  const bytes = new Uint8Array(await response.arrayBuffer()); let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  pdf.addFileToVFS('Roboto.ttf', btoa(binary)); pdf.addFont('Roboto.ttf', 'Roboto', 'normal'); pdf.setFont('Roboto')
  pdf.setProperties({ title: `Storymapping · ${data.title}` })
  pdf.setFontSize(15); pdf.text(pdf.splitTextToSize(data.title || 'Storymapping', 270), 12, 14)
  const titleHeight = pdf.splitTextToSize(data.title || 'Storymapping', 270).length * 6
  const maxColumns = 6
  for (let first = 0; first < data.columns.length; first += maxColumns) {
    if (first) pdf.addPage()
    const group = data.columns.slice(first, first + maxColumns)
    let globalIndex = 0
    const phaseHeaders = []
    for (const phase of data.phases) {
      const from = Math.max(globalIndex, first), to = Math.min(globalIndex + phase.span, first + group.length)
      if (to > from) phaseHeaders.push({ content: phase.text ? `${phase.title}\n${phase.text}` : phase.title, colSpan: to - from, styles: { fillColor: [168, 202, 128], textColor: [24, 46, 31] } })
      globalIndex += phase.span
    }
    const taskHeaders = group.map(item => ({ content: `${item.number ? `${item.number}. ` : ''}${plain(item.title)}${item.minutes ? `\n${item.minutes} Min.` : ''}`, styles: { fillColor: [145, 201, 223], textColor: [28, 57, 70] } }))
    const rowCount = Math.max(1, ...group.map(item => item.subtasks.length))
    const body = Array.from({ length: rowCount }, (_, index) => group.map(item => item.subtasks[index] || ''))
    const totalWeight = group.reduce((sum, item) => sum + item.weight, 0)
    const widths = group.map(item => 273 * item.weight / totalWeight)
    const columnStyles = Object.fromEntries(widths.map((width, index) => [index, { cellWidth: width }]))
    const commonTable = { margin: { left: 12, right: 12, top: 16, bottom: 14 }, theme: 'grid', columnStyles, styles: { font: 'Roboto', fontStyle: 'normal', fontSize: 8.5, cellPadding: 2.5, overflow: 'linebreak', valign: 'top', textColor: [30, 39, 38], lineColor: [190, 204, 194], fillColor: [255, 246, 198] }, headStyles: { font: 'Roboto', fontStyle: 'normal', fontSize: 9, halign: 'center', valign: 'middle' } }
    autoTable(pdf, { ...commonTable, startY: first ? 16 : 14 + titleHeight, head: [phaseHeaders, taskHeaders], body, showHead: 'everyPage', rowPageBreak: 'auto' })
    const peakIndex = group.findIndex(item => item.peak)
    if (peakIndex >= 0) {
      let y = pdf.lastAutoTable.finalY + 9
      if (y + 40 > 194) {
        pdf.addPage()
        autoTable(pdf, { ...commonTable, startY: 16, head: [phaseHeaders, taskHeaders], body: [], showHead: 'firstPage' })
        y = pdf.lastAutoTable.finalY + 9
      }
      const start = 12, end = 285
      const peak = start + widths.slice(0, peakIndex).reduce((sum, width) => sum + width, 0) + widths[peakIndex] / 2
      const top = y + 3, bottom = y + 32
      pdf.setFillColor(232, 243, 248); pdf.setDrawColor(87, 155, 185); pdf.setLineWidth(.7)
      pdf.path([{ op: 'm', c: [start, bottom] }, { op: 'c', c: [start + (peak-start)*.42, bottom, start + (peak-start)*.72, top, peak, top] }, { op: 'c', c: [peak + (end-peak)*.4, top, peak + (end-peak)*.32, bottom, end, bottom] }, { op: 'l', c: [end, bottom + 1] }, { op: 'l', c: [start, bottom + 1] }, { op: 'h', c: [] }]); pdf.fillStroke()
      pdf.setFillColor(87, 155, 185); pdf.circle(peak, top, 1.3, 'F'); pdf.setTextColor(34, 52, 59); pdf.setFontSize(8); pdf.text('Höhepunkt', peak, top + 5, { align: 'center' })
    }
  }
  const pages = pdf.getNumberOfPages()
  for (let page = 1; page <= pages; page++) { pdf.setPage(page); pdf.setFontSize(8); pdf.setTextColor(90); pdf.text(`Storymapping · ${page} / ${pages}`, 285, 204, { align: 'right' }) }
  pdf.save('Storymapping.pdf')
}
