// Interaktive Demos für die Sparte „Interaktiv“. Welche Demo zu welcher Stunde gehört,
// wird im Unterrichtsentwurf gespeichert (interactiveUrls), nicht hier.
// ratio: Seitenverhältnis des Vorschaurahmens (Standard 16 / 9); width: optionale Höchstbreite (z. B. für Hochformate).
export const interactiveDemos = [
  {
    title: 'Marrakesch-Fliesen: Intro-Animation',
    url: '/material/unterrichtsbaukasten/interaktiv/marrakesch-fliesen.html',
    description: 'Ein Start-up verkauft marokkanische Fliesen in Europa. Links stehen vier Fliesen zur Auswahl; rechts läuft die Intro-Animation der Homepage mit der gewählten Fliese in Endlosschleife. Der Schriftzug „MARRAKECH FORMS“ blendet ein, ein Raster aus weißen Linien baut sich auf, und Fliese für Fliese fahren von außen nach innen die Formen ein – alle Farbebenen einer Fliese gleichzeitig, jede aus ihrer eigenen Richtung. Zum Schluss erscheint der Untertitel „FLIESEN IN MAROKKANISCHER TRADITION“; dann beginnt die Animation von vorn.'
  },
  {
    title: 'Marrakesch-Fliesen: Intro-Animation Skizze',
    url: '/material/unterrichtsbaukasten/interaktiv/marrakesch-fliesen-skizze.html',
    description: 'Skizzenfassung der Intro-Animation „Marrakesch-Fliesen“ mit einer vereinfachten Fliese: weißer Grund mit schwarzen Viertelkreisen in den Ecken, die sich mit den Nachbarfliesen zu ganzen Kreisen ergänzen. Ohne Schriftzug: Beim Öffnen der Homepage baut sich von außen nach innen ein Raster aus dünnen schwarzen Fugen auf. Dann fahren Fliese für Fliese von außen nach innen die Formen ein; jeder schwarze Viertelkreis fliegt einzeln schräg aus seiner Ecke ein, im Uhrzeigersinn kurz nacheinander. Das fertige Muster bleibt kurz stehen, blendet aus, und die Animation beginnt von vorn (Endlosschleife).'
  },
  {
    title: 'Bézier-Kurven',
    url: '/material/unterrichtsbaukasten/interaktiv/bezier-kurven.html',
    description: 'Eine kubische Bézier-Kurve mit zwei Ankerpunkten und zwei Griffpunkten. Alle vier Punkte lassen sich per Drag and Drop verschieben. Der Regler t zeigt Schritt für Schritt, wie der Punkt auf der Kurve entsteht (Zwischenpunkte und Tangente). Darunter erklärt ein kurzer Text Bézier-Kurven und die Illustration.',
    // Seite mit Erklärtext: höherer Vorschaurahmen, darin scrollbar
    ratio: '4 / 5'
  },
  {
    title: 'Fluchtpunkt: Warum entsteht ein Fluchtpunkt?',
    url: '/3tgg12/fluchtpunkt',
    description: 'Drehbare 3D-Szene mit Auge, Bildebene und Quader. Orange Projektionsstrahlen verlaufen vom Auge durch die Eckpunkte des Quaders und erzeugen auf der Bildebene das perspektivische Bild. Regler verändern die Tiefe, die seitliche Drehung des Quaders sowie die Augenhöhe; der Horizont wandert mit. Fluchtpunkte mit Verlängerungen und der Eckwinkel an der vorderen Ecke werden angezeigt.',
    // Seite mit Reglern und Erklärtext: höherer Vorschaurahmen, darin scrollbar
    ratio: '4 / 5'
  },
  {
    title: 'Perspektive: Betrachter und Quader',
    url: '/3tgg12/beobachter',
    description: '3D-Seitenansicht einer Person vor einem Quader. Die gestrichelte Linie zeigt die Augenhöhe (Horizont). Regler verändern den Abstand zum Quader, die seitliche Position und die Augenhöhe der Person sowie die Höhe des Quaders. Eine Rechnung zeigt, wie stark die Rückseite gegenüber der Vorderseite verkürzt erscheint.',
    // Seite mit Reglern und Rechnung: höherer Vorschaurahmen, darin scrollbar
    ratio: '4 / 5'
  },
  {
    title: 'Schattenfall eines Quaders',
    url: '/3tgg12/schattenfall',
    description: 'Drehbare 3D-Szene mit einem Quader im Verhältnis 8,5 × 2,5 × 6, der hochkant auf einer Grundebene steht. Regler drehen den Körper um die senkrechte Achse und kippen ihn nach vorne oder zur Seite; er liegt dabei immer auf dem Boden. Als Lichtquelle lassen sich Sonne (parallele Strahlen) oder Lampe (Punktlicht) wählen, Richtung und Höhe des Lichts sind einstellbar. Eigenschatten und Schlagschatten werden angezeigt, orange Lichtstrahlen verlaufen durch die Eckpunkte, die den Schattenumriss bilden.',
    // Seite mit Reglern und Erklärtext: höherer Vorschaurahmen, darin scrollbar
    ratio: '4 / 5'
  },
  {
    title: 'Weihnachtsplakat: Mix-and-Match-Animation – Version 1',
    url: '/medientechnik/figma/weihnachtsbuch/plakat',
    description: 'Animiertes Hochformat-Plakat „Have a Weird Christmas!“. Kopf, Körper und Beine der Weihnachtskreaturen wechseln alle sechs Sekunden und fahren seitlich ein. So entstehen immer neue Mischfiguren. Unter jedem Teil steht der Name der Person, die es gestaltet hat.',
    // Hochformat 9:16, schmaler Rahmen
    ratio: '9 / 16',
    width: '420px'
  },
  {
    title: 'Weihnachtsplakat: Mix-and-Match-Animation – Version 2',
    url: '/medientechnik/figma/weihnachtsbuch/plakat-v2',
    description: 'Animiertes Hochformat-Plakat „Have a Weird Christmas!“. Kopf, Körper und Beine der Weihnachtskreaturen wechseln alle sechs Sekunden und fahren seitlich ein. So entstehen immer neue Mischfiguren. Unter jedem Teil steht der Name der Person, die es gestaltet hat.',
    // Hochformat 9:16, schmaler Rahmen
    ratio: '9 / 16',
    width: '420px'
  },
  {
    title: 'Weihnachtsplakat: Mix-and-Match-Animation – Version 3',
    url: '/medientechnik/figma/weihnachtsbuch/plakat-v3',
    description: 'Animiertes Hochformat-Plakat „Have a Weird Christmas!“. Kopf, Körper und Beine der Weihnachtskreaturen wechseln und fahren seitlich ein. Die Figuren bewegen sich nur mit den Animationen, die die Schülerinnen und Schüler selbst in ihren SVG-Dateien angelegt haben. Unter jedem Teil steht der Name der Person, die es gestaltet hat.',
    // Hochformat 9:16, schmaler Rahmen
    ratio: '9 / 16',
    width: '420px'
  },
  {
    title: 'Weihnachtsplakat: Mix-and-Match-Animation – Version 4',
    url: '/medientechnik/figma/weihnachtsbuch/plakat-v4',
    description: 'Animiertes Querformat-Plakat (5:2). Links stehen Titel und Fußzeile, rechts läuft die Animation: Kopf, Körper und Beine der Weihnachtskreaturen wechseln und fahren seitlich ein. Die Figuren bewegen sich nur mit den Animationen, die die Schülerinnen und Schüler selbst in ihren SVG-Dateien angelegt haben. Unter jedem Teil steht der Name der Person, die es gestaltet hat.',
    // Querformat 5:2
    ratio: '5 / 2'
  }
]
