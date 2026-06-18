<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from './Icon.vue'
import Checkbox from './Checkbox.vue'
import ProgressBar from './ProgressBar.vue'
import type { ISubtask } from '@/pages/todos/types/interfaces/todo'

const props = defineProps<{
  modelValue: ISubtask[]
  label: string
  addPlaceholder?: string
}>()

const emit = defineEmits<{
  (e: 'add', title: string): void
  (e: 'toggle', id: number): void
  (e: 'remove', id: number): void
}>()

const expanded = ref(false)
const draft = ref('')

const total = computed(() => props.modelValue.length)
const done = computed(() => props.modelValue.filter((s) => s.isDone).length)
const percent = computed(() => (total.value ? Math.round((done.value / total.value) * 100) : 0))

function add() {
  const title = draft.value.trim()
  if (!title) return
  emit('add', title)
  draft.value = ''
}
</script>

<template>
  <div class="subtasks">
    <button type="button" class="subtasks-head" @click="expanded = !expanded">
      <Icon name="checklist" :size="16" />
      <span class="subtasks-label">{{ label }}</span>
      <template v-if="total">
        <span class="subtasks-count">{{ done }}/{{ total }}</span>
        <ProgressBar :value="percent" class="subtasks-progress" />
      </template>
      <Icon name="chevron-down" :size="16" class="subtasks-caret" :class="{ open: expanded }" />
    </button>

    <div v-if="expanded" class="subtasks-body">
      <div v-for="s in modelValue" :key="s.id" class="subtask">
        <Checkbox :model-value="s.isDone" @update:model-value="emit('toggle', s.id)" />
        <span class="subtask-title" :class="{ done: s.isDone }">{{ s.title }}</span>
        <button type="button" class="subtask-remove" @click="emit('remove', s.id)">
          <Icon name="close" :size="14" />
        </button>
      </div>
      <div class="subtask-add">
        <input
          v-model="draft"
          class="subtask-input"
          type="text"
          :placeholder="addPlaceholder"
          @keydown.enter.prevent="add"
        />
        <button type="button" class="subtask-addbtn" :disabled="!draft.trim()" @click="add">
          <Icon name="plus" :size="16" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.subtasks {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.subtasks-head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  border: none;
  background: none;
  padding: 0;
  color: var(--color-text-secondary);
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  cursor: pointer;
}
.subtasks-label {
  white-space: nowrap;
}
.subtasks-count {
  font-size: var(--font-xs);
  color: var(--color-text-muted);
}
.subtasks-progress {
  flex: 1;
  max-width: 120px;
  height: 6px;
}
.subtasks-caret {
  margin-left: auto;
  transition: transform var(--transition-fast);
}
.subtasks-caret.open {
  transform: rotate(180deg);
}
.subtasks-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-left: var(--space-2);
}
.subtask {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.subtask-title {
  flex: 1;
  min-width: 0;
  font-size: var(--font-sm);
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.subtask-title.done {
  text-decoration: line-through;
  color: var(--color-text-muted);
}
.subtask-remove {
  flex-shrink: 0;
  border: none;
  background: none;
  padding: 0;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: color var(--transition-fast);
}
.subtask-remove:hover {
  color: var(--color-danger);
}
.subtask-add {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.subtask-input {
  flex: 1;
  min-width: 0;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  background: var(--color-surface-2);
  color: var(--color-text-primary);
}
.subtask-input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}
.subtask-addbtn {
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
.subtask-addbtn:hover:not(:disabled) {
  color: var(--color-accent);
  border-color: var(--color-accent);
}
.subtask-addbtn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
