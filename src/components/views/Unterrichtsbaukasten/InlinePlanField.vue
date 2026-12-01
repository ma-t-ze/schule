<script setup>
import { onMounted, ref, watch } from 'vue'
const props = defineProps({ modelValue: { type: String, default: '' }, label: { type: String, required: true } })
const emit = defineEmits(['update:modelValue'])
const element = ref(null)
function sync() { if (element.value && document.activeElement !== element.value && element.value.innerText !== props.modelValue) element.value.innerText = props.modelValue }
onMounted(sync)
watch(() => props.modelValue, sync)
function update(event) { emit('update:modelValue', event.currentTarget.innerText.replace(/\r/g, '')) }
function paste(event) { event.preventDefault(); const text = event.clipboardData?.getData('text/plain') || ''; document.execCommand('insertText', false, text) }
</script>
<template><div ref="element" class="plan-edit" contenteditable="true" role="textbox" aria-multiline="true" :aria-label="label" data-placeholder="Zum Bearbeiten anklicken" @input="update" @blur="update" @paste="paste"></div></template>
<style scoped>
.plan-edit { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.4em; outline: none; cursor: text; }
.plan-edit:focus { outline: 1px solid #52936a; outline-offset: 3px; }
.plan-edit:empty:focus::before { content: attr(data-placeholder); color: #777; }
</style>
