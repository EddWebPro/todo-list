<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

defineProps<{
  to?: RouteLocationRaw
  danger?: boolean
}>()

defineEmits<{
  (e: 'select'): void
}>()
</script>

<template>
  <RouterLink v-if="to" :to="to" class="item" :class="{ danger }">
    <slot />
  </RouterLink>
  <button v-else type="button" class="item" :class="{ danger }" @click="$emit('select')">
    <slot />
  </button>
</template>

<style scoped>
.item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: none;
  background: none;
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  color: var(--color-text-primary);
  text-align: left;
  transition: background var(--transition-fast);
}
.item:hover {
  background: var(--color-surface-2);
}
.danger {
  color: var(--color-danger);
}
.danger:hover {
  background: var(--color-danger-soft);
}
</style>
