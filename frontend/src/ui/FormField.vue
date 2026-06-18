<script setup lang="ts">
import { useId } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    type?: string
    placeholder?: string
    disabled?: boolean
    multiline?: boolean
    rows?: number
    autocomplete?: string
    error?: string
    id?: string
  }>(),
  { type: 'text', rows: 3, disabled: false, multiline: false },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const fieldId = props.id ?? useId()

const onInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement | HTMLTextAreaElement).value)
}
</script>

<template>
  <div class="form-field">
    <label v-if="label" :for="fieldId" class="label">{{ label }}</label>

    <textarea
      v-if="multiline"
      :id="fieldId"
      class="control textarea"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :rows="rows"
      :autocomplete="autocomplete"
      @input="onInput"
    ></textarea>

    <input
      v-else
      :id="fieldId"
      class="control"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :autocomplete="autocomplete"
      @input="onInput"
    />

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}
.label {
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-secondary);
}
.control {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-md);
  background: var(--color-surface-2);
  color: var(--color-text-primary);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}
.control::placeholder {
  color: var(--color-text-muted);
}
.control:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}
.control:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.textarea {
  resize: vertical;
  min-height: 84px;
}
.error {
  font-size: var(--font-sm);
  color: var(--color-danger);
}
</style>
