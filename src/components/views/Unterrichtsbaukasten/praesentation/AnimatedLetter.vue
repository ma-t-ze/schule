<script setup>
// Zeichnet einen Buchstaben im Zwischenstand t zwischen vorher (0) und verschoben (1).
import { computed } from 'vue'
import { morphPath } from '../svgMorph.js'

const props = defineProps({
  paths: { type: Array, required: true },
  viewBox: { type: Array, default: null },
  t: { type: Number, default: 0 },
  label: { type: String, default: 'Animierter Buchstabe' }
})
const frames = computed(() => props.paths.map(path => ({ d: morphPath(path, props.t), fill: path.fill, fillRule: path.fillRule })))
</script>

<template>
  <svg :viewBox="viewBox ? viewBox.join(' ') : undefined" role="img" :aria-label="label" overflow="visible" preserveAspectRatio="xMidYMid meet">
    <path v-for="(path, index) in frames" :key="index" :d="path.d" :fill="path.fill" :fill-rule="path.fillRule" />
  </svg>
</template>
