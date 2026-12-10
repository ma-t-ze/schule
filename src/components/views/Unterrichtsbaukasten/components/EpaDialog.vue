<script setup>
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'

const visible = defineModel('visible', { type: Boolean, default: false })
</script>

<template>
  <Dialog v-model:visible="visible" header="EPA Anforderungsbereiche" modal dismissable-mask :style="{ width: 'min(920px, calc(100vw - 32px))' }">
    <p>EPA (<strong>Einheitliche Prüfungsanforderungen in der Abiturprüfung</strong>) Anforderungsbereiche</p>
    <h3>Die drei Anforderungsbereiche (AFB)</h3>
    <div class="cognitive-table-scroll" tabindex="0" role="region" aria-label="EPA Anforderungsbereiche">
      <table class="cognitive-table"><thead><tr><th scope="col">Bereich</th><th scope="col">Bedeutung</th><th scope="col">Beispiel aus GMT</th></tr></thead><tbody>
        <tr><th scope="row">AFB I – Reproduktion</th><td>Gelerntes Wissen wiedergeben</td><td>Drei Gestaltungsprinzipien nennen</td></tr>
        <tr><th scope="row">AFB II – Reorganisation und Transfer</th><td>Wissen auf eine Aufgabe anwenden und Zusammenhänge untersuchen</td><td>Ein Plakat hinsichtlich seiner Gestaltungsprinzipien analysieren</td></tr>
        <tr><th scope="row">AFB III – Reflexion und Problemlösung</th><td>Eigenständig Lösungen entwickeln und begründet beurteilen</td><td>Ein Plakat anhand definierter Anforderungen bewerten und Verbesserungen entwickeln</td></tr>
      </tbody></table>
    </div>
    <template #footer><Button label="Fertig" @click="visible = false" /></template>
  </Dialog>
</template>

<style scoped src="./shared.css"></style>
