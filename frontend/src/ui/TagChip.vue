<script setup lang="ts">
import { computed } from 'vue'
import Icon from './Icon.vue'
import { TAG_COLORS, type TagColor } from './tagPalette'
import type { ITag } from '@/pages/todos/types/interfaces/todo'

const props = withDefaults(
  defineProps<{
    tag: ITag
    removable?: boolean
  }>(),
  { removable: false },
)

defineEmits<{
  (e: 'remove'): void
}>()

const dotColor = computed(() => TAG_COLORS[props.tag.color as TagColor] ?? TAG_COLORS.gray)
</script>

<template>
  <span class="tag-chip">
    <span class="tag-dot" :style="{ background: dotColor }"></span>
    <span class="tag-name">{{ tag.name }}</span>
    <button v-if="removable" type="button" class="tag-remove" @click.stop="$emit('remove')">
      <Icon name="close" :size="12" />
    </button>
  </span>
</template>

<style scoped>
.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
  font-size: var(--font-xs);
  font-weight: var(--weight-medium);
  white-space: nowrap;
  line-height: 1.3;
}
.tag-dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  flex-shrink: 0;
}
.tag-remove {
  display: inline-flex;
  align-items: center;
  border: none;
  background: none;
  padding: 0;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: color var(--transition-fast);
}
.tag-remove:hover {
  color: var(--color-danger);
}
</style>
