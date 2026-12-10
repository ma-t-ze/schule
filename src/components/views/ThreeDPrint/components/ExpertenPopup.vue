<script setup>
// Großanzeige der eigenen Expertengruppe, damit sich die Gruppen im Raum finden.
defineProps({ group: { type: Object, default: null } })
const emit = defineEmits(['close'])
</script>

<template>
  <div class="experten-backdrop" @click="emit('close')"></div>
  <div class="experten-overlay">
    <button class="experten-close" @click="emit('close')">✕ Schließen</button>

    <div v-if="group" class="experten-content">
      <span class="experten-label">{{ group.id }}</span>
    </div>

    <div v-else class="experten-content">
      <p>Wähle zuerst eine Rolle aus den Stammgruppen aus.</p>
    </div>
  </div>
</template>

<style scoped>
.experten-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1999;
  background: rgba(0, 0, 0, 0.4);
}

.experten-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 70%;
  height: 70%;
  z-index: 2000;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.2);

  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.experten-close {
  position: absolute;
  top: 24px;
  left: 24px;

  padding: 10px 16px;
  background: #222;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 17px;
  cursor: pointer;
}

.experten-content {
  text-align: center;
}

.experten-content p {
  font-size: 17px;
  line-height: 1.5;
}

.experten-label {
  font-size: 24vw;
  font-weight: bold;
  line-height: 1;
}
</style>
