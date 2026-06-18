<script setup lang="ts" generic="T extends { id: number }">
import draggable from 'vuedraggable'

defineProps<{
  modelValue: T[]
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'reorder', value: T[]): void
}>()

defineSlots<{
  default(props: { item: T }): unknown
}>()
</script>

<template>
  <draggable
    :model-value="modelValue"
    item-key="id"
    handle=".drag-handle"
    :disabled="disabled"
    :animation="180"
    ghost-class="drag-ghost"
    class="draggable-list"
    @update:model-value="emit('reorder', $event)"
  >
    <template #item="{ element }">
      <div class="draggable-item">
        <slot :item="element" />
      </div>
    </template>
  </draggable>
</template>

<style scoped>
.draggable-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.draggable-item {
  min-width: 0;
}
.drag-ghost {
  opacity: 0.4;
}
</style>
