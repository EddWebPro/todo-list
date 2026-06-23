<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ITodo, TodoPriority } from '../types/interfaces/todo'
import type { SortMode } from '../composables/useTodos'
import Card from '@/ui/Card.vue'
import Stack from '@/ui/Stack.vue'
import DraggableList from '@/ui/DraggableList.vue'
import DragHandle from '@/ui/DragHandle.vue'
import ListRow from '@/ui/ListRow.vue'
import Checkbox from '@/ui/Checkbox.vue'
import FormField from '@/ui/FormField.vue'
import DateTimeField from '@/ui/DateTimeField.vue'
import PrioritySelect from '@/ui/PrioritySelect.vue'
import TagPicker from '@/ui/TagPicker.vue'
import TagChip from '@/ui/TagChip.vue'
import SubtaskPanel from '@/ui/SubtaskPanel.vue'
import Badge from '@/ui/Badge.vue'
import SortMenu from '@/ui/SortMenu.vue'
import Collapsible from '@/ui/Collapsible.vue'
import DoneTaskItem from './DoneTaskItem.vue'
import IconButton from '@/ui/IconButton.vue'
import Icon from '@/ui/Icon.vue'
import EmptyState from '@/ui/EmptyState.vue'
import { dueStatus, formatDue } from '@/shared/utils/datetime'

const props = defineProps<{
  todoList: ITodo[]
  isEditing: number | null
  sortMode: SortMode
  sortOptions: { value: string; label: string }[]
  canReorder?: boolean
  filtered?: boolean
  loading?: boolean
  error?: string | null
}>()

// keep completed tasks out of the active list — they live in their own block
const activeTodos = computed(() => props.todoList.filter((t) => !t.isDone))
const doneTodos = computed(() => props.todoList.filter((t) => t.isDone))

const emit = defineEmits<{
  (e: 'toggle-done', id: number): void
  (e: 'delete-todo', id: number): void
  (e: 'edit-todo', id: number): void
  (e: 'save-todo', id: number): void
  (e: 'cancel-todo', id: number): void
  (e: 'reorder-todos', ids: number[]): void
  (e: 'update:sortMode', value: SortMode): void
  (e: 'add-subtask', todoId: number, title: string): void
  (e: 'toggle-subtask', id: number): void
  (e: 'remove-subtask', id: number): void
}>()

const { t } = useI18n()

const priorityLabels = computed(() => ({
  low: t('todos.priorityLow'),
  normal: t('todos.priorityNormal'),
  high: t('todos.priorityHigh'),
}))

const dueTone = (todo: ITodo): 'danger' | 'warning' | 'neutral' => {
  const s = dueStatus(todo.dueDate, todo.isDone)
  return s === 'overdue' ? 'danger' : s === 'soon' ? 'warning' : 'neutral'
}
const priorityTone = (p: TodoPriority): 'danger' | 'accent' | 'neutral' =>
  p === 'high' ? 'danger' : p === 'low' ? 'neutral' : 'accent'
const priorityLabel = (p: TodoPriority) =>
  p === 'high' ? t('todos.priorityHigh') : p === 'low' ? t('todos.priorityLow') : t('todos.priorityNormal')
</script>

<template>
  <Card>
    <Stack gap="md">
      <Stack direction="row" justify="between" align="center" gap="sm">
        <h2 class="type-h2">{{ t('todos.yourTasks') }}</h2>
        <SortMenu
          v-if="todoList.length"
          data-help="sort"
          :model-value="sortMode"
          :label="t('todos.sort')"
          :options="sortOptions"
          @update:model-value="emit('update:sortMode', $event as SortMode)"
        />
      </Stack>

      <p v-if="loading" class="type-small text-muted">{{ t('common.loading') }}</p>
      <p v-else-if="error" class="type-small text-danger">{{ t('common.error') }}</p>

      <template v-else-if="todoList.length">
        <DraggableList
          v-if="activeTodos.length"
          :model-value="activeTodos"
          :disabled="!canReorder"
          @reorder="emit('reorder-todos', $event.map((todo) => todo.id))"
        >
          <template #default="{ item: todo }: { item: ITodo }">
            <ListRow :muted="todo.isDone">
              <template #lead>
                <Stack direction="row" gap="xs" align="center">
                  <DragHandle v-if="canReorder" />
                  <Checkbox
                    :model-value="todo.isDone"
                    @update:model-value="emit('toggle-done', todo.id)"
                  />
                </Stack>
              </template>

              <Stack v-if="isEditing === todo.id" gap="xs">
                <FormField v-model="todo.title" :placeholder="t('todos.titlePlaceholder')" />
                <FormField
                  v-model="todo.description"
                  multiline
                  :rows="2"
                  :placeholder="t('todos.descPlaceholder')"
                />
                <DateTimeField
                  v-model="todo.dueDate"
                  :label="t('todos.dueDate')"
                  :clear-label="t('common.clear')"
                />
                <PrioritySelect
                  :model-value="todo.priority"
                  :labels="priorityLabels"
                  @update:model-value="todo.priority = ($event as TodoPriority)"
                />
                <TagPicker v-model="todo.tags" :placeholder="t('todos.addTagPlaceholder')" />
              </Stack>
              <Stack v-else gap="xs">
                <h3 class="type-h3" :class="{ 'text-strike': todo.isDone }">{{ todo.title }}</h3>
                <p class="type-small text-secondary" :class="{ 'text-strike': todo.isDone }">
                  {{ todo.description }}
                </p>
                <Stack
                  v-if="todo.dueDate || todo.priority !== 'normal' || todo.tags.length"
                  direction="row"
                  gap="xs"
                  wrap
                >
                  <Badge v-if="todo.dueDate" :tone="dueTone(todo)" icon="calendar">
                    {{ formatDue(todo.dueDate) }}
                  </Badge>
                  <Badge
                    v-if="todo.priority !== 'normal'"
                    :tone="priorityTone(todo.priority)"
                    icon="flag"
                  >
                    {{ priorityLabel(todo.priority) }}
                  </Badge>
                  <TagChip v-for="tag in todo.tags" :key="tag.id" :tag="tag" />
                </Stack>
                <SubtaskPanel
                  :model-value="todo.subtasks"
                  :label="t('todos.subtasks')"
                  :add-placeholder="t('todos.addSubtaskPlaceholder')"
                  @add="(title) => emit('add-subtask', todo.id, title)"
                  @toggle="(sid) => emit('toggle-subtask', sid)"
                  @remove="(sid) => emit('remove-subtask', sid)"
                />
              </Stack>

              <template #actions>
                <template v-if="isEditing === todo.id">
                  <IconButton
                    :label="t('common.save')"
                    variant="success"
                    size="sm"
                    @click="emit('save-todo', todo.id)"
                  >
                    <Icon name="check" :size="18" />
                  </IconButton>
                  <IconButton
                    :label="t('common.cancel')"
                    variant="accent-soft"
                    size="sm"
                    @click="emit('cancel-todo', todo.id)"
                  >
                    <Icon name="close" :size="18" />
                  </IconButton>
                </template>
                <template v-else>
                  <IconButton
                    :label="t('common.edit')"
                    variant="accent-soft"
                    size="sm"
                    @click="emit('edit-todo', todo.id)"
                  >
                    <Icon name="edit" :size="18" />
                  </IconButton>
                  <IconButton
                    :label="t('common.delete')"
                    variant="danger"
                    size="sm"
                    @click="emit('delete-todo', todo.id)"
                  >
                    <Icon name="trash" :size="18" />
                  </IconButton>
                </template>
              </template>
            </ListRow>
          </template>
        </DraggableList>

        <Collapsible
          v-if="doneTodos.length"
          :label="`${t('todos.filterDone')} (${doneTodos.length})`"
          :open="!activeTodos.length"
        >
          <Stack gap="xs">
            <DoneTaskItem
              v-for="todo in doneTodos"
              :key="todo.id"
              :todo="todo"
              @toggle-done="emit('toggle-done', $event)"
              @delete-todo="emit('delete-todo', $event)"
            />
          </Stack>
        </Collapsible>
      </template>

      <EmptyState
        v-else-if="filtered"
        icon="search"
        :title="t('todos.noResults')"
        :text="t('todos.noResultsHint')"
      />
      <EmptyState
        v-else
        icon="checklist"
        :title="t('todos.emptyTitle')"
        :text="t('todos.emptyHint')"
      />
    </Stack>
  </Card>
</template>
