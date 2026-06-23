<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ITodo, TodoPriority } from '../types/interfaces/todo'
import { useTodos } from '../composables/useTodos'
import Card from '@/ui/Card.vue'
import Stack from '@/ui/Stack.vue'
import Checkbox from '@/ui/Checkbox.vue'
import Badge from '@/ui/Badge.vue'
import TagChip from '@/ui/TagChip.vue'
import IconButton from '@/ui/IconButton.vue'
import Icon from '@/ui/Icon.vue'
import EmptyState from '@/ui/EmptyState.vue'
import FormField from '@/ui/FormField.vue'
import DateTimeField from '@/ui/DateTimeField.vue'
import PrioritySelect from '@/ui/PrioritySelect.vue'
import TagPicker from '@/ui/TagPicker.vue'
import SubtaskPanel from '@/ui/SubtaskPanel.vue'
import TaskBoard, { type BoardColumn } from '@/ui/TaskBoard.vue'
import { dueStatus, formatDue } from '@/shared/utils/datetime'

defineProps<{
  isEditing: number | null
}>()

const emit = defineEmits<{
  (e: 'toggle-done', id: number): void
  (e: 'delete-todo', id: number): void
  (e: 'edit-todo', id: number): void
  (e: 'save-todo', id: number): void
  (e: 'cancel-todo', id: number): void
  (e: 'add-subtask', todoId: number, title: string): void
  (e: 'toggle-subtask', id: number): void
  (e: 'remove-subtask', id: number): void
}>()

const { t } = useI18n()
const { boardGroups, boardGroupBy, setPriority, setDone, reorder, setBoardColumnOrder } = useTodos()

const priorityLabels = computed(() => ({
  low: t('todos.priorityLow'),
  normal: t('todos.priorityNormal'),
  high: t('todos.priorityHigh'),
}))

const labelFor = (key: string): string => {
  switch (key) {
    case 'high':
      return t('todos.priorityHigh')
    case 'normal':
      return t('todos.priorityNormal')
    case 'low':
      return t('todos.priorityLow')
    case 'active':
      return t('todos.filterActive')
    case 'done':
      return t('todos.filterDone')
    default:
      return key
  }
}
const toneFor = (key: string): BoardColumn['tone'] =>
  key === 'high' ? 'danger' : key === 'low' ? 'neutral' : key === 'done' ? 'success' : 'accent'

const columns = computed<BoardColumn[]>(() =>
  boardGroups.value.map((g) => ({ key: g.key, label: labelFor(g.key), tone: toneFor(g.key) })),
)
const items = computed<Record<string, ITodo[]>>(() =>
  Object.fromEntries(boardGroups.value.map((g) => [g.key, g.items])),
)
const isEmpty = computed(() => boardGroups.value.every((g) => !g.items.length))

const dueTone = (todo: ITodo): 'danger' | 'warning' | 'neutral' => {
  const s = dueStatus(todo.dueDate, todo.isDone)
  return s === 'overdue' ? 'danger' : s === 'soon' ? 'warning' : 'neutral'
}
const priorityTone = (p: TodoPriority): 'danger' | 'accent' | 'neutral' =>
  p === 'high' ? 'danger' : p === 'low' ? 'neutral' : 'accent'
const priorityLabel = (p: TodoPriority) =>
  p === 'high' ? t('todos.priorityHigh') : p === 'low' ? t('todos.priorityLow') : t('todos.priorityNormal')

// dragging a card commits its new column (priority / done / active) then the
// new order. The "done" column exists in both groupings.
async function onCardChange(payload: { columns: { key: string; ids: number[] }[] }) {
  const by = boardGroupBy.value
  for (const col of payload.columns) {
    for (const id of col.ids) {
      if (col.key === 'done') {
        await setDone(id, true)
      } else if (by === 'priority') {
        await setDone(id, false) // moved out of "done" → back to active
        await setPriority(id, col.key as TodoPriority)
      } else {
        await setDone(id, false) // status grouping, "active" column
      }
    }
  }
  await reorder(payload.columns.flatMap((c) => c.ids))
}
</script>

<template>
  <Card>
    <Stack gap="md">
      <h2 class="type-h2">{{ t('todos.yourTasks') }}</h2>

      <EmptyState
        v-if="isEmpty"
        icon="checklist"
        :title="t('todos.emptyTitle')"
        :text="t('todos.emptyHint')"
      />
      <TaskBoard
        v-else
        :columns="columns"
        :items="items"
        :disabled="isEditing !== null"
        @card-change="onCardChange"
        @columns-reorder="setBoardColumnOrder"
      >
        <template #card="{ item: todo }">
          <Stack gap="xs">
            <Stack direction="row" gap="xs" align="start">
              <Stack direction="row" gap="xs" align="start" grow>
                <span class="board-no-drag">
                  <Checkbox
                    :model-value="todo.isDone"
                    @update:model-value="emit('toggle-done', todo.id)"
                  />
                </span>
                <h3
                  v-if="isEditing !== todo.id"
                  class="type-h3"
                  :class="{ 'text-strike': todo.isDone }"
                >
                  {{ todo.title }}
                </h3>
              </Stack>
              <Stack class="board-no-drag" direction="row" gap="xs" :shrink="false">
                <template v-if="isEditing === todo.id">
                  <IconButton
                    :label="t('common.save')"
                    variant="success"
                    size="sm"
                    @click="emit('save-todo', todo.id)"
                  >
                    <Icon name="check" :size="16" />
                  </IconButton>
                  <IconButton
                    :label="t('common.cancel')"
                    variant="accent-soft"
                    size="sm"
                    @click="emit('cancel-todo', todo.id)"
                  >
                    <Icon name="close" :size="16" />
                  </IconButton>
                </template>
                <template v-else>
                  <IconButton
                    :label="t('common.edit')"
                    variant="accent-soft"
                    size="sm"
                    @click="emit('edit-todo', todo.id)"
                  >
                    <Icon name="edit" :size="16" />
                  </IconButton>
                  <IconButton
                    :label="t('common.delete')"
                    variant="danger"
                    size="sm"
                    @click="emit('delete-todo', todo.id)"
                  >
                    <Icon name="trash" :size="16" />
                  </IconButton>
                </template>
              </Stack>
            </Stack>

            <!-- edit mode: full task form -->
            <Stack v-if="isEditing === todo.id" class="board-no-drag" gap="xs">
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

            <!-- display mode: meta + subtasks -->
            <template v-else>
              <p
                v-if="todo.description"
                class="type-small text-secondary"
                :class="{ 'text-strike': todo.isDone }"
              >
                {{ todo.description }}
              </p>
              <Stack
                v-if="todo.dueDate || ((boardGroupBy === 'status' || todo.isDone) && todo.priority !== 'normal') || todo.tags.length"
                direction="row"
                gap="xs"
                wrap
              >
                <Badge v-if="todo.dueDate" :tone="dueTone(todo)" icon="calendar">
                  {{ formatDue(todo.dueDate) }}
                </Badge>
                <Badge
                  v-if="(boardGroupBy === 'status' || todo.isDone) && todo.priority !== 'normal'"
                  :tone="priorityTone(todo.priority)"
                  icon="flag"
                >
                  {{ priorityLabel(todo.priority) }}
                </Badge>
                <TagChip v-for="tag in todo.tags" :key="tag.id" :tag="tag" />
              </Stack>
              <SubtaskPanel
                class="board-no-drag"
                :model-value="todo.subtasks"
                :label="t('todos.subtasks')"
                :add-placeholder="t('todos.addSubtaskPlaceholder')"
                @add="(title: string) => emit('add-subtask', todo.id, title)"
                @toggle="(sid: number) => emit('toggle-subtask', sid)"
                @remove="(sid: number) => emit('remove-subtask', sid)"
              />
            </template>
          </Stack>
        </template>
        <template #empty>{{ t('todos.boardDropHint') }}</template>
      </TaskBoard>
    </Stack>
  </Card>
</template>
