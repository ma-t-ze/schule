// Übernimmt eine hierarchische Liste (1 Phase, 1.1 Task, 1.1.1 Subtask) ins Storymapping.
// Beispielzeilen: „1 Einstieg (ca. 5 Min.)“, „1.1 Zielperspektive“, „1.1.1 Beispielseite am Beamer“.

import { parseStoryMapping, storyTableCells } from './storyMapping.js'
import { dramaturgyInfo } from './dramaturgy.js'
import { emptyStoryMapping } from './prompts.js'

const itemPattern = /^\s*(?:[-*•]\s+)?(?:#+\s*)?(\d+(?:\.\d+){0,2})\.?\)?\s+(.+?)\s*$/
const minutesPattern = /\s*\(\s*(?:ca\.?\s*)?(\d+(?:[.,]\d+)?)\s*Min(?:uten|\.)?\s*\)\s*$/i

export function parseHierarchicalList(source) {
  const phases = []
  let title = ''
  let last = null
  for (const raw of String(source || '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const match = line.match(itemPattern)
    if (!match) {
      // Text vor der ersten Phase gilt als Titel, sonst als Fortsetzung des vorherigen Eintrags.
      if (!phases.length && !title) title = line.replace(/^#+\s*/, '')
      else if (last) last.title += ` ${line}`
      continue
    }
    const depth = match[1].split('.').length
    const text = match[2]
    if (depth === 1) {
      const minutes = text.match(minutesPattern)
      last = { title: text.replace(minutesPattern, '').trim(), minutes: minutes ? Number(minutes[1].replace(',', '.')) : null, tasks: [] }
      phases.push(last)
    } else if (depth === 2) {
      const phase = phases.at(-1)
      if (!phase) throw new Error(`„${line}“ steht vor der ersten Phase. Beginne die Liste mit einer Phase wie „1 Einstieg (ca. 5 Min.)“.`)
      last = { title: text, subtasks: [] }
      phase.tasks.push(last)
    } else {
      const task = phases.at(-1)?.tasks.at(-1)
      if (!task) throw new Error(`„${line}“ hat keinen übergeordneten Task. Setze davor eine Zeile wie „1.1 Zielperspektive“.`)
      last = { title: text }
      task.subtasks.push(last)
    }
  }
  if (!phases.length) throw new Error('Keine Phasen gefunden. Nummeriere die Liste hierarchisch: „1 Phase“, „1.1 Task“, „1.1.1 Subtask“.')
  return { title, phases: phases.map(phase => ({ ...phase, tasks: phase.tasks.map(task => ({ title: task.title, subtasks: task.subtasks.map(item => item.title) })) })) }
}

// Ebene 1 → grüne Aktivitätskarten (1–5), Ebene 2 → blaue Taskkarten, Ebene 3 → gelbe Subtaskkarten im unteren Board.
// Das obere Beispiel (Dramaturgie-Tabelle Exposition … Lösung mit Zeiten und Subtasks) bleibt unverändert;
// die Liste landet ausschließlich in den Zeilen „Eigene …“ des unteren Boards.
const ownRows = ['Eigene Spaltenstruktur', 'Eigene Taskkarten', 'Eigene Aktivitätskarten', 'Eigene zusätzliche Subtasks']

const cell = text => String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')

// Text des bisherigen Entwurfs, falls sein Beispiel aus Dramaturgie-Tasks besteht; sonst die feste Vorlage mit bisherigem Titel und Kopftext.
function exampleText(previous) {
  const map = parseStoryMapping(previous)
  const tasks = map?.phases.flatMap(phase => phase.tasks) || []
  if (tasks.length && tasks.every(task => dramaturgyInfo(task.title))) return String(previous).replace(/\r\n/g, '\n')
  const lines = emptyStoryMapping.trim().split('\n')
  if (map) lines.splice(0, 1, `# ${map.title}`, ...(map.summary.length ? ['', ...map.summary] : []))
  return [...lines, ...(map?.remainder ? ['', map.remainder] : [])].join('\n')
}

export function importHierarchicalList(source, previous = '') {
  const list = parseHierarchicalList(source)
  let text = exampleText(previous)
  const map = parseStoryMapping(text)
  const rows = Object.fromEntries(ownRows.map(label => [label, map.phases.map(() => '')]))
  let ordinal = 0
  map.phases.forEach((phase, phaseIndex) => {
    const structure = [], tasks = [], activities = [], extra = {}
    const groups = phase.tasks.map((_, index) => index)
    // Weitere Listenphasen über die Dramaturgie hinaus kommen als zusätzliche grüne Karten in die letzte Spalte.
    if (phaseIndex === map.phases.length - 1) {
      const total = map.phases.reduce((sum, item) => sum + item.tasks.length, 0)
      for (let index = total; index < list.phases.length; index++) groups.push(phase.tasks.length + index - total)
    }
    for (const activity of groups) {
      const item = list.phases[ordinal++]
      const entries = item?.tasks.length ? item.tasks : [{ title: 'Task', subtasks: [] }]
      entries.forEach((entry, index) => {
        if (entry.subtasks.length) extra[structure.length] = [...entry.subtasks]
        structure.push({ activity, original: null })
        tasks.push(item ? entry.title : 'Task')
        activities.push(index === 0 && item ? item.title : 'Aktivität')
      })
    }
    rows['Eigene Spaltenstruktur'][phaseIndex] = JSON.stringify(structure)
    rows['Eigene Taskkarten'][phaseIndex] = JSON.stringify(tasks)
    rows['Eigene Aktivitätskarten'][phaseIndex] = JSON.stringify(activities)
    rows['Eigene zusätzliche Subtasks'][phaseIndex] = Object.keys(extra).length ? JSON.stringify(extra) : ''
  })
  // Nur die Zeilen „Eigene …“ werden ersetzt; alle übrigen Zeilen bleiben Zeichen für Zeichen erhalten.
  const lines = text.split('\n')
  const header = lines.findIndex((line, index) => line.includes('|') && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1] || ''))
  let end = header + 2
  while (end < lines.length && lines[end].trim().startsWith('|')) end++
  const own = line => ownRows.includes(storyTableCells(line)[0]?.replace(/\*\*/g, '').trim())
  const kept = lines.slice(header + 2, end).filter(line => !own(line))
  const added = ownRows.filter(label => rows[label].some(Boolean)).map(label => `| ${label} | ${rows[label].map(cell).join(' | ')} |`)
  text = [...lines.slice(0, header + 2), ...kept, ...added, ...lines.slice(end)].join('\n')
  if (list.title) text = text.replace(/^#{1,2}\s+.*$/m, `# ${list.title}`)
  return text
}
