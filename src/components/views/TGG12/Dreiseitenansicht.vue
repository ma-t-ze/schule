<script setup>
import ArbeitsblattSeiten from './ArbeitsblattSeiten.vue'
import { BODY, text, dot, section, header, meta, title } from './arbeitsblattLayout.js'

// Konstruktionsregeln nach den Grundsätzen des technischen Zeichnens
// (Projektionsmethode 1 nach DIN ISO 5456-2, Linienarten nach DIN ISO 128, Bemaßung nach DIN 406 / DIN EN ISO 129-1)
const bullets = (items, y, step = 6.6) => items.flatMap((value, index) => [dot(26.45, y + index * step - 1.43), text(30.4, y + index * step, value)])
const subheading = (y, value) => text(25.1, y, value, BODY, 'bold')

const pages = [
  [
    ...header(1, 1, [meta(14, 'Sozialform', 'Einzelarbeit'), meta(81.8, 'Zeitvorgabe', '45 Minuten'), title('Dreiseitenansicht')]),
    ...section('01', 'Zeichne eine Dreiseitenansicht des Holzquaders im Maßstab 1:1 und bemaße sie.', 64, { bold: true }),
    text(25.1, 77.03, 'Verwende das beiliegende DIN-A4-Blatt, ein Lineal, ein Geodreieck und einen Bleistift.'),
    text(25.1, 83.13, 'Miss den Holzquader aus und zeichne die drei Ansichten. Beachte dabei die folgenden'),
    text(25.1, 89.23, 'Konstruktionsregeln.'),
    text(25.1, 100, 'Konstruktionsregeln', 4.41, 'bold'),
    subheading(108, 'Anordnung der Ansichten (Projektionsmethode 1)'),
    ...bullets([
      'Die Vorderansicht steht oben links.',
      'Die Draufsicht steht senkrecht unter der Vorderansicht.',
      'Die Seitenansicht von links steht waagerecht rechts neben der Vorderansicht.',
      'Die Ansichten liegen höhengleich, breitengleich und tiefengleich zueinander.'
    ], 115),
    subheading(143.4, 'Linienarten'),
    ...bullets([
      'Körperkanten: breite Volllinie (ca. 0,5 mm), kräftig nachziehen',
      'Maßlinien und Maßhilfslinien: schmale Volllinie (ca. 0,25 mm)',
      'Hilfslinien (Konstruktionslinien): sehr dünn und hell, nur leicht vorzeichnen'
    ], 150),
    subheading(171.8, 'Bemaßung'),
    ...bullets([
      'Maße stehen außerhalb der Ansichten, nie im Objekt.',
      'Die erste Maßlinie liegt etwa 10 mm von der Körperkante entfernt.',
      'Maßhilfslinien ragen etwa 2 mm über die Maßlinie hinaus.',
      'Maßlinien kreuzen sich nicht.',
      'Maßpfeile sind schmal, ausgefüllt und berühren die Maßhilfslinie.',
      'Maßzahlen in mm ohne Einheit, mittig über der Maßlinie, von unten oder rechts lesbar.',
      'Jedes Maß wird nur einmal eingetragen.'
    ], 178.4)
  ]
]
</script>
<template>
  <ArbeitsblattSeiten title="Dreiseitenansicht" details="Arbeitsblatt · 1 Seite · DIN A4 · 45 Minuten" filename="Dreiseitenansicht.pdf" :pages="pages" />
</template>
