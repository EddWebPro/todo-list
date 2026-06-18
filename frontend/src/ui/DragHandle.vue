<script setup lang="ts">
import Icon from './Icon.vue'
</script>

<template>
  <!-- the .drag-handle class is the grip selector vuedraggable listens on -->
  <span class="drag-handle" aria-hidden="true">
    <Icon name="grip-vertical" :size="18" />
  </span>
</template>

<style scoped>
.drag-handle {
  display: inline-flex;
  align-items: center;
  color: var(--color-text-muted);
  cursor: grab;
  touch-action: none;
}
.drag-handle:hover {
  color: var(--color-text-secondary);
}
.drag-handle:active {
  cursor: grabbing;
}
</style>
