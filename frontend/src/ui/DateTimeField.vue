<script setup lang="ts">
import { computed, useId } from 'vue'
import Icon from './Icon.vue'
import { isoToLocalInput, localInputToIso } from '@/shared/utils/datetime'

const props = withDefaults(
  defineProps<{
    modelValue: string | null // ISO string or null
    label?: string
    clearLabel?: string
    disabled?: boolean
    id?: string
  }>(),
  { disabled: false, clearLabel: 'Clear' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>()

const fieldId = props.id ?? useId()
const localValue = computed(() => isoToLocalInput(props.modelValue))

const onInput = (event: Event) => {
  emit('update:modelValue', localInputToIso((event.target as HTMLInputElement).value))
}
</script>

<template>
  <div class="datetime-field">
    <label v-if="label" :for="fieldId" class="label">{{ label }}</label>
    <div class="row">
      <input
        :id="fieldId"
        class="control"
        type="datetime-local"
        :value="localValue"
        :disabled="disabled"
        @input="onInput"
      />
      <button
        v-if="localValue && !disabled"
        type="button"
        class="clear"
        :aria-label="clearLabel"
        @click="emit('update:modelValue', null)"
      >
        <Icon name="close" :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.datetime-field {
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
.row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.control {
  flex: 1;
  min-width: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-md);
  font-family: inherit;
  background: var(--color-surface-2);
  color: var(--color-text-primary);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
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
.clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-md);
  height: var(--control-md);
  flex-shrink: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    background var(--transition-fast),
    color var(--transition-fast);
}
.clear:hover {
  color: var(--color-danger);
}
</style>
