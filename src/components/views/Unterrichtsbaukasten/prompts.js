// Feste Texte und Prompt-Bausteine des Unterrichtsbaukastens.
import { classes, basicPreparationContext } from './planning.js'
import { entryTemplates } from './studio.js'

export const emptyStoryMapping = `# Storymapping

| Aktivität | Einleitung | Hauptteil | Schluss |
| --- | --- | --- | --- |
| Tasks | 1. Exposition: Der Einstieg | 2. Steigende Handlung: Erarbeitung<br>3. Klimax: Erkenntnis herausarbeiten<br>4. Ergebnissicherung, Festigung, Lernzielkontrolle | 5. Lösung: Abschluss & Ausblick |
`

export const arrangementDescriptions = {
  'Direkte Instruktion': 'Die Lehrkraft erklärt und demonstriert Inhalte; die Lernenden üben anschließend angeleitet und zunehmend selbstständig.',
  'Lernen durch Lehren': 'Lernende bereiten Inhalte auf und vermitteln sie anderen; dabei vertiefen sie ihr eigenes Verständnis.',
  'Selbstorganisiertes Lernen': 'Lernende planen und steuern ihre Arbeit innerhalb eines vorgegebenen Rahmens zunehmend selbstständig.',
  'Projektunterricht': 'Lernende bearbeiten über mehrere Schritte eine komplexe Fragestellung und erstellen ein Ergebnis oder Produkt.',
  'Planspiel': 'Lernende übernehmen Rollen und treffen Entscheidungen in einer nachgebildeten Situation.',
  'Fallstudie': 'Lernende untersuchen einen konkreten Fall, beurteilen ihn und entwickeln begründete Lösungen.',
  'Lernen aus Lösungsbeispielen': 'Lernende untersuchen ausgearbeitete Lösungswege und übertragen deren Prinzipien auf eigene Aufgaben.',
  'Angeleitetes Experimentieren': 'Lernende erkunden eine Fragestellung durch Versuche, die durch Hinweise oder Arbeitsaufträge unterstützt werden.'
}

export const zienernInstructions = `Zienere das folgende Lernziel. Leite daraus ab, welche konkreten Teilfähigkeiten jemand benötigt, um das übergeordnete Lernziel zu erreichen. Formuliere jeden Punkt als kurzen Satz nach dem Muster „Jemand, der … kann, muss …“. Zerlege unterschiedliche Anforderungen des Hauptziels getrennt. Beschreibe die benötigten Fähigkeiten, keine Aufgaben oder Lernnachweise. Erhalte alle Anforderungen des Hauptziels und passe den Inhalt an das aktuelle Lernziel an.\n\nBeispiele für die Form:\n- Jemand, der vier Kontrasttypen nennen kann, muss ihre Bezeichnungen kennen und aus dem Gedächtnis abrufen können.\n- Jemand, der vier Kontrasttypen auf die Gestaltung von Mode anwenden kann, muss die Wirkung der einzelnen Kontraste erklären und passende Farben für eine beabsichtigte Wirkung auswählen können.\n\nGib ausschließlich die Merkmale als bearbeitbare Liste aus.`

export const taskNames = { erarbeitung: 'Steigende Handlung: Erarbeitung', hoehepunkt: 'Höhepunkt: Sicherung & Erkenntnisgewinn', katastrophe: 'Lösung: Abschluss & Ausblick' }

export function classLabels(classIds) {
  return classes.filter(item => classIds.includes(item.id)).map(item => item.label).join(', ')
}

function entryLabels(entryIds, fallback) {
  return entryTemplates.filter(item => entryIds.includes(item.id)).map(item => `${item.label}: ${item.description}`).join('; ') || fallback
}

// Schritt 01: Lernziel vorschlagen
export function goalPrompt(form, classIds) {
  return `Formuliere ein konkretes, überprüfbares Lernziel auf Deutsch. Gib ausschließlich das Lernziel aus.\n\n${basicPreparationContext(form)}\nKlasse: ${classLabels(classIds) || 'nicht angegeben'}`
}

// Schritt 02: Merkmale des Lernziels vorschlagen
export function featuresPrompt(form) {
  return `Zienere das folgende Lernziel und gib die Merkmale als bearbeitbare Liste aus.\n\n${basicPreparationContext(form)}\nLernziel: ${form.goal}`
}

// Schritt 02: Storymapping um Subtasks ergänzen; goalContext enthält Lernziel- und Lerntheorie-Angaben
export function lessonPrompt({ form, classIds, entryIds, goalContext, storyMapping }) {
  return `Schlage einen kurzen, prägnanten Unterrichtstitel vor und ergänze das bestehende Storymapping um konkrete Subtasks passend zu Lernziel und Angaben. Die Aktivitäten und Tasks Exposition, Steigende Handlung (Erarbeitung), Erkenntnis, Sicherung und Lösung: Abschluss & Ausblick bleiben unverändert. Gib ausschließlich ein JSON-Objekt ohne Markdown zurück, mit genau diesen sechs Schlüsseln: "titel", "exposition", "erarbeitung", "hoehepunkt", "sicherung", "katastrophe". "titel" enthält den kurzen Unterrichtstitel als einzeilige Zeichenkette. Jeder der fünf anderen Werte ist ein Array mit ein bis zwei kurzen, unterschiedlichen Sätzen aus Schülersicht im Muster „Als Schüler will ich …“. Erfinde keine Materialien oder Links. Berücksichtige bereits vorhandene Subtasks und vermeide Wiederholungen.

${basicPreparationContext(form)}
Klasse: ${classLabels(classIds) || 'nicht angegeben'}
Lernziel: ${form.goal}
Gewählter Einstieg: ${entryLabels(entryIds, 'frei vorschlagen')}
Lehr-Lern-Arrangement: ${form.arrangement || 'frei vorschlagen'}
Merkmale: ${form.evidence || 'keine angegeben'}
Vorgaben: ${form.requirements || 'keine angegeben'}${goalContext}

Bestehendes Storymapping:
${storyMapping}`
}

// Nur die Subtasks der Exposition anpassen
export function entryAdjustPrompt({ form, classIds, entryIds, guidance, storyMapping }) {
  const selected = entryLabels(entryIds, 'nicht festgelegt')
  return `Passe ausschließlich die Subtasks der Exposition an. Nutze die zusätzlichen Angaben, den ausgewählten Einstieg und den bestehenden Unterrichtskontext. Gib ausschließlich JSON ohne Markdown zurück: {"subtasks":["Als Schüler will ich …"]}. Gib ein bis sechs kurze, konkrete Subtasks aus; die Liste ersetzt die bisherigen Expositions-Subtasks. Ändere keine anderen Karten und erfinde keine Materialien oder Links.

${basicPreparationContext(form)}
Klasse: ${classLabels(classIds) || 'nicht angegeben'}
Lernziel: ${form.goal || 'nicht angegeben'}
Ausgewählter Einstieg: ${selected}
Zusätzliche Informationen: ${guidance.trim()}

Bestehendes Storymapping:
${storyMapping}`
}

// Nur die Subtasks einer Karte (erarbeitung, hoehepunkt, katastrophe) anpassen
export function taskAdjustPrompt({ form, classIds, key, guidance, storyMapping }) {
  return `Passe ausschließlich die Subtasks von „${taskNames[key]}“ an. Nutze die zusätzlichen Angaben und den Unterrichtskontext. Gib ausschließlich JSON ohne Markdown zurück: {"subtasks":["Als Schüler will ich …"]}. Gib ein bis sechs kurze, konkrete Subtasks aus; die Liste ersetzt die bisherigen Subtasks dieser Karte. Ändere keine anderen Karten und erfinde keine Materialien oder Links.

${basicPreparationContext(form)}
Klasse: ${classLabels(classIds) || 'nicht angegeben'}
Lernziel: ${form.goal || 'nicht angegeben'}
Lehr-Lern-Arrangement: ${form.arrangement || 'nicht angegeben'}
Zusätzliche Informationen: ${guidance.trim()}

Bestehendes Storymapping:
${storyMapping}`
}
