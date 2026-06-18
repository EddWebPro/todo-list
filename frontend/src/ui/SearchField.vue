<script setup lang="ts">
import { useId } from 'vue'
import Icon from './Icon.vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    clearLabel?: string
    id?: string
  }>(),
  { clearLabel: 'Clear' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const fieldId = props.id ?? useId()
const onInput = (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).value)
</script>

<template>
  <div class="search-field">
    <Icon name="search" :size="18" class="search-icon" />
    <input
      :id="fieldId"
      class="search-input"
      type="search"
      :value="modelValue"
      :placeholder="placeholder"
      @input="onInput"
    />
    <button
      v-if="modelValue"
      type="button"
      class="search-clear"
      :aria-label="clearLabel"
      @click="emit('update:modelValue', '')"
    >
      <Icon name="close" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.search-field {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-2);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}
.search-field:focus-within {
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}
.search-icon {
  color: var(--color-text-muted);
  flex-shrink: 0;
}
.search-input {
  flex: 1;
  min-width: 0;
  padding: var(--space-3) 0;
  border: none;
  background: none;
  font-size: var(--font-md);
  color: var(--color-text-primary);
}
.search-input:focus {
  outline: none;
}
.search-input::placeholder {
  color: var(--color-text-muted);
}
/* hide the native clear button — we render our own */
.search-input::-webkit-search-cancel-button {
  display: none;
}
.search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: none;
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: color var(--transition-fast);
}
.search-clear:hover {
  color: var(--color-danger);
}
</style>
