<script setup>
// Board für den Beamer: alle hochgeladenen Buchstaben, ohne Rahmen und Überschrift.
import { useBoardEntries } from './boardEntries.js'
import BoardGrid from './BoardGrid.vue'

const { entries } = useBoardEntries()
</script>

<template>
  <BoardGrid :entries="entries" />
</template>
