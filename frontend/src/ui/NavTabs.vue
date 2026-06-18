<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import Icon from './Icon.vue'
import type { IconName } from './icons/registry'

defineProps<{
  items: { to: RouteLocationRaw; label: string; icon?: IconName }[]
}>()
</script>

<template>
  <nav class="nav-tabs">
    <RouterLink v-for="item in items" :key="item.label" :to="item.to" class="tab">
      <Icon v-if="item.icon" :name="item.icon" :size="20" />
      <span>{{ item.label }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.nav-tabs {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.tab {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-secondary);
  white-space: nowrap;
  transition:
    background var(--transition-fast),
    color var(--transition-fast);
}
.tab:hover {
  background: var(--color-surface-2);
  color: var(--color-text-primary);
}
.tab.router-link-active {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

@media (max-width: 768px) {
  /* equal-width tabs that fill the row — icon over a compact label, no scroll */
  .nav-tabs {
    flex-direction: row;
    gap: var(--space-1);
  }
  .tab {
    flex: 1 1 0;
    min-width: 0;
    flex-direction: column;
    gap: var(--space-1);
    padding: var(--space-2) var(--space-1);
    text-align: center;
    font-size: var(--font-xs);
  }
  .tab span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
