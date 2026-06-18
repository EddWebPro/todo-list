<script setup lang="ts">
import Icon from './Icon.vue'
import type { IconName } from './icons/registry'

withDefaults(
  defineProps<{
    icon: IconName
    tone?: 'accent' | 'danger'
  }>(),
  { tone: 'accent' },
)
</script>

<template>
  <span class="icon-badge" :class="tone">
    <Icon :name="icon" :size="22" />
  </span>
</template>

<style scoped>
.icon-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-lg);
  height: var(--control-lg);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}
.accent {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
</style>
