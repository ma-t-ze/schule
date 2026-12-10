<script setup>
import { ref, watch } from 'vue'

defineProps({ showButton: { type: Boolean, default: false } })
const emit = defineEmits(['game', 'gruppenpuzzle', 'restart'])

const open = ref(false)

// The menu closes by itself after two seconds.
watch(open, value => {
  if (value) setTimeout(() => { open.value = false }, 2000)
})

function choose(event) {
  open.value = false
  emit(event)
}
</script>

<template>
  <button v-if="showButton" class="burger-button" @click="open = true">
    <span></span>
    <span></span>
    <span></span>
  </button>

  <div class="burger-overlay" :class="{ open }">
    <button class="burger-close" @click="open = false">✕</button>
    <button class="burger-item" @click="choose('game')">Game</button>
    <button class="burger-item" @click="choose('gruppenpuzzle')">Gruppenpuzzle</button>
    <button class="burger-item burger-item--secondary" @click="choose('restart')">Neu starten</button>
  </div>

  <div v-if="open" class="burger-backdrop" @click="open = false"></div>
</template>

<style scoped>
.burger-button {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 950;

  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;

  width: 44px;
  height: 44px;
  padding: 8px;

  background: #222;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.burger-button span {
  display: block;
  height: 2px;
  background: white;
  border-radius: 2px;
}

.burger-overlay {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 30%;
  z-index: 940;

  display: flex;
  flex-direction: column;
  padding: 80px 32px 32px;
  gap: 16px;

  background: white;

  transform: translateX(100%);
  transition: transform 0.4s ease;
}

.burger-overlay.open {
  transform: translateX(0);
}

.burger-close {
  position: absolute;
  top: 24px;
  right: 24px;

  padding: 8px 12px;

  background: none;
  border: none;

  font-size: 22px;
  cursor: pointer;
  color: #222;
}

.burger-item {
  width: 100%;
  padding: 16px;

  text-align: center;
  text-decoration: none;

  background: #222;
  color: white;
  border: none;
  border-radius: 8px;

  font-size: 18px;
  cursor: pointer;
}

.burger-item:hover {
  opacity: 0.85;
}

.burger-item--secondary {
  background: transparent;
  color: #999;
  border: 2px solid #ddd;
}

.burger-backdrop {
  position: fixed;
  inset: 0;
  z-index: 930;
  background: rgba(0,0,0,0.2);
}
</style>
