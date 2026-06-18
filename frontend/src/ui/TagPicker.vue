<script setup lang="ts">
import { ref } from 'vue'
import { useTags } from '@/shared/composables/useTags'
import TagChip from './TagChip.vue'
import Icon from './Icon.vue'
import type { ITag } from '@/pages/todos/types/interfaces/todo'

const props = defineProps<{
  modelValue: ITag[]
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: ITag[]): void
}>()

const { tags, create } = useTags()
const draft = ref('')

const isSelected = (id: number) => props.modelValue.some((t) => t.id === id)

function toggle(tag: ITag) {
  if (isSelected(tag.id)) {
    emit(
      'update:modelValue',
      props.modelValue.filter((t) => t.id !== tag.id),
    )
  } else {
    emit('update:modelValue', [...props.modelValue, tag])
  }
}

async function addNew() {
  const tag = await create(draft.value)
  draft.value = ''
  if (tag && !isSelected(tag.id)) emit('update:modelValue', [...props.modelValue, tag])
}
</script>

<template>
  <div class="tag-picker">
    <div v-if="tags.length" class="tag-options">
      <button
        v-for="tag in tags"
        :key="tag.id"
        type="button"
        class="tag-option"
        :class="{ selected: isSelected(tag.id) }"
        @click="toggle(tag)"
      >
        <TagChip :tag="tag" />
      </button>
    </div>
    <div class="tag-create">
      <input
        v-model="draft"
        class="tag-input"
        type="text"
        :placeholder="placeholder"
        @keydown.enter.prevent="addNew"
      />
      <button type="button" class="tag-add" :disabled="!draft.trim()" @click="addNew">
        <Icon name="plus" :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.tag-picker {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.tag-options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.tag-option {
  border: 1px solid transparent;
  background: none;
  padding: 0;
  border-radius: var(--radius-full);
  cursor: pointer;
  opacity: 0.55;
  transition:
    opacity var(--transition-fast),
    border-color var(--transition-fast);
}
.tag-option:hover {
  opacity: 0.85;
}
.tag-option.selected {
  opacity: 1;
  border-color: var(--color-accent);
}
.tag-create {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.tag-input {
  flex: 1;
  min-width: 0;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  background: var(--color-surface-2);
  color: var(--color-text-primary);
}
.tag-input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}
.tag-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-md);
  height: var(--control-md);
  flex-shrink: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    color var(--transition-fast),
    border-color var(--transition-fast);
}
.tag-add:hover:not(:disabled) {
  color: var(--color-accent);
  border-color: var(--color-accent);
}
.tag-add:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
