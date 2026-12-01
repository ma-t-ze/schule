import { learningTheoryDocuments } from './learningTheories.js'

const tensionCurve = learningTheoryDocuments.find(item => item.id === 'spannungskurve')
const descriptions = [
  { pattern: /^einleitung$/i, title: 'Einleitung', headings: ['1. Exposition:'] },
  { pattern: /^hauptteil$/i, title: 'Hauptteil', headings: ['2. Steigende Handlung:', '3. Höhepunkt'] },
  { pattern: /^schluss$/i, title: 'Schluss', headings: ['5. Katastrophe'] },
  { pattern: /^exposition(?:\s*:\s*der einstieg(?:\s*\(ca\.\s*5[–-]10 minuten\))?)?$/i, title: 'Exposition', headings: ['1. Exposition:'] },
  { pattern: /^steigende handlung(?:\s*(?:\(erarbeitung\)|:\s*erarbeitung))?$/i, title: 'Steigende Handlung (Erarbeitung)', headings: ['2. Steigende Handlung:'] },
  { pattern: /^(?:(?:klimax\s*:\s*)?erkenntnis(?:\s+herausarbeiten)?|höhepunkt(?:\s*:\s*sicherung\s*&\s*erkenntnisgewinn)?)$/i, title: 'Höhepunkt', headings: ['3. Höhepunkt'] },
  { pattern: /^(?:sicherung(?:\s*[–—-]\s*anwendung und festigung)?|ergebnissicherung,\s*festigung,\s*lernzielkontrolle)$/i, title: 'Sicherung', headings: [] },
  { pattern: /^(?:katastrophe(?:\s*\/\s*lösung)?|lösung\s*:\s*abschluss\s*&\s*ausblick)$/i, title: 'Katastrophe / Lösung', headings: ['5. Katastrophe'] }
]
export function dramaturgyInfo(value) {
  const label = String(value || '').replace(/\*\*/g, '').replace(/^\s*\d+[.)]\s*/, '').trim()
  const match = descriptions.find(item => item.pattern.test(label))
  if (!match) return null
  if (match.title === 'Sicherung') return { title: 'Sicherung', sections: [{ heading: 'Drei Funktionen der Sicherung', items: [
    { prefix: 'Ergebnissicherung:', text: 'Die gewonnenen Erkenntnisse werden zusammengefasst, strukturiert und beispielsweise schriftlich festgehalten.' },
    { prefix: 'Festigung:', text: 'Die Schüler wenden das erworbene Wissen an und vertiefen es dadurch.' },
    { prefix: 'Lernzielkontrolle:', text: 'Die Lehrkraft überprüft, ob die Schüler die angestrebten Kompetenzen erworben haben.' }
  ] }] }
  return { title: match.title, sections: match.headings.map(heading => tensionCurve.sections.find(section => section.heading?.startsWith(heading))).filter(Boolean) }
}

export function displayDramaturgyTask(value) {
  const text = String(value || '')
  const plain = text.replace(/\*\*/g, '').trim()
  if (/^(?:sicherung(?:\s*[–—-]\s*anwendung und festigung)?|ergebnissicherung,\s*festigung,\s*lernzielkontrolle)$/i.test(plain)) return 'Ergebnissicherung, Festigung, Lernzielkontrolle'
  if (/^(?:klimax\s*:\s*)?erkenntnis(?:\s+herausarbeiten)?$/i.test(plain)) return 'Klimax: Erkenntnis herausarbeiten'
  if (/^exposition(?:\s*:\s*der einstieg(?:\s*\(ca\.\s*5[–-]10 minuten\))?)?$/i.test(plain)) return 'Exposition: Der Einstieg'
  if (/^steigende handlung(?:\s*(?:\(erarbeitung\)|:\s*erarbeitung))?$/i.test(plain)) return 'Steigende Handlung: Erarbeitung'
  if (/^(?:katastrophe(?:\s*\/\s*lösung)?|lösung\s*:\s*abschluss\s*&\s*ausblick)$/i.test(plain)) return 'Lösung: Abschluss & Ausblick'
  if (/^höhepunkt$/i.test(plain)) return 'Höhepunkt: Sicherung & Erkenntnisgewinn'
  return text
}

const storyExamples = {
  Exposition: 'Verschiedene Rottöne betrachten und beschreiben, worin sie sich unterscheiden.',
  'Steigende Handlung (Erarbeitung)': 'Im Grafikprogramm untersuchen, wie Rot heller, dunkler, kräftiger oder unbunter wird, und Farbreihen erstellen.',
  'Höhepunkt': 'Die Farbreihen vergleichen und die Farbmerkmale Helligkeit und Sättigung gemeinsam herausarbeiten.',
  Sicherung: 'Die Definitionen festhalten und neue Farbbeispiele anhand von Helligkeit und Sättigung beschreiben.',
  'Katastrophe / Lösung': 'Die Rottöne vom Einstieg erneut betrachten und ihre Unterschiede mit den Fachbegriffen erklären.'
}
export function dramaturgyExample(value) {
  return storyExamples[dramaturgyInfo(value)?.title] || ''
}
