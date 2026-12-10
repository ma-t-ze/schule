import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseHierarchicalList, importHierarchicalList } from './hierarchicalStoryMapping.js'
import { parseStoryMapping, storyMappingGrid } from './storyMapping.js'
import { emptyStoryMapping } from './prompts.js'

const list = `1 Einstieg (ca. 5 Min.)
1.1 Zielperspektive
1.1.1 Beispielseite am Beamer
1.2 Problemstellung
1.2.1 Live in Figma einen Buchstaben tippen
1.2.2 Frage: „Warum kann ich diesen Buchstaben nicht verformen?“
2 Erarbeitung (ca. 10 Min.)
2.1 Vergleich auf Papier (Partnerarbeit)
2.1.1 Arbeitsblatt: Text | Outline vergleichen
2.2 Ausprobieren am Rechner
2.2.1 Eigene Initiale tippen
3 Erkenntnissicherung (ca. 8 Min.)
3.1 Sammeln
4 Anwendung (ca. 15 Min.)
4.1 Kurze Demo
5 Reflexion (ca. 7 Min.)
5.1 Galerie
5.1.1 Alle animierten Buchstaben am Beamer`

// Liest das untere Board so, wie StoryMappingBoard.vue es aufbaut: grün = Aktivität, blau = Task, gelb = Subtasks.
function lowerBoard(text) {
  const map = parseStoryMapping(text)
  const grid = storyMappingGrid(map)
  const json = (label, phase, fallback) => JSON.parse(map.extraRows.find(row => row.label === label)?.values.find(item => item.phase === phase.title)?.text || fallback)
  const cards = []
  for (const phase of map.phases) {
    const structure = json('Eigene Spaltenstruktur', phase, 'null')
    const tasks = json('Eigene Taskkarten', phase, '[]'), activities = json('Eigene Aktivitätskarten', phase, '[]'), extra = json('Eigene zusätzliche Subtasks', phase, '{}')
    structure.forEach((slot, index) => {
      const start = structure.findIndex(item => item.activity === slot.activity) === index
      if (start) cards.push({ activity: activities[index], tasks: [] })
      cards.at(-1).tasks.push({ task: tasks[index], subtasks: slot.original === null ? extra[index] || [] : grid.phases[map.phases.indexOf(phase)].tasks[slot.original].subtasks.map(item => item.text) })
    })
  }
  return cards
}

test('reads phases, tasks, subtasks and minutes', () => {
  const result = parseHierarchicalList(list)
  assert.deepEqual(result.phases.map(phase => [phase.title, phase.minutes, phase.tasks.length]), [['Einstieg', 5, 2], ['Erarbeitung', 10, 2], ['Erkenntnissicherung', 8, 1], ['Anwendung', 15, 1], ['Reflexion', 7, 1]])
})

test('keeps example subtasks and timing of an existing draft untouched', () => {
  const previous = emptyStoryMapping.replace('| Tasks |', '| Tasks |').trimEnd() + '\n| Subtasks zu Task 1 | Beispiel-Subtask | | |\n| Unterrichtsdauer · Exposition | 6 | | |\n'
  const upper = map => JSON.stringify({ phases: map.phases, rows: map.extraRows.filter(row => !row.label.startsWith('Eigene ')) })
  assert.equal(upper(parseStoryMapping(importHierarchicalList(list, previous))), upper(parseStoryMapping(previous)))
  const withoutOwn = text => text.split('\n').filter(line => !line.startsWith('| Eigene ')).join('\n').trim()
  assert.equal(withoutOwn(importHierarchicalList(list, previous)), withoutOwn(previous))
})

test('level 1 fills the five green cards, level 2 the blue and level 3 the yellow cards', () => {
  const previous = emptyStoryMapping.replace('# Storymapping', '# Vom Schriftzug zur Vektorkontur\n\n**Klasse 1BFD1**')
  const text = importHierarchicalList(list, previous)
  assert.match(text, /^# Vom Schriftzug zur Vektorkontur\n\n\*\*Klasse 1BFD1\*\*/)
  assert.deepEqual(lowerBoard(text), [
    { activity: 'Einstieg', tasks: [{ task: 'Zielperspektive', subtasks: ['Beispielseite am Beamer'] }, { task: 'Problemstellung', subtasks: ['Live in Figma einen Buchstaben tippen', 'Frage: „Warum kann ich diesen Buchstaben nicht verformen?“'] }] },
    { activity: 'Erarbeitung', tasks: [{ task: 'Vergleich auf Papier (Partnerarbeit)', subtasks: ['Arbeitsblatt: Text | Outline vergleichen'] }, { task: 'Ausprobieren am Rechner', subtasks: ['Eigene Initiale tippen'] }] },
    { activity: 'Erkenntnissicherung', tasks: [{ task: 'Sammeln', subtasks: [] }] },
    { activity: 'Anwendung', tasks: [{ task: 'Kurze Demo', subtasks: [] }] },
    { activity: 'Reflexion', tasks: [{ task: 'Galerie', subtasks: ['Alle animierten Buchstaben am Beamer'] }] }
  ])
  // Das obere Beispiel bleibt Wort für Wort gleich: Phasen, Tasks, Subtasks und Zeiten.
  const upper = map => JSON.stringify({ phases: map.phases, rows: map.extraRows.filter(row => !row.label.startsWith('Eigene ')) })
  assert.equal(upper(parseStoryMapping(text)), upper(parseStoryMapping(previous)))
})

test('a draft without dramaturgy tasks falls back to the template and keeps its title', () => {
  const broken = '# Vom Schriftzug zur Vektorkontur\n\n| Aktivität | Einstieg | Erarbeitung |\n| --- | --- | --- |\n| **Tasks** | 1. Zielperspektive | 2. Vergleich |'
  const text = importHierarchicalList(list, broken)
  assert.match(text, /^# Vom Schriftzug zur Vektorkontur/)
  assert.deepEqual(lowerBoard(text).map(card => card.activity), ['Einstieg', 'Erarbeitung', 'Erkenntnissicherung', 'Anwendung', 'Reflexion'])
})

test('uses a title line from the file and rejects lists without phases', () => {
  assert.match(importHierarchicalList(`Neue Stunde\n${list}`, ''), /^# Neue Stunde\n/)
  assert.throws(() => parseHierarchicalList('Nur Text'), /Keine Phasen/)
  assert.throws(() => parseHierarchicalList('1.1 Task ohne Phase'), /vor der ersten Phase/)
})
