<script setup>
import Dialog from 'primevue/dialog'

defineProps({ theory: { type: Object, default: null } })
const visible = defineModel('visible', { type: Boolean, default: false })
</script>

<template>
  <Dialog v-model:visible="visible" :header="theory?.title || theory?.name" modal dismissable-mask :style="{ width: 'min(640px, calc(100vw - 32px))' }">
    <div v-if="theory" class="theory-overlay">
      <template v-if="theory.sections">
        <section v-for="(section, index) in theory.sections" :key="index" class="method-section">
          <h3 v-if="section.heading">{{ section.heading }}</h3>
          <p v-if="section.paragraph">{{ section.paragraph }}</p>
          <div v-if="section.rows" class="cognitive-table-scroll" tabindex="0" role="region" aria-label="Arten der Leistungsdiagnostik"><table class="cognitive-table"><thead><tr><th v-for="column in section.columns" :key="column" scope="col">{{ column }}</th></tr></thead><tbody><tr v-for="row in section.rows" :key="row[0]"><th scope="row">{{ row[0] }}</th><td v-for="(cell, index) in row.slice(1)" :key="index">{{ cell }}</td></tr></tbody></table></div>
          <component :is="section.ordered ? 'ol' : 'ul'" v-if="section.items"><li v-for="item in section.items" :key="item.prefix || item.text"><strong v-if="item.prefix">{{ item.prefix }} </strong>{{ item.text }}<template v-if="item.label"> → <strong>{{ item.label }}</strong></template><ul v-if="item.children"><li v-for="child in item.children" :key="child">{{ child }}</li></ul></li></component>
        </section>
      </template>
      <p v-else>{{ theory.summary }}</p>
      <p v-if="!theory.custom" class="help">Zusammenfassung aus „Unterrichtsplanung“, PDF-Seiten {{ theory.pages }}.</p>
    </div>
  </Dialog>
</template>

<style scoped src="./shared.css"></style>
<style scoped>
.theory-overlay { line-height: 1.75; }
.method-section + .method-section { margin-top: 22px; }
.method-section h3 { font-size: 17px; font-weight: 600; margin: 0 0 8px; }
.method-section p, .method-section ul, .method-section ol { margin: 8px 0; }
.method-section ul, .method-section ol { padding-left: 24px; }
.method-section li { margin: 5px 0; }
.theory-overlay .help { font-size: 13px; color: #526166; }
</style>
