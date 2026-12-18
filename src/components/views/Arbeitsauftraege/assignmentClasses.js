// Klassen mit ihren Arbeitsaufträgen, Klassenarbeiten und Designvorlagen.
// Genutzt von der Seite „Arbeitsaufträge“ und vom Unterrichtsbaukasten (Sparte Arbeitsauftrag).
// Feste Zuordnung zu einer Stunde: lessonIds: ['<Stunden-ID>'] (die ID steht im Unterrichtsbaukasten unter dem Titel
// und ändert sich nie). Der Baukasten übernimmt sie einmalig in die Arbeitsaufträge des Entwurfs.
// Das alte Feld lesson (Vergleich mit dem Stundentitel) wird nur noch einmal je Entwurf ausgewertet, damit bestehende
// Stunden ihre Arbeitsblätter behalten; für neue Zuordnungen nicht mehr verwenden.
export const classes = [
  { name: '3BKGD1/1 MET', items: [
    { title: 'Designvorlage Klassenarbeit', url: '/designvorlagen/klassenarbeiten/3bkgd1-1-met', type: 'worksheet' },
    { title: 'Designvorlage A4', url: '/designvorlagen/a4/3bkgd1-1-met', type: 'worksheet' },
    { title: 'Korrekturvorschläge Klassenarbeit 01', url: '/3bkgd1-1-met/korrekturvorschlaege-klassenarbeit-01', type: 'worksheet' },
    { title: 'Bewertungsbogen Klassenarbeit 01', url: '/3bkgd1-1-met/bewertungsbogen-klassenarbeit-01', type: 'worksheet' },
    { title: 'Buchstaben verformen', url: '/3bkgd1-1-met/buchstaben-verformen', type: 'worksheet', lesson: 'Vom Schriftzug zur Vektorkontur' },
    { title: 'Wissenssicherung: Text und Kontur', url: '/3bkgd1-1-met/text-und-kontur', type: 'worksheet', lesson: 'Vom Schriftzug zur Vektorkontur' },
    { title: 'Boolesche Operationen', url: '/3bkgd1-1-met/boolesche-operationen', type: 'worksheet' },
    { title: 'Boolesche Operationen in Figma', url: '/3bkgd1-1-met/boolesche-operationen-figma', type: 'worksheet' },
    { title: 'Boolesche Operationen Farbe', url: '/3bkgd1-1-met/boolesche-operationen-farbe', type: 'worksheet', lesson: 'ein neues Werkzeug' },
    { title: 'Fliesen in Figma nachbauen', url: '/3bkgd1-1-met/fliesen-nachzeichnen', type: 'worksheet', lesson: ['ein neues Werkzeug', 'Boolesche Operationen in Figma'] },
    { title: 'Fliesen in Figma umsetzen', url: '/3bkgd1-1-met/fliesen-in-figma', type: 'worksheet', lesson: 'ein neues Werkzeug' },
    { title: 'Figma entdecken', url: '/3bkgd1-1-met/figma-entdecken', type: 'worksheet', lesson: 'Figma entdecken' },
    { title: 'Kahoot Farbmischsysteme und Programme BKGD', url: '/kahoot-farbmischsysteme-programme-bkgd', type: 'app' },
    { title: 'Programme im ersten Jahr Medientechnik', url: '/programme-medientechnik-erstes-jahr', type: 'app' },
    { title: 'Hardwarekomponenten', url: '/hardwarekomponenten', type: 'app' },
    { title: 'Farbmischsysteme', url: '/farbmischsysteme', type: 'app' }
  ] },
  { name: '3BKGD1_1_GRD', items: [
    { title: 'Designvorlage Klassenarbeit', url: '/designvorlagen/klassenarbeiten/3bkgd1-1-grd', type: 'worksheet' },
    { title: 'Designvorlage A4', url: '/designvorlagen/a4/3bkgd1-1-grd', type: 'worksheet' },
    { title: 'Klassenarbeit 01', url: '/3bkgd1-1-grd/klassenarbeit-01', type: 'worksheet' },
    { title: 'InDesign-Seiten übernehmen', url: '/3bkgd1-1-grd/indesign-seiten-uebernehmen', type: 'worksheet' }
  ] },
  { name: '1BFD1 BPK', items: [
    { title: 'Designvorlage Klassenarbeit', url: '/designvorlagen/klassenarbeiten/1bfd1-bpk', type: 'worksheet' },
    { title: 'Designvorlage A4', url: '/designvorlagen/a4/1bfd1-bpk', type: 'worksheet' },
    { title: 'Umfang Klassenarbeit 01', url: '/1bfd1/umfang-klassenarbeit-01', type: 'worksheet' },
    { title: 'Klassenarbeit 01', url: '/1bfd1/klassenarbeit-01', type: 'worksheet' },
    { title: 'Kopfhörer freistellen und mit Farbe füllen', url: '/1bfd1/objekt-mit-farbe-fuellen', type: 'worksheet', lesson: 'Objekt in Photoshop mit Farbe füllen' },
    { title: 'Photoshop: Käfer retuschieren', url: '/1bfd1/kaefer-retuschieren', type: 'app' },
    { title: 'Kopierstempel in Photoshop', url: '/1bfd1/medientechnik/adobe-photoshop/mini-tutorials/kopierstempel', type: 'app' }
  ] },
  { name: '3TGG1/2', items: [
    { title: 'Designvorlage Klassenarbeit', url: '/designvorlagen/klassenarbeiten/3tgg1-2', type: 'worksheet' },
    { title: 'Designvorlage A4', url: '/designvorlagen/a4', type: 'worksheet' },
    { title: 'Beispiel Arbeitsblatt – Designreferenz', url: '/material/3tgg12/beispiel-arbeitsblatt.pdf', type: 'pdf', folder: 'Arbeitsaufträge', subject: 'Designreferenz' },
    { title: 'Klassenarbeit 01', url: '/3tgg12/klassenarbeit-01', type: 'worksheet' },
    { title: 'Grundlagen der Einpunktperspektive', url: '/3tgg12/grundlagen-einpunktperspektive', type: 'worksheet', subject: 'Räumliche Darstellung' },
    { title: 'Einpunktperspektive anwenden', url: '/3tgg12/einpunktperspektive-produktdesign', type: 'worksheet', subject: 'Räumliche Darstellung' },
    { title: 'Grundlagen der Zweipunktperspektive', url: '/3tgg12/grundlagen-zweipunktperspektive', type: 'worksheet', subject: 'Räumliche Darstellung', lesson: 'Ein Quader, zwei Fluchtpunkte' },
    { title: 'Zweipunktperspektive anwenden – Version 1', url: '/3tgg12/zweipunktperspektive-anwenden', type: 'worksheet', subject: 'Räumliche Darstellung', lesson: 'Ein Quader, zwei Fluchtpunkte' },
    { title: 'Zweipunktperspektive anwenden – Version 2', url: '/3tgg12/zweipunktperspektive-anwenden-version-2', type: 'worksheet', subject: 'Räumliche Darstellung', lesson: 'Ein Quader, zwei Fluchtpunkte' },
    { title: 'Grundlagen der Schattenkonstruktion', url: '/3tgg12/grundlagen-schattenkonstruktion', type: 'worksheet', subject: 'Räumliche Darstellung', lesson: 'Ein Quader, zwei Fluchtpunkte' },
    { title: 'Dreiseitenansicht', url: '/3tgg12/dreiseitenansicht', type: 'worksheet', subject: 'Räumliche Darstellung' },
    { title: 'Visuelle Kommunikation mit Punkt und Linie', url: '/material/3tgg12/Visuelle_Kommunikation_mit_Punkt_und_Linie.pdf', type: 'pdf' },
    { title: 'Der Punkt und Punktportraits', url: '/material/3tgg12/Der_Punkt_und_Punktportraits.pdf', type: 'pdf' },
    { title: 'Die Linie und Linienportraits', url: '/material/3tgg12/Die_Linie_und_Linienportraits.pdf', type: 'pdf' },
    { title: 'Die Fläche und Flächenportraits', url: '/material/3tgg12/Die_Flaeche_und_Flaechenportraits.pdf', type: 'pdf' },
    { title: 'Sehvorgang', url: '/material/3tgg12/Sehvorgang.pdf', type: 'pdf' },
    { title: 'Eine andere Geschichte des Farbensehens', url: '/material/3tgg12/Eine_andere_Geschichte_des_Farbensehens.pdf', type: 'pdf' },
    { title: 'Gestaltgesetze und Kunst vs. Design', url: '/material/3tgg12/Gestaltgesetze_und_Kunst_VS_Design.pdf', type: 'pdf', folder: 'Präsentationen' },
    { title: 'Rückblick', url: '/material/3tgg12/Rueckblick.pdf', type: 'pdf' },
    { title: 'Semiotik', url: '/material/3tgg12/Semiotik.pdf', type: 'pdf' },
    { title: 'Zeichen und Bezeichnetes', url: '/3tgg12/zeichen-und-bezeichnetes', type: 'worksheet' },
    { title: 'Zeichen, Objekt und Interpretant', url: '/material/3tgg12/3TGG1_2_Zeichen_Objekt_Interpretant.pdf', type: 'pdf' },
    { title: 'Ikon, Index und Symbol', url: '/material/3tgg12/3TGG1_2_Ikon_Index_Symbol.pdf', type: 'pdf' },
    { title: 'Plakatwettbewerb – Zeichenanalyse', url: '/material/3tgg12/3TGG1_2_Plakatwettbewerb_Zeichenanalyse.pdf', type: 'pdf' },
    { title: 'Helligkeit und Sättigung', url: '/3tgg12/helligkeit-und-saettigung', type: 'app' },
    { title: 'Projektion nach DIN ISO 5456', url: '/3tgg12/projektion-nach-din-iso-5456/1', type: 'app' },
    { title: 'Zeichenspiel', url: '/3tgg12/zeichen-spiel', type: 'app' }
  ] },
  { name: '3TGG2', items: [
    { title: 'Designvorlage Klassenarbeit', url: '/designvorlagen/klassenarbeit/3tgg2', type: 'worksheet' },
    { title: 'Designvorlage A4', url: '/designvorlagen/a4/3tgg2', type: 'worksheet' },
    { title: 'Klassenarbeit 01', url: '/3tgg2/klassenarbeit-01', type: 'worksheet' },
    { title: 'Projekt- und Designmanagement', url: '/3tgg2/entwicklung-einer-app-design-thinking', type: 'app' }
  ] }
]

// Dokumente der Sparte „Arbeitsauftrag“: zuerst die A4-Designvorlage, dann die Arbeitsaufträge (ohne Klassenarbeiten)
export function assignmentDocuments(name) {
  const items = classes.find(group => group.name === name)?.items || []
  const template = items.filter(item => item.title === 'Designvorlage A4')
  return [...template, ...items.filter(item => item.type === 'worksheet' && !/designvorlage|klassenarbeit/i.test(item.title))]
}

// Arbeitsauftrag, der zu einem Unterrichtsentwurf gehört (Feld lesson = Titel des Entwurfs), samt Klasse
const normalize = text => String(text || '').toLowerCase().replace(/[–—-]/g, ' ').replace(/\s+/g, ' ').trim()
// Gehört ein Arbeitsauftrag zur Stunde? Der Stundentitel entspricht dem Feld lesson oder enthält es
// (z. B. lesson „Boolesche Operationen“ für „Boolesche Operationen – wie aus zwei Formen …“).
// lesson kann auch eine Liste sein, wenn ein Arbeitsauftrag zu mehreren Stunden gehört.
export function belongsToLesson(item, title) {
  const wanted = normalize(title)
  const lessons = (Array.isArray(item?.lesson) ? item.lesson : [item?.lesson]).map(normalize).filter(Boolean)
  return Boolean(wanted) && lessons.some(lesson => wanted === lesson || wanted.includes(lesson))
}
export function lessonDocument(title) {
  if (!normalize(title)) return null
  for (const group of classes) {
    const item = group.items.find(entry => belongsToLesson(entry, title))
    if (item) return { className: group.name, item }
  }
  return null
}

// A4-Designvorlage einer Klasse (Eintrag „Designvorlage A4“), sonst null
export function a4Template(name) {
  return classes.find(group => group.name === name)?.items.find(item => item.title === 'Designvorlage A4') || null
}
