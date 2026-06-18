<script setup lang="ts">
import { ref } from 'vue'
import Button from './Button.vue'

withDefaults(
  defineProps<{
    accept?: string
  }>(),
  { accept: 'image/*' },
)

const emit = defineEmits<{
  (e: 'select', file: File): void
}>()

const input = ref<HTMLInputElement | null>(null)
const pick = () => input.value?.click()

const onChange = (event: Event) => {
  const el = event.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = '' // allow re-selecting the same file
  if (file) emit('select', file)
}
</script>

<template>
  <span class="file-button">
    <Button color="ghost" type="button" @click="pick">
      <slot />
    </Button>
    <input ref="input" type="file" :accept="accept" class="native-input" @change="onChange" />
  </span>
</template>

<style scoped>
.file-button {
  display: inline-flex;
}
.native-input {
  display: none;
}
</style>
