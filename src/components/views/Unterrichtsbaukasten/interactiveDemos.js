// Interaktive Demos für die Sparte „Interaktiv“. Welche Demo zu welcher Stunde gehört,
// wird im Unterrichtsentwurf gespeichert (interactiveUrls), nicht hier.
// ratio: Seitenverhältnis des Vorschaurahmens (Standard 16 / 9).
export const interactiveDemos = [
  {
    title: 'Marrakesch-Fliesen: Intro-Animation',
    url: '/material/unterrichtsbaukasten/interaktiv/marrakesch-fliesen.html',
    description: 'Ein Start-up verkauft marokkanische Fliesen in Europa. Beim Öffnen der Homepage blendet der Schriftzug „MARRAKECH FORMS“ ein. Dann baut sich ein Raster aus weißen Linien auf, und Fliese für Fliese fahren von außen nach innen die Formen ein – Rot, Blau und Grün jeweils gleichzeitig. Zum Schluss erscheint der Untertitel „FLIESEN IN MAROKKANISCHER TRADITION“.'
  },
  {
    title: 'Bézier-Kurven',
    url: '/material/unterrichtsbaukasten/interaktiv/bezier-kurven.html',
    description: 'Eine kubische Bézier-Kurve mit zwei Ankerpunkten und zwei Griffpunkten. Alle vier Punkte lassen sich per Drag and Drop verschieben. Der Regler t zeigt Schritt für Schritt, wie der Punkt auf der Kurve entsteht (Zwischenpunkte und Tangente). Darunter erklärt ein kurzer Text Bézier-Kurven und die Illustration.',
    // Seite mit Erklärtext: höherer Vorschaurahmen, darin scrollbar
    ratio: '4 / 5'
  }
]
