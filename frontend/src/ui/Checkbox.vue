<script setup lang="ts">
import { useId } from 'vue'
import Icon from './Icon.vue'

const props = defineProps<{
  modelValue: boolean
  id?: string
}>()

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const cbId = props.id ?? useId()
</script>

<template>
  <span class="checkbox">
    <input
      :id="cbId"
      type="checkbox"
      class="native"
      :checked="modelValue"
      @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
    />
    <label :for="cbId" class="box">
      <Icon name="check" :size="14" class="check" />
    </label>
  </span>
</template>

<style scoped>
.checkbox {
  display: inline-flex;
  flex-shrink: 0;
}
.native {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.box {
  width: var(--checkbox-size);
  height: var(--checkbox-size);
  border: 2px solid var(--color-text-muted);
  border-radius: var(--radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background var(--transition-fast),
    border-color var(--transition-fast);
}
.check {
  color: var(--accent-contrast);
  opacity: 0;
  transition: opacity var(--transition-fast);
}
.native:checked + .box {
  background: var(--color-accent);
  border-color: var(--color-accent);
}
.native:checked + .box .check {
  opacity: 1;
}
.native:focus-visible + .box {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
</style>
