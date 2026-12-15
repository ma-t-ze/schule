<script setup>
// Eigenständige Seite für die Fluchtpunkt-Erklärung, damit sie im Unterrichtsbaukasten
// unter „Interaktiv“ im Vorschaurahmen (iframe) gezeigt werden kann.
import FluchtpunktErklaerung from './FluchtpunktErklaerung.vue'
</script>
<template>
  <main class="fluchtpunkt-demo"><FluchtpunktErklaerung /></main>
</template>
<style scoped>
.fluchtpunkt-demo { box-sizing: border-box; min-height: 100vh; padding: 0 16px 16px; background: var(--school-surface); }
</style>
