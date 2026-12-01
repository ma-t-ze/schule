<script setup>
import Panel from 'primevue/panel'
const props = defineProps({ topic: String, links: { type: Array, default: () => [] }, materials: { type: Array, default: () => [] }, endpoint: String, selected: Object, admin: Boolean, busy: Boolean })
const emit = defineEmits(['select', 'page', 'material', 'delete', 'upload'])
const categories = [{ id: 'p', title: 'Präsentationen' }, { id: 'a', title: 'Arbeitsaufträge' }]
const categoryOf = link => link.category || (link.number === 7 ? 'p' : 'a')
const materialsFor = category => props.materials.filter(item => item.topic === `${props.topic}:${category}` || (category === 'a' && item.topic === props.topic))
</script>
<template>
  <Panel v-for="category in categories" :key="category.id" :header="category.title" toggleable collapsed class="class-subpanel">
    <nav class="topic-links" :aria-label="`${category.title} · ${topic}`">
      <template v-for="link in links.filter(item => categoryOf(item) === category.id)" :key="link.number">
        <span v-if="link.inactive" class="topic-inactive" aria-disabled="true">#{{ link.number }} {{ link.title }} <small>· derzeit nicht verfügbar</small></span>
        <button v-else type="button" :aria-pressed="selected?.number === link.number" @click="emit(link.href ? 'select' : 'page', link)">#{{ link.number }} {{ link.title }}</button>
      </template>
      <div v-for="item in materialsFor(category.id)" :key="item.id" class="uploaded-row"><button type="button" class="uploaded-title" :aria-pressed="selected?.href === `${endpoint}?id=${item.id}`" @click="emit('material', item)">{{ item.title }}</button><button v-if="admin" type="button" class="delete-material" :disabled="busy" :aria-label="`${item.title} löschen`" title="PDF löschen" @click="emit('delete', item)">×</button></div>
      <span v-if="!links.some(item => categoryOf(item) === category.id) && !materialsFor(category.id).length && !admin" class="topic-inactive">Noch keine Materialien vorhanden.</span>
      <label v-if="admin" class="upload-link">＋ Datei hochladen (PDF)<input type="file" accept="application/pdf,.pdf" :disabled="busy" @change="emit('upload', $event, `${topic}:${category.id}`)" /></label>
    </nav>
  </Panel>
</template>
