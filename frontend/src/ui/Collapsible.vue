<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'

const props = withDefaults(
  defineProps<{
    label: string
    open?: boolean // initial state
  }>(),
  { open: true },
)

const isOpen = ref(props.open)
</script>

<template>
  <div class="collapsible">
    <button type="button" class="collapsible-head" :aria-expanded="isOpen" @click="isOpen = !isOpen">
      <span class="collapsible-label">{{ label }}</span>
      <Icon name="chevron-down" :size="16" class="collapsible-caret" :class="{ open: isOpen }" />
    </button>
    <div v-if="isOpen" class="collapsible-body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.collapsible {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.collapsible-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
  border: none;
  background: none;
  padding: 0;
  cursor: pointer;
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-secondary);
}
.collapsible-head:hover {
  color: var(--color-text-primary);
}
.collapsible-caret {
  flex-shrink: 0;
  color: var(--color-text-muted);
  transition: transform var(--transition-fast);
}
.collapsible-caret.open {
  transform: rotate(180deg);
}
.collapsible-body {
  display: flex;
  flex-direction: column;
}
</style>
