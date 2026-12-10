<script setup>
import { ref, computed } from 'vue'
import { createStammGroups, createExpertGroups, TOPICS } from '../gruppenpuzzle'
import ExpertenPopup from './ExpertenPopup.vue'

defineProps({
  open: { type: Boolean, default: false },
  closable: { type: Boolean, default: true }
})
const emit = defineEmits(['close', 'overview'])

const studentCount = ref(null)
const groups = ref([])
const expertGroups = ref([])
const selectedMember = ref(null)
const showExpertenOverlay = ref(false)
const weiterCode = ref('')
const errorMessage = ref('')
const pdfContent = ref(null)

const expertenGroup = computed(() => {
  if (!selectedMember.value) return null
  return expertGroups.value.find(g => g.members.includes(selectedMember.value)) || null
})

function toggleMember(label) {
  selectedMember.value = selectedMember.value === label ? null : label
}

function generateGroups() {
  errorMessage.value = ''
  groups.value = []
  expertGroups.value = []

  if (!studentCount.value || studentCount.value < 3) {
    errorMessage.value = 'Bitte gib mindestens 3 Schülerinnen und Schüler ein.'
    return
  }

  groups.value = createStammGroups(studentCount.value)
}

function generateExpertGroups() {
  expertGroups.value = createExpertGroups(groups.value)
}

async function downloadPDF() {
  const html2canvas = (await import('html2canvas')).default
  const canvas = await html2canvas(pdfContent.value, { scale: 2, backgroundColor: '#ffffff' })
  const imgData = canvas.toDataURL('image/png')

  const html = `<!DOCTYPE html><html><head><title>Gruppeneinteilung</title><style>body{margin:0;padding:20px}img{max-width:100%}@media print{body{padding:0}}</style></head><body><img src="${imgData}" style="width:100%"/></body></html>`
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const win = window.open(url, '_blank')
  win.addEventListener('load', () => {
    win.print()
    URL.revokeObjectURL(url)
  })
}
</script>

<template>
  <div class="overlay" :class="{ open }">
    <div class="overlay-content">
      <button v-if="closable" class="close-button" @click="emit('close')">
        Schließen
      </button>

      <RouterLink to="/game?solved=true" class="generate-button back-to-game">Zurück</RouterLink>

      <h1>Gruppenpuzzle zum Thema 3D-Druckverfahren</h1>

      <p>
        Beim Gruppenpuzzle werdet ihr zunächst in Stammgruppen eingeteilt und
        bekommt je eine Expertenrolle. Dann wechselt ihr
        in eure Expertengruppen und erarbeitet dort euer Thema. Anschließend
        kehrt ihr in eure Stammgruppen zurück und erklärt euch gegenseitig
        euer Thema und beantwortet Transferfragen. 
      </p>

      <h2>Stammgruppen generieren</h2>

      <div class="generator">
        <div class="generator-row">
          <input id="student-count" v-model.number="studentCount" type="number" min="1" placeholder="Anzahl SuS" />

          <button class="generate-button" @click="generateGroups">
            generieren
          </button>
        </div>
      </div>

      <div ref="pdfContent">
        <div v-if="groups.length" class="result">
          <h2>Stammgruppen</h2>

          <div class="group-list">
            <div v-for="group in groups" :key="group.id" class="group-card">
              <strong>Gruppe {{ group.id }}</strong>
              <span class="group-size">{{ group.size }} Pers.</span>
              <span
                v-for="member in group.members"
                :key="member.label"
                class="member-tag"
                :class="{ selected: selectedMember === member.label }"
                @click="toggleMember(member.label)"
              >
                {{ member.label }}
              </span>
            </div>
          </div>

          <p class="instruction">Geht nun wie folgt vor:</p>
          <p class="instruction">1. Findet euch in Gruppen dieser Größe zusammen.</p>
          <p class="instruction">2. Vergebt die Rollen in eurer Gruppe.</p>
          <p class="instruction">3. Tippt eure Rolle auf dem Tablet an.</p>
          <p class="instruction">4. Tippt auf „Expertengruppen erstellen".</p>
          <p class="instruction">5. Schaut, in welcher Expertengruppe ihr seid, und tippt dann auf „Deine Expertengruppe finden".</p>
          <p class="instruction">6. Hebt euer Tablet hoch und findet eure Expertengruppe.</p>


          <div class="generator-row">
            <button class="generate-button" @click="generateExpertGroups">
              Expertengruppen erstellen
            </button>
          </div>
        </div>

        <div v-if="expertGroups.length" class="result">
          <h2>Expertengruppen</h2>

          <div class="expert-columns">
            <div v-for="topic in TOPICS" :key="topic" class="expert-column">
              <h3 class="expert-topic">{{ topic }}</h3>
              <div
                v-for="group in expertGroups.filter(g => g.topic === topic)"
                :key="group.id"
                class="group-card"
              >
                <strong>{{ group.id }}</strong>
                <span
                  v-for="member in group.members"
                  :key="member"
                  class="member-tag"
                  :class="{ selected: selectedMember === member }"
                >
                  {{ member }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="expertGroups.length" class="generator-row" style="margin-top: 24px;">
        <button class="generate-button pdf-button" @click="downloadPDF">
          Als PDF downloaden
        </button>
        <button class="generate-button" @click="showExpertenOverlay = true">
          Deine Expertengruppe finden
        </button>
      </div>

      <div v-if="expertGroups.length" class="generator-row" style="margin-top: 16px;">
        <input v-model="weiterCode" class="code-input-small" placeholder="Code" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" />
        <button class="generate-button" @click="weiterCode === 'gmt59' && emit('overview')">
          Weiter
        </button>
      </div>

      <p v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </p>
    </div>
  </div>

  <!-- Steht außerhalb von .overlay: dessen transform würde position: fixed sonst an das Overlay binden. -->
  <ExpertenPopup v-if="showExpertenOverlay" :group="expertenGroup" @close="showExpertenOverlay = false" />
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;

  transform: translateX(100%);
  transition: transform 0.5s ease;

  background: white;
  z-index: 1000;

  overflow-y: auto;
}

.overlay.open {
  transform: translateX(0);
}

.overlay-content {
  width: min(100%, 1000px);
  margin: 0 auto;
  padding: 32px;
}

.close-button,
.generate-button {
  padding: 8px 16px;

  border: none;
  border-radius: 8px;

  background: #222;
  color: white;

  font-size: 17px;
  cursor: pointer;
}

.back-to-game {
  display: inline-block;
  margin-bottom: 16px;
  text-decoration: none;
}

h1 {
  margin-top: 24px;
  font-size: 28px;
}

h2 {
  margin-top: 24px;
  font-size: 22px;
}

h3 {
  margin-top: 16px;
  font-size: 18px;
}

p {
  font-size: 17px;
  line-height: 1.5;
}

.generator {
  margin-top: 24px;
  padding: 16px;

  background: #f5f5f5;
  border-radius: 12px;

  display: flex;
  flex-direction: column;
  gap: 12px;
}

.generator-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.code-input-small {
  width: 160px;
  padding: 10px;
  font-size: 17px;
  color: #999;
  border: 1px solid #999;
  border-radius: 8px;
  outline: none;
}

.code-input-small::placeholder {
  color: #bbb;
}

.code-input-small:focus {
  border-color: #555;
  color: #222;
}

label {
  font-size: 17px;
  font-weight: bold;
}

input {
  width: 200px;
  padding: 10px;

  font-size: 17px;
  border: 1px solid #999;
  border-radius: 8px;
}

.expert-columns {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
  margin-top: 12px;
}

.expert-column {
  background: #f5f5f5;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.expert-topic {
  margin-top: 0;
  margin-bottom: 4px;
}

.group-list {
  margin-top: 12px;

  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}

.group-card {
  padding: 12px;

  display: flex;
  flex-direction: column;
  gap: 6px;

  background: white;
  border-radius: 10px;

  font-size: 17px;
}

.group-size {
  font-size: 15px;
  color: #666;
}

.member-tag {
  padding: 3px 8px;

  background: #222;
  color: white;
  border-radius: 6px;

  font-size: 14px;
  font-family: monospace;

  cursor: pointer;
  user-select: none;
}

.member-tag.selected {
  background: #86efac;
  color: #14532d;
}

.instruction {
  margin-top: 16px;
  font-weight: bold;
}

.error-message {
  margin-top: 16px;
  color: #b91c1c;
  font-weight: bold;
}
</style>
