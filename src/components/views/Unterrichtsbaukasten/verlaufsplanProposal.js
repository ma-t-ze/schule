// Vorschlag für den Verlaufsplan aus dem Storymapping: Auftrag an Codex, Antwort einlesen,
// Unterschiede Zelle für Zelle ermitteln. Struktur und Textlänge richten sich nach der Vorlage.
import { boldToHtml } from './richText.js'

export const PLAN_ROW_COUNT = 5
export const planColumns = [
  { key: 'phase', label: 'Phase / Zeit' },
  { key: 'schueler', label: 'Schüler-Aktivität' },
  { key: 'lehrer', label: 'Lehrer-Aktivität' },
  { key: 'methode', label: 'Methode' },
  { key: 'medien', label: 'Medien' }
]
// Zeilen des Verlaufsplans: Abschnitt im Storymapping (nur zum Auffinden der Inhalte), didaktische Funktion
// und fachlich übliche Phasenbezeichnungen der Artikulation. Schülergerechte Begriffe aus der Phasenübersicht
// und die Dramaturgie-Begriffe des Storymappings werden bewusst nicht als Phasennamen verwendet.
export const planRowFunctions = [
  { section: 'Exposition', fn: 'Hinführung zum Lerngegenstand, Motivierung, Problemstellung', names: ['Einstieg', 'Hinführung', 'Problemstellung'] },
  { section: 'Steigende Handlung', fn: 'Auseinandersetzung mit dem Lerngegenstand, Aufbau neuen Wissens bzw. Könnens', names: ['Erarbeitung', 'Erarbeitung I', 'Problemlösung'] },
  { section: 'Höhepunkt', fn: 'Gewinnung, Vergleich und Klärung der zentralen Erkenntnis', names: ['Erarbeitung II', 'Auswertung', 'Erkenntnisgewinnung'] },
  { section: 'Festigung / Lernzielkontrolle', fn: 'Sicherung, Übung und Überprüfung des Gelernten', names: ['Ergebnissicherung', 'Sicherung', 'Übung', 'Vertiefung'] },
  { section: 'Abschluss & Ausblick', fn: 'Rückbezug, Übertragung auf neue Kontexte, Reflexion des Lernprozesses', names: ['Transfer', 'Reflexion', 'Abschluss'] }
]
const PHASE_NAME_MIN_MAX = 22
// Ersatzwerte, falls die Vorlage nicht gelesen werden kann (entsprechen der mitgelieferten Vorlage)
const FALLBACK_LIMITS = { phase: { target: 13, max: 17 }, schueler: { target: 125, max: 190 }, lehrer: { target: 190, max: 270 }, methode: { target: 22, max: 40 }, medien: { target: 18, max: 21 }, lernziele: { count: 2, max: 160 } }

const clean = text => String(text || '').replace(/\*\*/g, '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
/** Name der Phase aus der Zelle „Phase / Zeit“: erste Zeile ohne Uhrzeit und Dauer. */
const phaseName = text => clean(String(text || '').split('\n')[0])
const goalLines = text => String(text || '').split('\n').map(clean).filter(Boolean)

/** Länge des sichtbaren Textes eines Feldes (ohne Fettmarkierung, Leerraum zusammengefasst). */
export function visibleLength(text) { return clean(text).length }

/** Richtwert und Obergrenze je Spalte aus der Vorlage. template: structure('template') aus dem Verlaufsplan. */
export function planLimits(template) {
  const rows = template?.rows || []
  if (!rows.length) return FALLBACK_LIMITS
  const limits = {}
  for (const { key } of planColumns) {
    const lengths = rows.map(row => key === 'phase' ? phaseName(row.phase?.text).length : visibleLength(row[key]?.text)).filter(Boolean)
    if (!lengths.length) { limits[key] = FALLBACK_LIMITS[key]; continue }
    limits[key] = { target: Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length), max: Math.max(...lengths) }
    // Fachliche Phasenbezeichnungen wie „Erkenntnisgewinnung“ dürfen länger sein als die Namen der Vorlage
    if (key === 'phase') limits[key].max = Math.max(limits[key].max, PHASE_NAME_MIN_MAX)
  }
  const goals = goalLines(template?.lernziele?.text)
  limits.lernziele = goals.length ? { count: goals.length, max: Math.max(...goals.map(line => line.length)) } : FALLBACK_LIMITS.lernziele
  return limits
}

function templateRows(template) {
  // Ohne Phasennamen: Die Vorlage benennt Phasen teils nach Sozialformen (z. B. „Gruppenarbeit“)
  return (template?.rows || []).map((row, index) => [
    `Zeile ${index + 1}:`,
    ...planColumns.slice(1).map(column => `  ${column.key}: ${clean(row[column.key]?.text)}`)
  ].join('\n')).join('\n')
}

/** Auftrag an Codex. template: ursprüngliche Vorlage aus dem iframe (Muster für Länge, Ton und Aufbau). */
export function planProposalPrompt({ storyMapping, goal = '', className = '', arrangement = '', socialForm = '', mediaMaterials = '', goalContext = '', minutes = [], template = null }) {
  const limits = planLimits(template)
  // Eigene Phasenüberschriften (früher aus der Phasenübersicht ins Storymapping geschrieben) nicht mitgeben
  const mapping = String(storyMapping || '').split('\n').filter(line => !/^\s*\|\s*Phasenüberschrift\s*·/.test(line)).join('\n')
  const phaseLines = planRowFunctions.map((row, index) => `${index + 1}. Inhalte aus dem Storymapping-Abschnitt „${row.section}“${minutes[index] ? ` (${minutes[index]} Min.)` : ''}. Didaktische Funktion: ${row.fn}. Übliche Bezeichnungen: ${row.names.map(name => `„${name}“`).join(', ')}.`).join('\n')
  const limitLine = key => `etwa ${limits[key].target}, höchstens ${limits[key].max} Zeichen`
  const example = templateRows(template)
  return `Fülle den Verlaufsplan dieser Unterrichtsstunde auf Grundlage des Storymappings.

Ein Verlaufsplan ist eine knappe Übersicht für Prüfende, kein ausführlicher Unterrichtsentwurf. Jedes Feld fasst die Phase in einem, höchstens zwei kurzen Sätzen bzw. wenigen Stichworten zusammen. Übernimm keine Subtasks, Arbeitsanweisungen, Beispiele oder Begründungen aus dem Storymapping, sondern verdichte sie auf das Wesentliche: Was tun die SuS, was tut die Lehrkraft.

Länge je Feld (sichtbare Zeichen, verbindlich):
- phase: Phasenbezeichnung aus 1–2 Wörtern, höchstens ${limits.phase.max} Zeichen (siehe Benennung der Phasen).
- schueler: ${limitLine('schueler')}; beginnt mit „Die SuS …“.
- lehrer: ${limitLine('lehrer')}; beginnt mit „Die Lehrkraft …“.
- methode: ${limitLine('methode')}; nur Stichworte.
- medien: ${limitLine('medien')}; nur Stichworte, kommagetrennt.
- lernziele: genau ${limits.lernziele.count} ${limits.lernziele.count === 1 ? 'Lernziel' : 'Lernziele'}, jedes in einer eigenen Zeile, beginnend mit „– Die SuS können …“, je höchstens ${limits.lernziele.max} Zeichen.
Ist ein Feld zu lang, kürze es, statt Inhalte aufzuzählen.

Feste Struktur: genau ${PLAN_ROW_COUNT} Zeilen in dieser Reihenfolge:
${phaseLines}
Weitere Aktivitäten im Storymapping fasst du in der inhaltlich passenden Zeile zusammen. Füge keine Zeilen hinzu und lasse keine weg.

Benennung der Phasen: Benenne jede Phase didaktisch fachgerecht nach ihrer Funktion im Lernprozess (Artikulation nach gängigen Phasenmodellen, z. B. Einstieg – Erarbeitung – Sicherung – Übung/Vertiefung – Transfer/Reflexion). Wähle je Zeile die Bezeichnung, die die tatsächliche Funktion dieser Phase in der Stunde am genauesten trifft, bevorzugt aus den genannten Bezeichnungen. Nicht erlaubt sind:
- Sozialformen oder Methoden als Phasenname (z. B. „Gruppenarbeit“, „Unterrichtsgespräch“, „Präsentation“) – diese gehören in die Spalte methode,
- die Dramaturgie-Begriffe des Storymappings (z. B. „Exposition“, „Steigende Handlung“, „Höhepunkt“, „Katastrophe“),
- schülergerechte, erzählerische oder umgangssprachliche Begriffe sowie Überschriften, die im Storymapping für Schülerinnen und Schüler formuliert sind,
- „Direkteinstieg“; verwende „Einstieg“.
${example ? `
Muster aus der Vorlage (andere Stunde; übernimm Länge, Ton und Aufbau, nicht die Inhalte):
${example}
` : ''}
Stil: präzise Fachsprache, Präsens, keine Füllwörter. Erfinde keine Materialien, Medien, Links oder Namen, die weder im Storymapping noch in den Angaben vorkommen; bleibe dann allgemein (z. B. „Arbeitsblatt“). Keine Hervorhebungen, keine Uhrzeiten, keine Minutenangaben in den Feldern.

Gib ausschließlich JSON ohne Markdown zurück:
{"lernziele":"– Die SuS können …","rows":[{"phase":"…","schueler":"…","lehrer":"…","methode":"…","medien":"…"}]}

Angaben:
Klasse: ${className || 'nicht angegeben'}
Lernziel: ${goal || 'nicht angegeben'}
Lehr-Lern-Arrangement: ${arrangement || 'nicht angegeben'}
Sozialform: ${socialForm || 'nicht angegeben'}
Medien und Materialien: ${mediaMaterials || 'nicht angegeben'}
${goalContext ? `${goalContext.trim()}\n` : ''}
Storymapping:
${mapping}`
}

/** Liest die Codex-Antwort. Wirft bei unbrauchbarem Format, damit nichts halb übernommen wird. */
export function parsePlanProposal(result) {
  const source = String(result || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const start = source.indexOf('{'), end = source.lastIndexOf('}')
  if (start < 0 || end < start) throw new Error('Keine JSON-Antwort.')
  const data = JSON.parse(source.slice(start, end + 1))
  if (!Array.isArray(data.rows) || data.rows.length !== PLAN_ROW_COUNT) throw new Error(`Es werden genau ${PLAN_ROW_COUNT} Zeilen erwartet.`)
  const text = value => (typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim() : '')
  const rows = data.rows.map(row => Object.fromEntries(planColumns.map(column => [column.key, text(row?.[column.key])])))
  if (rows.some(row => !row.phase)) throw new Error('Jede Zeile braucht einen Phasennamen.')
  return { lernziele: text(data.lernziele), rows }
}

const CLOCK = /(\d{1,2})[:.](\d{2})/g
const DURATION = /\(?\s*(?:ca\.\s*)?(\d+)\s*Min(?:\.|uten)?\s*\)?/i
const DURATION_ONLY = new RegExp(`^\\s*${DURATION.source}\\s*$`, 'i')

/** Uhrzeiten in einem Text als Minuten seit Mitternacht, z. B. „10:35–11:20“ → [635, 680]. */
export function parseClockTimes(text) {
  return [...String(text || '').matchAll(CLOCK)]
    .filter(([, hours, minutes]) => Number(hours) < 24 && Number(minutes) < 60)
    .map(([, hours, minutes]) => Number(hours) * 60 + Number(minutes))
}
/** Minuten seit Mitternacht als Uhrzeit wie in der Vorlage („10:35“, „8:05“). */
export function formatClock(total) {
  const value = ((Math.round(total) % 1440) + 1440) % 1440
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
}
const durationIn = text => { const match = String(text || '').match(DURATION); return match ? Number(match[1]) : null }

/**
 * Zeitplan der Phasen: Dauer aus dem Storymapping (sonst bisherige Dauer der Zelle), Beginn jeder Phase
 * = Stundenbeginn + Summe der vorherigen Phasen. Stundenbeginn aus der Zelle „Stunde“, sonst aus der ersten Phase.
 * Ergebnis: { start, end, lessonMinutes, total, rows: [{ start, minutes }] }; start/end null, wenn unbekannt.
 */
export function planSchedule(structure, minutes = []) {
  const lessonTimes = parseClockTimes(structure?.stunde?.text)
  const firstRowTime = parseClockTimes(structure?.rows?.[0]?.phase?.text)[0]
  const start = lessonTimes[0] ?? firstRowTime ?? null
  const end = lessonTimes.length > 1 ? lessonTimes[1] : null
  let clock = start
  let total = 0
  const rows = (structure?.rows || []).map((row, index) => {
    const planned = Number.isInteger(minutes[index]) && minutes[index] > 0 ? minutes[index] : null
    const value = planned ?? durationIn(String(row.phase?.text || '').split('\n').slice(1).join('\n'))
    const entry = { start: clock, minutes: value }
    if (value) total += value
    // Ohne Dauer lässt sich der Beginn der folgenden Phasen nicht berechnen
    clock = clock !== null && value ? clock + value : null
    return entry
  })
  const lessonMinutes = start !== null && end !== null ? ((end - start) % 1440 + 1440) % 1440 : null
  return { start, end, lessonMinutes, total, rows }
}

/**
 * Inhalt der Zelle „Phase / Zeit“: fetter Phasenname, Beginn der Phase (berechnet), Dauer in Minuten.
 * Weitere Zeilen der bisherigen Zelle (ohne Uhrzeit und Dauer) bleiben erhalten.
 */
export function phaseCellText(name, oldText = '', minutes = null, start = null) {
  const rest = String(oldText).split('\n').slice(1).map(line => line.trim()).filter(Boolean)
  // Zeilen mit Uhrzeit oder reiner Dauer werden neu gesetzt; Dauer in einer Textzeile wird herausgelöst
  const extra = rest
    .filter(line => !DURATION_ONLY.test(line) && !/^\s*\d{1,2}[:.]\d{2}\s*(?:[–-]\s*(?:\d{1,2}[:.]\d{2})?)?\s*(?:\(?\s*(?:ca\.\s*)?\d+\s*Min(?:\.|uten)?\s*\)?)?\s*$/i.test(line))
  const lines = [`**${clean(name)}**`]
  if (start !== null && start !== undefined) lines.push(formatClock(start))
  if (Number.isInteger(minutes) && minutes > 0) lines.push(`(${minutes} Min.)`)
  lines.push(...extra)
  return lines.join('\n')
}

function normalize(text) {
  return String(text || '').replace(/\*\*/g, '').replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim()
}

/**
 * Vergleicht den Vorschlag mit dem aktuellen Verlaufsplan.
 * structure: { lernziele: { index, text }, rows: [{ phase: { index, text }, schueler: …, … }] }
 * limits: aus planLimits(); markiert Felder, die länger als die längste Zelle der Vorlage sind.
 * Liefert nur geänderte Zellen: [{ index, label, oldText, newText, newHtml, length, max, tooLong }]
 */
export function planChanges(structure, proposal, minutes = [], limits = FALLBACK_LIMITS) {
  if (!structure?.rows?.length) throw new Error('Der Verlaufsplan ist nicht geladen.')
  if (structure.rows.length !== proposal.rows.length) throw new Error(`Die Vorlage hat ${structure.rows.length} statt ${proposal.rows.length} Phasenzeilen.`)
  const schedule = planSchedule(structure, minutes)
  const changes = []
  const add = (cell, label, newText, length, max) => {
    if (!cell || !newText || normalize(cell.text) === normalize(newText)) return
    changes.push({ index: cell.index, label, oldText: cell.text || '', newText, newHtml: boldToHtml(newText), length, max, tooLong: Boolean(max) && length > max })
  }
  if (structure.lernziele) {
    const longest = Math.max(0, ...goalLines(proposal.lernziele).map(line => line.length))
    add(structure.lernziele, 'Lernziele', proposal.lernziele, longest, limits.lernziele?.max)
  }
  proposal.rows.forEach((row, rowIndex) => {
    const current = structure.rows[rowIndex]
    const name = clean(row.phase)
    for (const column of planColumns) {
      const cell = current[column.key]
      const isPhase = column.key === 'phase'
      const newText = isPhase ? phaseCellText(row.phase, cell?.text, schedule.rows[rowIndex]?.minutes, schedule.rows[rowIndex]?.start) : row[column.key]
      add(cell, `${name} · ${column.label}`, newText, isPhase ? name.length : visibleLength(newText), limits[column.key]?.max)
    }
  })
  return changes
}

// Hinweis zur Zeitplanung im Vorschlag: { severity, text }
export function describeSchedule(schedule) {
  if (schedule.start === null) return { severity: 'warn', text: 'Kein Stundenbeginn gefunden. Trage im Verlaufsplan unter „Stunde“ die Uhrzeit ein (z. B. „10:35–11:20“), dann werden die Anfangszeiten der Phasen berechnet.' }
  if (schedule.rows.some(row => !row.minutes)) return { severity: 'warn', text: 'Nicht für alle Phasen ist eine Dauer bekannt. Anfangszeiten werden nur bis zur ersten Phase ohne Dauer berechnet.' }
  const end = formatClock(schedule.start + schedule.total)
  if (schedule.lessonMinutes !== null && schedule.total !== schedule.lessonMinutes) {
    const difference = schedule.total - schedule.lessonMinutes
    return { severity: 'warn', text: `Die Phasen ergeben ${schedule.total} Min. (Ende ${end}), die Stunde dauert laut „Stunde“ ${schedule.lessonMinutes} Min. (${difference > 0 ? `${difference} Min. zu viel` : `${-difference} Min. zu wenig`}).` }
  }
  return { severity: 'info', text: `Anfangszeiten berechnet ab ${formatClock(schedule.start)}: ${schedule.total} Min., Ende ${end}.` }
}
