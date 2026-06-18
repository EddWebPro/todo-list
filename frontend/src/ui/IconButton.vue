<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    variant?: 'soft' | 'plain' | 'accent-soft' | 'danger' | 'success'
    size?: 'sm' | 'md'
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  { variant: 'soft', size: 'md', type: 'button', disabled: false },
)
</script>

<template>
  <button
    class="icon-btn"
    :class="[variant, size]"
    :type="type"
    :disabled="disabled"
    :aria-label="label"
    :title="label"
  >
    <slot />
  </button>
</template>

<style scoped>
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: var(--radius-md);
  flex-shrink: 0;
  transition:
    background var(--transition-fast),
    color var(--transition-fast),
    opacity var(--transition-fast);
}
.icon-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.md {
  width: var(--control-md);
  height: var(--control-md);
}
.sm {
  width: var(--control-sm);
  height: var(--control-sm);
}

.soft {
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
}
.soft:hover:not(:disabled) {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.plain {
  background: none;
  color: var(--color-text-secondary);
}
.plain:hover:not(:disabled) {
  color: var(--color-text-primary);
}

.accent-soft {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.accent-soft:hover:not(:disabled) {
  opacity: 0.85;
}

.danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.danger:hover:not(:disabled) {
  opacity: 0.85;
}

.success {
  background: var(--color-success-soft);
  color: var(--color-success);
}
.success:hover:not(:disabled) {
  opacity: 0.85;
}
</style>
