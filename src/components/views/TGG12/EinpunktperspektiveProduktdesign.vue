<script setup>
import ArbeitsblattSeiten from './ArbeitsblattSeiten.vue'
import { text, dot, section, header, meta, title } from './arbeitsblattLayout.js'

// Aufgabe 01 für alle, Aufgabe 02 als Zusatzaufgabe für Schnelle (Baselines in mm)
const pages = [
  [
    ...header(1, 1, [meta(14, 'Sozialform', 'Einzelarbeit'), meta(81.8, 'Zeitvorgabe', '20 Minuten'), title('Einpunktperspektive anwenden')]),
    ...section('01', 'Zeichne den Holzquader im Maßstab 1:1 von vorne in der Zentralperspektive.', 64, { bold: true }),
    text(25.1, 77.03, 'Verwende das beiliegende DIN-A4-Blatt im Hoch- oder Querformat, ein Lineal und'),
    text(25.1, 83.13, 'einen Bleistift. Zeichne den Holzquader so, dass seine größte Fläche nach vorne zeigt.'),
    text(25.1, 89.23, 'Beachte die Konstruktionsregeln. Fluchtpunkt und Fluchtlinien sollen sichtbar bleiben.'),
    text(25.1, 95.33, 'Schreibe deinen Namen auf das Blatt.'),
    ...section('02', 'Zusatzaufgabe für Schnelle: Entwirf einen Mini-Bluetooth-Lautsprecher.', 104.1, { bold: true }),
    text(25.1, 117.13, 'Platziere auf deiner Zeichnung aus Aufgabe 01 die folgenden Gestaltungselemente:'),
    ...[['Ein-/Aus-Taste', 125.1], ['Taste zur Bluetooth-Kopplung', 131.9], ['Lautsprechergitter', 138.5]].flatMap(([value, y]) => [dot(26.45, y - 1.43), text(30.4, y, value)]),
    text(25.1, 147.3, 'Arbeite auch hier ausschließlich mit Bleistift. Achte auf eine harmonische Komposition der'),
    text(25.1, 153.4, 'Elemente und eine stimmige Gesamtwirkung.')
  ]
]
</script>
<template>
  <ArbeitsblattSeiten title="Einpunktperspektive anwenden" details="Arbeitsblatt · 1 Seite · DIN A4 · 20 Minuten" filename="Einpunktperspektive_anwenden.pdf" :pages="pages" />
</template>
