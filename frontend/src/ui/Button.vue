<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    color?: 'primary' | 'ghost' | 'outline' | 'danger' | 'danger-soft'
    block?: boolean
    type?: 'button' | 'submit'
    disabled?: boolean
    to?: RouteLocationRaw
  }>(),
  { color: 'primary', block: false, type: 'button', disabled: false },
)
</script>

<template>
  <RouterLink v-if="to" :to="to" class="btn" :class="[color, { block }]">
    <slot />
  </RouterLink>
  <button v-else class="btn" :class="[color, { block }]" :type="type" :disabled="disabled">
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  font-weight: var(--weight-semibold);
  transition:
    background var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    opacity var(--transition-fast);
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.block {
  width: 100%;
}

.primary {
  background: var(--color-accent);
  color: var(--accent-contrast);
}
.primary:hover:not(:disabled) {
  background: var(--color-accent-hover);
}

.ghost {
  background: var(--color-surface-2);
  color: var(--color-text-primary);
}
.ghost:hover:not(:disabled) {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.outline {
  background: transparent;
  border-color: var(--color-border);
  color: var(--color-text-primary);
}
.outline:hover:not(:disabled) {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.danger {
  background: var(--color-danger);
  color: #ffffff;
}
.danger:hover:not(:disabled) {
  opacity: 0.9;
}

.danger-soft {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.danger-soft:hover:not(:disabled) {
  background: var(--color-danger);
  color: #ffffff;
}
</style>
