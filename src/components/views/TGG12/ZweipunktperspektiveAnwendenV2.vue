<script setup>
import ArbeitsblattSeiten from './ArbeitsblattSeiten.vue'
import { text, section, header, meta, title } from './arbeitsblattLayout.js'

// Version 2: Gegenstück zu „Einpunktperspektive anwenden“, ohne Zusatzaufgabe (Baselines in mm)
const pages = [
  [
    ...header(1, 1, [meta(14, 'Sozialform', 'Einzelarbeit'), meta(81.8, 'Zeitvorgabe', '20 Minuten'), title('Zweipunktperspektive anwenden')]),
    ...section('01', 'Zeichne den Holzquader im Maßstab 1:1 über Eck in der Zweipunktperspektive.', 64, { bold: true }),
    text(25.1, 77.03, 'Verwende das beiliegende DIN-A4-Blatt im Querformat, ein Lineal und einen Bleistift.'),
    text(25.1, 83.13, 'Zeichne den Holzquader so, dass eine senkrechte Kante nach vorne zeigt.'),
    text(25.1, 89.23, 'Lege beide Fluchtpunkte auf eine Horizontlinie und möglichst weit auseinander.'),
    text(25.1, 95.33, 'Beachte die Konstruktionsregeln. Horizontlinie, beide Fluchtpunkte und die'),
    text(25.1, 101.43, 'Fluchtlinien sollen sichtbar bleiben. Schreibe deinen Namen auf das Blatt.')
  ]
]
</script>
<template>
  <ArbeitsblattSeiten title="Zweipunktperspektive anwenden – Version 2" details="Arbeitsblatt · Version 2 · 1 Seite · DIN A4 · 20 Minuten" filename="Zweipunktperspektive_anwenden_Version_2.pdf" :pages="pages" />
</template>
