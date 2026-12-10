<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const gameCode = ref('')

function startGame() {
  document.activeElement?.blur()
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0

  if (gameCode.value === 'gmt') {
    window.location.href = '/game'
  } else if (gameCode.value === 'uebersicht') {
    router.push('/3dprint?overview=true')
  }
}
</script>

<template>
  <div class="start-overlay">
    <div class="start-inner">
      <div class="start-row">
        <input
          v-model="gameCode"
          class="code-input"
          placeholder="Code"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="none"
          spellcheck="false"
          @keyup.enter="startGame"
        />
        <button class="start-button" @click="startGame">
          Start
        </button>
      </div>
      <p class="start-hint">Nutze im weiteren Verlauf nur die Navigationselemente der Anwendung – nicht den Zurück-Button des Browsers.</p>
    </div>
  </div>
</template>

<style scoped>
.start-overlay {
  position: fixed;
  inset: 0;
  z-index: 900;

  display: flex;
  align-items: center;
  justify-content: center;

  background: white;

  transition: transform 0.5s ease;
}

.start-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.start-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.code-input {
  width: 180px;
  padding: 14px 18px;

  font-size: 20px;
  color: #999;

  border: 2px solid #ddd;
  border-radius: 8px;
  outline: none;
}

.code-input::placeholder {
  color: #bbb;
}

.code-input:focus {
  border-color: #999;
  color: #222;
}

.start-button {
  padding: 14px 28px;

  border: none;
  border-radius: 8px;

  background: #222;
  color: white;

  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
}

.start-button:hover {
  opacity: 0.85;
}

.start-hint {
  font-size: 22px;
  line-height: 1.5;
  color: #2563eb;
  text-align: center;
  margin: 0;
  max-width: 50%;
}
</style>
