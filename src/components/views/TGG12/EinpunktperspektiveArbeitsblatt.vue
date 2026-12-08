<script setup>
import ArbeitsblattSeiten from './ArbeitsblattSeiten.vue'
import { RULE, text, runs, line, box, section, terms, gapText, header, meta, title } from './arbeitsblattLayout.js'

const ILLUSTRATION = '/3tgg12/einpunktperspektive/oberseite.svg'

const pages = [
  [
    ...header(1, 2, [meta(14, 'Sozialform', 'Einzelarbeit'), meta(81.8, 'Zeitvorgabe', '10 Minuten'), title('Grundlagen der Einpunktperspektive')]),
    // Zeichnung ohne eigene Aufgabe: Quader mit verlängerten Kanten, Horizontlinie und Fluchtpunkt (110.6 | 78.9)
    box(25.3, 63.9, 170.6, 71.4),
    ...[94, 101.1, 121].map(y => line(25.3, y, 195.9, y, RULE, 0.15)),
    line(25.3, 78.9, 195.9, 78.9, RULE, 0.15),
    ...[96.4, 124.8].map(x => line(x, 63.9, x, 135.3, RULE, 0.15)),
    line(74.5, 135.3, 120.19, 63.9, RULE, 0.15),
    line(146.7, 135.3, 101.01, 63.9, RULE, 0.15),
    { t: 'poly', points: [[96.4, 101.1], [100.95, 94], [120.26, 94], [124.8, 101.1]], sw: 0.7 },
    box(96.4, 101.1, 28.4, 19.9, { sw: 0.7 }),
    ...section('01', 'Die Zentralperspektive mit Fachbegriffen beschreiben', 145, { bold: true }),
    text(25.1, 158, 'Fülle den Lückentext aus. Verwende dafür die Begriffe unten.'),
    ...gapText([
      { n: 'a)', parts: ['Waagerechte und senkrechte Kanten bleiben', [114.3, 154.3], [154.3, '.']] },
      { n: 'b)', parts: ['Die nach hinten führenden Kanten laufen im', [112.6, 152.6], [153.9, 'zusammen.']] },
      { n: 'c)', parts: ['Die nach hinten führenden Kanten heißen', [108.4, 148.4], [148.4, '.']] },
      { n: 'd)', parts: ['Die', [39.9, 79.9], [81.2, 'liegt auf Augenhöhe des Betrachters']] },
      { parts: ['und geht durch den Fluchtpunkt.'] }
    ], 169, 11.9),
    ...terms(225.5, [['Horizontlinie', 44.8, 71.8], ['parallel', 73.9, 91.14], ['Fluchtpunkt', 93.24, 117.75], ['Fluchtlinien', 119.85, 144.43]]),
    ...section('02', 'Zeichnung beschriften', 242, { bold: true }),
    text(25.1, 255, 'Beschrifte in der obigen Zeichnung die Horizontlinie, den Fluchtpunkt und eine Fluchtlinie.')
  ],
  [
    ...header(2, 2, [runs(14, 45.8, 3.175, [{ v: 'Arbeitsblatt' }, { v: 'Grundlagen der Einpunktperspektive', w: 'bold', gap: 1.6 }])]),
    ...section('03', 'Verhalten der Oberseite', 51.1, { bold: true }),
    text(25.1, 64.03, 'Halte den Holzquader frontal vor dich auf Augenhöhe. Bewege ihn langsam nach oben und'),
    text(25.1, 70.13, 'unten, ohne ihn zu drehen. Achte darauf, wie sich dabei die sichtbare Oberseite verändert,'),
    text(25.1, 76.23, 'und ergänze den Satz mit dem passenden Begriff.'),
    { t: 'image', href: ILLUSTRATION, x: 38.1, y: 86.08, w: 144.63, h: 74.79, alt: 'Person blickt auf einen Holzquader in der Hand, der auf und ab bewegt wird' },
    ...gapText([
      { n: 'a)', parts: ['Je näher der Quader an der Horizontlinie liegt, desto'] },
      { parts: [[32.5, 72.5], [73.8, 'wird seine Oberseite perspektivisch verkürzt dargestellt.']] },
      { n: 'b)', parts: ['Je weiter der Quader von der Horizontlinie entfernt liegt, desto'] },
      { parts: [[32.5, 72.5], [73.8, 'wird seine Oberseite perspektivisch verkürzt dargestellt.']] }
    ], 178.33, 11.9),
    ...terms(222.9, [['stärker', 44.8, 60.72], ['schwächer', 62.82, 85.78]])
  ]
]
</script>
<template>
  <ArbeitsblattSeiten title="Grundlagen der Einpunktperspektive" details="Arbeitsblatt · 2 Seiten · DIN A4 · 10 Minuten" filename="Grundlagen_Einpunktperspektive.pdf" :pages="pages" />
</template>
