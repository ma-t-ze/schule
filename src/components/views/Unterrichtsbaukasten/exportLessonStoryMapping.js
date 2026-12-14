import { storyMappingGrid, storyPhaseHeading, storyPhaseContent, storyInline } from './storyMapping.js'
import { displayDramaturgyTask, dramaturgyInfo } from './dramaturgy.js'
import { timeForTask } from './storyTiming.js'
import fontUrl from '../../../assets/fonts/Roboto-Regular.ttf?url'
import boldFontUrl from '../../../assets/fonts/Roboto-Bold.ttf?url'

function plain(text) {
  const flatten = tokens => tokens.map(token => token.children ? flatten(token.children) : (token.text || '')).join('')
  return flatten(storyInline(text)).trim()
}
export function storyPdfData(map) {
  const grid = storyMappingGrid(map)
  const ownCards = (phase, label) => { try { const row = map.extraRows?.find(item => item.label === label); const items = JSON.parse(row?.values.find(value => value.phase === phase.title)?.text || '[]'); return Array.isArray(items) ? items : [] } catch { return [] } }
  const ownTasks = phase => ownCards(phase, 'Eigene Taskkarten')
  const ownActivities = phase => ownCards(phase, 'Eigene Aktivitätskarten')
  const widthTasks = grid.phases.flatMap(phase => phase.tasks.length ? phase.tasks : [null])
  const weights = widthTasks.map(() => 1)
  const columns = []
  const phases = []
  let originalIndex = 0
  for (const phase of grid.phases) {
    const activities = ownActivities(phase), tasks = ownTasks(phase)
    const structureRow = map.extraRows?.find(row => row.label === 'Eigene Spaltenstruktur')
    let structure; try { structure = JSON.parse(structureRow?.values.find(value => value.phase === phase.title)?.text || 'null') } catch { structure = null }
    if (!Array.isArray(structure) || !structure.length) structure = Array.from({ length: Math.max(1, phase.tasks.length, tasks.length) }, (_, index) => ({ activity: Math.min(index, Math.max(0, phase.tasks.length - 1)), original: index < phase.tasks.length ? index : null }))
    const count = structure.length
    const extraRow = map.extraRows?.find(row => row.label === 'Eigene zusätzliche Subtasks')
    let additional = {}; try { additional = JSON.parse(extraRow?.values.find(value => value.phase === phase.title)?.text || '{}') } catch { /* No additional cards. */ }
    phases.push({ title: storyPhaseHeading(phase.title), text: plain(storyPhaseContent(phase.title)), span: count })
    for (let index = 0; index < count; index++) {
      const item = structure[index], task = item.original == null ? null : phase.tasks[item.original]
      columns.push({ activityKey: `${phase.phaseIndex}-${item.activity}`, ownActivity: activities[index] === undefined ? 'Aktivität' : activities[index], ownTask: tasks[index] === undefined ? 'Task' : tasks[index], phase: storyPhaseHeading(phase.title), title: task ? displayDramaturgyTask(task.title) : '', number: task?.displayNumber || '', minutes: task ? timeForTask(map, task.title) : null, weight: 1, subtasks: task ? task.subtasks.map(subtask => `${subtask.number} ${plain(subtask.text)}`) : (additional[index] || []).map(plain), peak: task ? dramaturgyInfo(task.title)?.title === 'Höhepunkt' : false })
    }
    originalIndex += Math.max(1, phase.tasks.length)
  }
  if (columns.length) columns[0].ownActivity = columns[0].ownActivity && columns[0].ownActivity !== 'Aktivität' ? `Exposition: Der Einstieg\n${plain(columns[0].ownActivity)}` : 'Exposition: Der Einstieg'
  const secondActivity = columns.find(column => column.activityKey !== columns[0]?.activityKey)
  if (secondActivity) secondActivity.ownActivity = secondActivity.ownActivity && secondActivity.ownActivity !== 'Aktivität' ? `Steigende Handlung: Erarbeitung\n${plain(secondActivity.ownActivity)}` : 'Steigende Handlung: Erarbeitung'
  const activityKeys = [...new Set(columns.map(column => column.activityKey))]
  const thirdActivity = columns.find(column => column.activityKey === activityKeys[2])
  if (thirdActivity) thirdActivity.ownActivity = thirdActivity.ownActivity && thirdActivity.ownActivity !== 'Aktivität' ? `Höhep.: Erkenntnis vgl.\n${plain(thirdActivity.ownActivity)}` : 'Höhep.: Erkenntnis vgl.'
  const fourthActivity = columns.find(column => column.activityKey === activityKeys[3])
  if (fourthActivity) fourthActivity.ownActivity = fourthActivity.ownActivity && fourthActivity.ownActivity !== 'Aktivität' ? `Festigung, Lernzielkontrolle\n${plain(fourthActivity.ownActivity)}` : 'Festigung, Lernzielkontrolle'
  const fifthActivity = columns.find(column => column.activityKey === activityKeys[4])
  if (fifthActivity) fifthActivity.ownActivity = fifthActivity.ownActivity && fifthActivity.ownActivity !== 'Aktivität' ? `Abschluss & Ausblick\n${plain(fifthActivity.ownActivity)}` : 'Abschluss & Ausblick'
  return { title: plain(map.title), subtitle: plain(map.subtitle || ''), phases, columns }
}
export async function exportLessonStoryMapping(map) {
  const data = storyPdfData(map)
  if (!data.columns.length) throw new Error('Das Storymapping enthält noch keine Aktivitäten.')
  const [{ jsPDF }, { default: autoTable }, response, boldResponse] = await Promise.all([import('jspdf'), import('jspdf-autotable'), fetch(fontUrl), fetch(boldFontUrl)])
  if (!response.ok || !boldResponse.ok) throw new Error('Die Schrift konnte nicht geladen werden.')
  const bytes = new Uint8Array(await response.arrayBuffer()); let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  pdf.addFileToVFS('Roboto.ttf', btoa(binary)); pdf.addFont('Roboto.ttf', 'Roboto', 'normal')
  const boldBytes = new Uint8Array(await boldResponse.arrayBuffer()); let boldBinary = ''
  for (const byte of boldBytes) boldBinary += String.fromCharCode(byte)
  pdf.addFileToVFS('Roboto-Bold.ttf', btoa(boldBinary)); pdf.addFont('Roboto-Bold.ttf', 'Roboto', 'bold'); pdf.setFont('Roboto')
  pdf.setProperties({ title: `Storymapping · ${data.title}` })
  pdf.setFontSize(16)
  const title = pdf.splitTextToSize(data.title || 'Storymapping', 180)
  pdf.text(title, 15, 17)
  let headingEnd = 17 + title.length * 7
  if (data.subtitle) {
    pdf.setFontSize(12)
    const subtitle = pdf.splitTextToSize(data.subtitle, 180)
    pdf.text(subtitle, 15, headingEnd - 1)
    headingEnd += subtitle.length * 6
  }
  const rows = []
  let activityKey = null, activityNumber = 0, taskNumber = 0
  for (const column of data.columns) {
    if (column.activityKey !== activityKey) {
      activityKey = column.activityKey; activityNumber++; taskNumber = 0
      if (column.ownActivity != null) {
        const [heading, ...description] = plain(column.ownActivity).split('\n')
        rows.push([{ colSpan: 2, content: `${activityNumber}. ${heading}`, styles: { fontStyle: 'bold', fontSize: 13, cellPadding: { top: 8, bottom: 5, left: 0, right: 0 } } }])
        if (description.length) rows.push([{ content: 'Activity:', styles: { fontStyle: 'bold' } }, { content: description.join('\n') }])
      }
    }
    taskNumber++
    const number = `${activityNumber}.${taskNumber}`
    if (column.ownTask != null) rows.push([{ colSpan: 2, content: `Task ${number} – ${plain(column.ownTask)}`, styles: { fontStyle: 'bold', fontSize: 11, cellPadding: { left: 0, right: 0, top: 6, bottom: 2 } } }])
    column.subtasks.forEach((text, index) => rows.push([{ content: `• Subtask ${number}.${index + 1}:`, styles: { fontStyle: 'bold', cellPadding: { left: 5, right: 1, top: 2, bottom: 2 } } }, { content: text.replace(/^\s*\d+(?:\.\d+)+\.?\s+/, ''), styles: { cellPadding: { left: 1, right: 0, top: 2, bottom: 2 } } }]))
  }
  autoTable(pdf, { startY: headingEnd, margin: { left: 15, right: 15, top: 15, bottom: 15 }, theme: 'plain', body: rows, columnStyles: { 0: { cellWidth: 35 }, 1: { cellWidth: 'auto' } }, styles: { font: 'Roboto', fontStyle: 'normal', fontSize: 10, textColor: [38, 38, 38], overflow: 'linebreak', cellPadding: 3 } })
  pdf.save('Storymapping.pdf')
}
