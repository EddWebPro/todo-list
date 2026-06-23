<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ITodo, TodoPriority } from '../types/interfaces/todo'
import ListRow from '@/ui/ListRow.vue'
import Stack from '@/ui/Stack.vue'
import Checkbox from '@/ui/Checkbox.vue'
import Badge from '@/ui/Badge.vue'
import TagChip from '@/ui/TagChip.vue'
import IconButton from '@/ui/IconButton.vue'
import Icon from '@/ui/Icon.vue'
import { dueStatus, formatDue } from '@/shared/utils/datetime'

const props = defineProps<{ todo: ITodo }>()
const emit = defineEmits<{
  (e: 'toggle-done', id: number): void
  (e: 'delete-todo', id: number): void
}>()

const { t } = useI18n()
const expanded = ref(false)

const dueTone = (todo: ITodo): 'danger' | 'warning' | 'neutral' => {
  const s = dueStatus(todo.dueDate, todo.isDone)
  return s === 'overdue' ? 'danger' : s === 'soon' ? 'warning' : 'neutral'
}
const priorityTone = (p: TodoPriority): 'danger' | 'accent' | 'neutral' =>
  p === 'high' ? 'danger' : p === 'low' ? 'neutral' : 'accent'
const priorityLabel = (p: TodoPriority) =>
  p === 'high' ? t('todos.priorityHigh') : p === 'low' ? t('todos.priorityLow') : t('todos.priorityNormal')

const doneSubtasks = computed(() => props.todo.subtasks.filter((s) => s.isDone).length)
const hasMeta = computed(
  () =>
    !!props.todo.description ||
    !!props.todo.dueDate ||
    props.todo.priority !== 'normal' ||
    props.todo.tags.length > 0 ||
    props.todo.subtasks.length > 0,
)
</script>

<template>
  <ListRow muted>
    <template #lead>
      <Checkbox :model-value="todo.isDone" @update:model-value="emit('toggle-done', todo.id)" />
    </template>

    <Stack gap="xs">
      <h3 class="type-h3 text-strike">{{ todo.title }}</h3>

      <Stack direction="row" gap="xs" wrap align="center">
        <Badge v-if="todo.completedAt" tone="success" icon="check">
          {{ t('common.completedAt', { date: formatDue(todo.completedAt) }) }}
        </Badge>
      </Stack>

      <template v-if="expanded">
        <p v-if="todo.description" class="type-small text-secondary">{{ todo.description }}</p>
        <Stack
          v-if="todo.dueDate || todo.priority !== 'normal' || todo.tags.length"
          direction="row"
          gap="xs"
          wrap
        >
          <Badge v-if="todo.dueDate" :tone="dueTone(todo)" icon="calendar">
            {{ formatDue(todo.dueDate) }}
          </Badge>
          <Badge v-if="todo.priority !== 'normal'" :tone="priorityTone(todo.priority)" icon="flag">
            {{ priorityLabel(todo.priority) }}
          </Badge>
          <TagChip v-for="tag in todo.tags" :key="tag.id" :tag="tag" />
        </Stack>
        <p v-if="todo.subtasks.length" class="type-small text-muted">
          {{ t('todos.subtasks') }}: {{ doneSubtasks }}/{{ todo.subtasks.length }}
        </p>
      </template>
    </Stack>

    <template #actions>
      <IconButton
        v-if="hasMeta"
        :label="t('common.details')"
        variant="accent-soft"
        size="sm"
        @click="expanded = !expanded"
      >
        <Icon :name="expanded ? 'chevron-up' : 'chevron-down'" :size="18" />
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
  </ListRow>
</template>
