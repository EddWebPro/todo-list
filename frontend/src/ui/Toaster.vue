<script setup lang="ts">
import { useToasts } from '@/shared/composables/useToasts'
import Icon from './Icon.vue'

const { toasts, dismiss } = useToasts()
</script>

<template>
  <div class="toaster" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in toasts" :key="toast.id" class="toast" :class="toast.tone ?? 'neutral'">
        <Icon name="bell" :size="18" class="toast-icon" />
        <div class="toast-body">
          <span class="toast-title">{{ toast.title }}</span>
          <span v-if="toast.body" class="toast-text">{{ toast.body }}</span>
        </div>
        <button type="button" class="toast-close" @click="dismiss(toast.id)">
          <Icon name="close" :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toaster {
  position: fixed;
  bottom: var(--space-5);
  right: var(--space-5);
  z-index: var(--z-overlay);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-width: min(360px, calc(100vw - var(--space-8)));
  pointer-events: none;
}
.toast {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-left: 3px solid var(--color-accent);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-lg);
}
.toast.warning {
  border-left-color: var(--color-warning);
}
.toast.success {
  border-left-color: var(--color-success);
}
.toast.danger {
  border-left-color: var(--color-danger);
}
.toast-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--color-text-secondary);
}
.toast-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.toast-title {
  font-size: var(--font-sm);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}
.toast-text {
  font-size: var(--font-sm);
  color: var(--color-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
}
.toast-close {
  flex-shrink: 0;
  border: none;
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: color var(--transition-fast);
}
.toast-close:hover {
  color: var(--color-text-primary);
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity var(--transition-base),
    transform var(--transition-base);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>
