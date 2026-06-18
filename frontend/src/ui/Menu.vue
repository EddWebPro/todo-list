<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
const toggle = () => (open.value = !open.value)
const close = () => (open.value = false)
</script>

<template>
  <div class="menu">
    <button type="button" class="menu-trigger" :aria-expanded="open" @click="toggle">
      <slot name="trigger" />
    </button>

    <div v-if="open" class="menu-backdrop" @click="close"></div>

    <Transition name="menu-pop">
      <div v-if="open" class="menu-panel">
        <slot :close="close" />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.menu {
  position: relative;
}
.menu-trigger {
  border: none;
  background: none;
  padding: 0;
  border-radius: var(--radius-full);
  display: flex;
  cursor: pointer;
}
.menu-trigger:hover {
  opacity: 0.9;
}
.menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-sticky);
}
.menu-panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  z-index: var(--z-dropdown);
  min-width: 240px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: var(--space-2);
}
.menu-pop-enter-active,
.menu-pop-leave-active {
  transition:
    opacity var(--transition-fast),
    transform var(--transition-fast);
}
.menu-pop-enter-from,
.menu-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
