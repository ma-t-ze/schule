<script setup>
// Beispielansicht: das hochgeladene M 23-mal, alle auf einer Seite und an die Fenstergröße angepasst.
// beispiel-m.json ist eine Kopie des hochgeladenen Eintrags (nur Formdaten), damit das Beispiel unabhängig vom Board funktioniert.
import letter from './beispiel-m.json'
import BoardGrid from './BoardGrid.vue'

const COUNT = 23
const entries = Array.from({ length: COUNT }, (_, index) => ({ ...letter, id: `beispiel-m-${index + 1}` }))
</script>

<template>
  <BoardGrid :entries="entries" :per-page="COUNT" />
</template>
