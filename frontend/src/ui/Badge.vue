<script setup lang="ts">
import Icon from './Icon.vue'
import type { IconName } from './icons/registry'

withDefaults(
  defineProps<{
    tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger'
    icon?: IconName
  }>(),
  { tone: 'neutral' },
)
</script>

<template>
  <span class="badge" :class="tone">
    <Icon v-if="icon" :name="icon" :size="14" />
    <slot />
  </span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  font-size: var(--font-xs);
  font-weight: var(--weight-medium);
  line-height: 1.3;
  white-space: nowrap;
}
.neutral {
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
}
.accent {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.success {
  background: var(--color-success-soft);
  color: var(--color-success);
}
.warning {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
</style>
