<script setup lang="ts">
import Icon from './Icon.vue'
import type { IconName } from './icons/registry'

defineProps<{
  modelValue: string
  options: { value: string; label: string; icon?: IconName }[]
}>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()
</script>

<template>
  <div class="segmented">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="segment"
      :class="{ active: opt.value === modelValue }"
      @click="$emit('update:modelValue', opt.value)"
    >
      <Icon v-if="opt.icon" :name="opt.icon" :size="18" />
      <span>{{ opt.label }}</span>
    </button>
  </div>
</template>

<style scoped>
/* full-width with equal, shrinkable segments so it always fits its container
   (incl. narrow board cards) and never overflows */
.segmented {
  display: flex;
  width: 100%;
  max-width: 100%;
  background: var(--color-surface-2);
  border-radius: var(--radius-md);
  padding: var(--space-1);
  gap: var(--space-1);
}
.segment {
  flex: 1 1 0;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: none;
  background: none;
  border-radius: var(--radius-sm);
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-secondary);
  transition:
    background var(--transition-fast),
    color var(--transition-fast);
}
.segment span {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.segment.active {
  background: var(--color-surface);
  color: var(--color-accent);
  box-shadow: var(--shadow-sm);
}
</style>
