<script setup>
// Eigenständige Seite für das animierte Weihnachtsplakat, damit es im Unterrichtsbaukasten
// unter „Interaktiv“ im Vorschaurahmen (iframe) gezeigt werden kann.
import WeihnachtsbuchPoster from './WeihnachtsbuchPoster.vue'
</script>
<template>
  <main class="plakat-demo"><WeihnachtsbuchPoster poster-only /></main>
</template>
<style scoped>
.plakat-demo { box-sizing: border-box; height: 100vh; padding: 0; display: grid; place-items: center; background: #0d1d2e; overflow: hidden; }
.plakat-demo > :deep(*) { height: 100%; }
</style>
