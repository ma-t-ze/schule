import { test } from 'node:test'
import assert from 'node:assert/strict'
import { planProposalPrompt, parsePlanProposal, phaseCellText, planChanges, planLimits, planSchedule, parseClockTimes, formatClock, PLAN_ROW_COUNT } from './verlaufsplanProposal.js'

const row = (phase, extra = {}) => ({ phase, schueler: 'Die SuS arbeiten.', lehrer: 'Die Lehrkraft moderiert.', methode: 'Unterrichtsgespräch', medien: 'Beamer', ...extra })
const answer = rows => JSON.stringify({ lernziele: '– Die SuS können Zeichen beschreiben.', rows })
const fiveRows = ['Einstieg', 'Erarbeitung', 'Gruppenarbeit', 'Ergebnissicherung', 'Abschluss'].map(name => row(name))

function structure() {
  let index = 7
  const cell = text => ({ index: index++, text })
  return {
    lernziele: cell('– Alte Lernziele'),
    stunde: cell('10:35–\n11:20'),
    rows: [
      ['Einstieg\n10:35\n(2 Min.)', 'Die SuS hören zu.', 'Die Lehrkraft nennt das Thema.', 'Lehrervortrag', 'Beamer, Präsentation'],
      ['Erarbeitung\n10:37\n(15 Min.)', 'Die SuS arbeiten.', 'Die Lehrkraft moderiert.', 'Unterrichtsgespräch', 'Beamer'],
      ['Gruppenarbeit\n(15 Min.)', 'a', 'b', 'c', 'd'],
      ['Ergebnissicherung', 'a', 'b', 'c', 'd'],
      ['Abschluss', 'a', 'b', 'c', 'd']
    ].map(([phase, schueler, lehrer, methode, medien]) => ({ phase: cell(phase), schueler: cell(schueler), lehrer: cell(lehrer), methode: cell(methode), medien: cell(medien) }))
  }
}

test('parsePlanProposal liest genau fünf Zeilen, auch mit Codeblock', () => {
  const parsed = parsePlanProposal('```json\n' + answer(fiveRows) + '\n```')
  assert.equal(parsed.rows.length, PLAN_ROW_COUNT)
  assert.equal(parsed.rows[0].phase, 'Einstieg')
  assert.equal(parsed.lernziele, '– Die SuS können Zeichen beschreiben.')
})

test('parsePlanProposal lehnt falsche Struktur ab', () => {
  assert.throws(() => parsePlanProposal(answer(fiveRows.slice(0, 4))), /genau 5 Zeilen/)
  assert.throws(() => parsePlanProposal(answer([...fiveRows.slice(0, 4), row('')])), /Phasennamen/)
  assert.throws(() => parsePlanProposal('Leider nicht möglich.'), /JSON/)
  assert.throws(() => parsePlanProposal('{kaputt}'))
})

test('parsePlanProposal ignoriert fremde Felder und Nicht-Texte', () => {
  const parsed = parsePlanProposal(answer([row('Einstieg', { medien: 42, extra: 'x' }), ...fiveRows.slice(1)]))
  assert.equal(parsed.rows[0].medien, '')
  assert.equal('extra' in parsed.rows[0], false)
})

test('Uhrzeiten lesen und schreiben', () => {
  assert.deepEqual(parseClockTimes('10:35–\n11:20'), [635, 680])
  assert.deepEqual(parseClockTimes('8.05 bis 8.50'), [485, 530])
  assert.deepEqual(parseClockTimes('25:99'), [])
  assert.equal(formatClock(635), '10:35')
  assert.equal(formatClock(485), '8:05')
  assert.equal(formatClock(1445), '0:05')
})

test('planSchedule: Beginn = Stundenbeginn + vorherige Phasen, Dauer aus dem Storymapping', () => {
  const schedule = planSchedule(structure(), [6, 19, 6, 8, 6])
  assert.deepEqual(schedule.rows.map(row => formatClock(row.start)), ['10:35', '10:41', '11:00', '11:06', '11:14'])
  assert.deepEqual(schedule.rows.map(row => row.minutes), [6, 19, 6, 8, 6])
  assert.equal(schedule.total, 45)
  assert.equal(schedule.lessonMinutes, 45)
})

test('planSchedule: ohne Storymapping-Minuten zählt die bisherige Dauer, ohne „Stunde“ die erste Phase', () => {
  const withoutLesson = structure(); withoutLesson.stunde = null
  const schedule = planSchedule(withoutLesson, [])
  assert.equal(formatClock(schedule.start), '10:35')
  assert.deepEqual(schedule.rows.map(row => row.minutes), [2, 15, 15, null, null])
  // Nach einer Phase ohne Dauer ist kein Beginn mehr berechenbar
  assert.deepEqual(schedule.rows.map(row => row.start === null ? null : formatClock(row.start)), ['10:35', '10:37', '10:52', '11:07', null])
  const noTime = structure(); noTime.stunde = null; noTime.rows[0].phase.text = 'Einstieg'
  assert.equal(planSchedule(noTime, [5]).start, null)
})

test('phaseCellText setzt berechneten Beginn und Dauer, übrige Zeilen bleiben', () => {
  assert.equal(phaseCellText('Einstieg', 'Einstieg\n10:35\n(2 Min.)', 6, 635), '**Einstieg**\n10:35\n(6 Min.)')
  assert.equal(phaseCellText('Erarbeitung', 'Erarbeitung\n10:37 (ca. 15 Minuten)\nmit Video', 19, 641), '**Erarbeitung**\n10:41\n(19 Min.)\nmit Video')
  assert.equal(phaseCellText('Einstieg', 'Einstieg\n(2 Min.)', 6, null), '**Einstieg**\n(6 Min.)')
  assert.equal(phaseCellText('**Einstieg**', '', null, null), '**Einstieg**')
})

test('planChanges setzt die Phasenzeiten fortlaufend', () => {
  const proposal = parsePlanProposal(answer(fiveRows))
  const changes = planChanges(structure(), proposal, [6, 19, 6, 8, 6], planLimits(structure()))
  const phase = label => changes.find(change => change.label === label)?.newText
  assert.equal(phase('Einstieg · Phase / Zeit'), '**Einstieg**\n10:35\n(6 Min.)')
  assert.equal(phase('Erarbeitung · Phase / Zeit'), '**Erarbeitung**\n10:41\n(19 Min.)')
  assert.equal(phase('Abschluss · Phase / Zeit'), '**Abschluss**\n11:14\n(6 Min.)')
})

test('planChanges liefert nur geänderte Zellen mit sicherem HTML', () => {
  const proposal = parsePlanProposal(answer([row('Einstieg', { schueler: 'Die SuS hören zu.', lehrer: 'Die Lehrkraft nennt das Thema.', methode: 'Lehrervortrag', medien: 'Beamer, Präsentation' }), row('Erarbeitung', { schueler: 'Die SuS <b>analysieren</b> **Werbung**.' }), ...fiveRows.slice(2)]))
  const changes = planChanges(structure(), proposal, [2, 15], planLimits(structure()))
  const labels = changes.map(change => change.label)
  // Zeile 1 ist inhaltlich gleich (Fettmarkierung des Phasennamens zählt nicht als Änderung)
  assert.equal(labels.some(label => label.startsWith('Einstieg')), false)
  assert.ok(labels.includes('Lernziele'))
  const erarbeitung = changes.find(change => change.label === 'Erarbeitung · Schüler-Aktivität')
  assert.equal(erarbeitung.newHtml, 'Die SuS &lt;b&gt;analysieren&lt;/b&gt; <strong>Werbung</strong>.')
  assert.equal(erarbeitung.index, structure().rows[1].schueler.index)
})

test('planChanges verlangt passende Struktur', () => {
  const proposal = parsePlanProposal(answer(fiveRows))
  assert.throws(() => planChanges(null, proposal), /nicht geladen/)
  const short = structure(); short.rows.pop()
  assert.throws(() => planChanges(short, proposal), /4 statt 5/)
})

test('planLimits leitet Richtwert und Obergrenze aus der Vorlage ab', () => {
  const limits = planLimits(structure())
  assert.equal(limits.phase.max, 22) // Mindestgrenze für fachliche Phasennamen, Vorlage: 'Ergebnissicherung' (17)
  assert.equal(limits.schueler.max, 'Die SuS hören zu.'.length)
  assert.equal(limits.medien.max, 'Beamer, Präsentation'.length)
  assert.deepEqual(limits.lernziele, { count: 1, max: '– Alte Lernziele'.length })
  assert.ok(planLimits(null).schueler.max > 0)
})

test('planChanges markiert Felder, die länger als die Vorlage sind', () => {
  const long = 'Die SuS ' + 'analysieren sehr ausführlich '.repeat(10)
  const proposal = parsePlanProposal(answer([row('Einstieg', { schueler: long }), ...fiveRows.slice(1)]))
  const change = planChanges(structure(), proposal, [], planLimits(structure())).find(item => item.label === 'Einstieg · Schüler-Aktivität')
  assert.equal(change.tooLong, true)
  assert.equal(change.max, 'Die SuS hören zu.'.length)
  const ok = planChanges(structure(), parsePlanProposal(answer(fiveRows)), [], { schueler: { max: 500 } }).find(item => item.label === 'Einstieg · Schüler-Aktivität')
  assert.equal(ok.tooLong, false)
})

test('Auftrag: Vorlage als Muster, Längen, Minuten je Zeile, didaktische Phasenbenennung', () => {
  const prompt = planProposalPrompt({ storyMapping: '# Stunde\n| Aktivität | A |', goal: 'Zeichen unterscheiden', minutes: [5, 20], template: structure() })
  assert.match(prompt, /genau 5 Zeilen/)
  assert.match(prompt, /1\. Inhalte aus dem Storymapping-Abschnitt „Exposition“ \(5 Min\.\)/)
  assert.match(prompt, /„Erarbeitung II“, „Auswertung“, „Erkenntnisgewinnung“/)
  assert.match(prompt, /Sozialformen oder Methoden als Phasenname/)
  assert.match(prompt, /schülergerechte/)
  assert.match(prompt, /„Direkteinstieg“; verwende „Einstieg“/)
  assert.match(prompt, /schueler: etwa \d+, höchstens \d+ Zeichen/)
  assert.match(prompt, /Übernimm keine Subtasks/)
  assert.match(prompt, /Muster aus der Vorlage/)
  assert.match(prompt, /schueler: Die SuS hören zu\./)
  // Phasennamen der Vorlage (z. B. „Gruppenarbeit“) werden nicht als Muster mitgegeben
  assert.doesNotMatch(prompt, /phase: Gruppenarbeit/)
  assert.match(prompt, /genau 1 Lernziel,/)
  assert.match(prompt, /# Stunde/)
})

test('Phasennamen der Phasenübersicht gelangen nicht in den Auftrag', () => {
  const prompt = planProposalPrompt({ storyMapping: '# S', minutes: [5], template: structure() })
  assert.doesNotMatch(prompt, /Exposition: Der Einstieg/)
  assert.doesNotMatch(prompt, /Höhep\.: Erkenntnis vgl\./)
})

test('Fachliche Phasennamen gelten nicht als zu lang', () => {
  assert.ok(planLimits(structure()).phase.max >= 'Erkenntnisgewinnung'.length)
})

test('Eigene Phasenüberschriften im Storymapping werden nicht mitgegeben', () => {
  const mapping = '| Aktivität | Einleitung |\n| Phasenüberschrift · 1 | "Los geht\'s!" |\n| Eigene Aktivitätskarten | ["x"] |'
  const prompt = planProposalPrompt({ storyMapping: mapping, template: structure() })
  assert.doesNotMatch(prompt, /Los geht/)
  assert.match(prompt, /Eigene Aktivitätskarten/)
})
