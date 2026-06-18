<script setup lang="ts">
import Badge from './Badge.vue'

defineProps<{
  modelValue: string
  options: { value: string; label: string; count?: number }[]
}>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()
</script>

<template>
  <div class="filter-list">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="filter"
      :class="{ active: opt.value === modelValue }"
      @click="$emit('update:modelValue', opt.value)"
    >
      <span class="filter-label">{{ opt.label }}</span>
      <Badge v-if="opt.count !== undefined" :tone="opt.value === modelValue ? 'accent' : 'neutral'">
        {{ opt.count }}
      </Badge>
    </button>
  </div>
</template>

<style scoped>
.filter-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: none;
  background: none;
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-secondary);
  text-align: left;
  cursor: pointer;
  transition:
    background var(--transition-fast),
    color var(--transition-fast);
}
.filter:hover {
  background: var(--color-surface-2);
  color: var(--color-text-primary);
}
.filter.active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.filter-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
