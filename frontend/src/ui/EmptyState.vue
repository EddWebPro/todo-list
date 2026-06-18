<script setup lang="ts">
import Icon from './Icon.vue'
import type { IconName } from './icons/registry'

defineProps<{
  icon?: IconName
  title: string
  text?: string
}>()
</script>

<template>
  <div class="empty">
    <span v-if="icon" class="empty-icon">
      <Icon :name="icon" :size="40" />
    </span>
    <h3 class="empty-title">{{ title }}</h3>
    <p v-if="text" class="empty-text">{{ text }}</p>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
  padding: var(--space-12) var(--space-5);
}
.empty-icon {
  color: var(--color-text-muted);
  margin-bottom: var(--space-2);
}
.empty-title {
  font-size: var(--font-lg);
  font-weight: var(--weight-semibold);
}
.empty-text {
  font-size: var(--font-sm);
  color: var(--color-text-secondary);
}
</style>
