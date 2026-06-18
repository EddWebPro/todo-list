<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  accent?: boolean
}>()
</script>

<template>
  <div class="stat-card" :class="{ accent }">
    <span class="value">{{ value }}</span>
    <span class="label">{{ label }}</span>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-5);
  background: var(--color-surface-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.accent {
  background: var(--color-accent-soft);
  border-color: transparent;
}
.value {
  font-size: var(--font-xl);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
}
.accent .value {
  color: var(--color-accent);
}
.label {
  font-size: var(--font-sm);
  color: var(--color-text-secondary);
}
</style>
