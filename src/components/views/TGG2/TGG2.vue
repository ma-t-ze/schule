<template>
  <main class="course-page">
    <h1>3TGG2</h1>
    <nav class="topic-links" aria-label="Unterrichtsthemen">
      <router-link class="topic-link" :to="{ name: '3tgg2-design-thinking' }">
        Projekt- und Designmanagement
      </router-link>
      <router-link class="topic-link" :to="{ name: '3tgg2-web-app-gestalten' }">
        Web-App gestalten
      </router-link>
    </nav>
  </main>
</template>

<style scoped lang="scss">
@import '../TGG12/style.scss';
</style>
