import { dramaturgyInfo } from './dramaturgy.js'

const weights = [6, 19, 6, 8, 6].map(value => value / 45)
const labels = ['Exposition', 'Steigende Handlung (Erarbeitung)', 'Höhepunkt', 'Sicherung', 'Katastrophe / Lösung']
const rowPrefix = 'Unterrichtsdauer · '
export function isTimingRow(row) { return row.label.startsWith(rowPrefix) }
export function timeForTask(map, title) {
  const name = dramaturgyInfo(title)?.title
  if (!name) return null
  const row = map?.extraRows.find(item => item.label === rowPrefix + name)
  const value = Number(row?.values?.[0]?.text)
  return Number.isInteger(value) && value > 0 ? value : null
}
// Use the task's own time span when present; otherwise use the proportions
// of the reference lesson until an explicit distribution has been applied.
export function taskWidthMinutes(map, task) {
  const explicit = timeForTask(map, task.title)
  if (explicit) return explicit
  const text = [task.title, ...(task.subtasks || []).map(item => typeof item === 'string' ? item : item.text)].join(' ')
  const range = text.match(/(\d+(?:[.,]\d+)?)\s*[–—-]\s*(\d+(?:[.,]\d+)?)\s*Min/i)
  if (range) {
    const duration = Number(range[2].replace(',', '.')) - Number(range[1].replace(',', '.'))
    if (duration > 0) return duration
  }
  const duration = text.match(/(?:^|[\s(·])(?:ca\.\s*)?(\d+(?:[.,]\d+)?)\s*Min/i)
  if (duration && Number(duration[1].replace(',', '.')) > 0) return Number(duration[1].replace(',', '.'))
  const title = task.title.replace(/\*\*/g, '')
  if (/erarbeitung|steigende handlung/i.test(title)) return 19
  if (/sicherung|fallende handlung/i.test(title) && !/höhepunkt|erkenntnis/i.test(title)) return 8
  return 6
}
// Display widths are adjusted independently of the actual lesson durations.
export function storyColumnWeights(map, tasks) {
  const result = tasks.map(task => task ? taskWidthMinutes(map, task) : 6)
  const entry = tasks.findIndex(task => task && dramaturgyInfo(task.title)?.title === 'Exposition')
  const work = tasks.findIndex(task => task && dramaturgyInfo(task.title)?.title === 'Steigende Handlung (Erarbeitung)')
  const insight = tasks.findIndex(task => task && dramaturgyInfo(task.title)?.title === 'Höhepunkt')
  if (entry >= 0 && work >= 0) {
    const increase = Math.min(result[entry] * 0.4, Math.max(0, result[work] - 1))
    result[entry] += increase
    result[work] -= increase
  }
  if (insight >= 0 && work >= 0) {
    const increase = Math.min(result[insight] * 0.2, Math.max(0, result[work] - 1))
    result[insight] += increase
    result[work] -= increase
  }
  return result
}
export function applyStoryTiming(map, minutes) {
  if (!Number.isInteger(minutes) || minutes < 5 || minutes > 720) throw new Error('Bitte eine Unterrichtsdauer zwischen 5 und 720 Minuten wählen.')
  const positions = labels.map(label => {
    const matches = map.phases.flatMap(phase => phase.tasks.filter(task => dramaturgyInfo(task.title)?.title === label).map(() => phase.title))
    if (matches.length !== 1) throw new Error('Die fünf Dramaturgie-Karten müssen jeweils genau einmal vorhanden sein.')
    return matches[0]
  })
  const raw = weights.map(weight => minutes * weight)
  const durations = raw.map(value => Math.max(1, Math.floor(value)))
  while (durations.reduce((sum, value) => sum + value, 0) > minutes) {
    const index = durations.indexOf(Math.max(...durations))
    durations[index]--
  }
  let remaining = minutes - durations.reduce((sum, value) => sum + value, 0)
  const order = raw.map((value, index) => ({ index, remainder: value - Math.floor(value) })).sort((a, b) => b.remainder - a.remainder || a.index - b.index)
  for (let index = 0; index < remaining; index++) durations[order[index].index]++
  const next = structuredClone(map)
  next.extraRows = next.extraRows.filter(row => !isTimingRow(row))
  labels.forEach((label, index) => next.extraRows.push({ label: rowPrefix + label, values: [{ phase: positions[index], text: String(durations[index]) }] }))
  return next
}
