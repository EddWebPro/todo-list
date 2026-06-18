<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import Page from '@/ui/Page.vue'
import Stack from '@/ui/Stack.vue'
import PageHeader from '@/ui/PageHeader.vue'
import Button from '@/ui/Button.vue'
import Icon from '@/ui/Icon.vue'
import SortMenu from '@/ui/SortMenu.vue'
import ProgressTodos from './components/ProgressTodos.vue'
import AddTodos from './components/AddTodos.vue'
import TodoFilters from './components/TodoFilters.vue'
import YourTasksTodos from './components/YourTasksTodos.vue'
import BoardTodos from './components/BoardTodos.vue'
import ConfirmDialog from '@/ui/ConfirmDialog.vue'
import { useTodos, type ViewMode, type BoardGroupBy } from './composables/useTodos'
import { useMediaQuery } from '@/shared/composables/useMediaQuery'
import type { ITag, TodoPriority } from './types/interfaces/todo'

const { t } = useI18n()
const {
  todoList,
  visibleTodos,
  total,
  completed,
  progressPercentage,
  loading,
  error,
  hasActiveFilters,
  sortMode,
  viewMode,
  boardGroupBy,
  canReorder,
  addTodo,
  saveTodo,
  setTags,
  deleteTodo,
  toggleDone,
  reorder,
  addSubtask,
  toggleSubtask,
  removeSubtask,
} = useTodos()

// the sidebar (which holds the filters) is hidden on mobile, so surface the
// filters inline on small screens
const isMobile = useMediaQuery('(max-width: 768px)')

const sortOptions = computed(() => [
  { value: 'manual', label: t('todos.sortManual') },
  { value: 'due', label: t('todos.sortDue') },
  { value: 'priority', label: t('todos.sortPriority') },
  { value: 'created', label: t('todos.sortCreated') },
])

const viewOptions = computed(() => [
  { value: 'list', label: t('todos.viewList') },
  { value: 'board', label: t('todos.viewBoard') },
])
const groupOptions = computed(() => [
  { value: 'priority', label: t('todos.groupPriority') },
  { value: 'status', label: t('todos.groupStatus') },
])

// delete confirmation
const pendingDeleteId = ref<number | null>(null)
const pendingTodo = computed(
  () => todoList.value.find((x) => x.id === pendingDeleteId.value) ?? null,
)
const requestDelete = (id: number) => {
  pendingDeleteId.value = id
}
const confirmDelete = () => {
  if (pendingDeleteId.value !== null) deleteTodo(pendingDeleteId.value)
  pendingDeleteId.value = null
}
const cancelDelete = () => {
  pendingDeleteId.value = null
}

const inputTitle = ref('')
const inputDesc = ref('')
const inputDue = ref<string | null>(null)
const inputPriority = ref<TodoPriority>('normal')
const inputTags = ref<ITag[]>([])
const isEditing = ref<number | null>(null)
const isDisabledBtn = ref(true)
const editSnapshot = ref<{
  title: string
  description: string
  dueDate: string | null
  priority: TodoPriority
  tags: ITag[]
} | null>(null)

watchEffect(() => {
  isDisabledBtn.value = !(inputTitle.value.trim().length >= 3 && inputDesc.value.trim().length >= 3)
})

// the "New task" form is hidden behind a button and revealed on demand
const isAddOpen = ref(false)

function resetAddForm() {
  inputTitle.value = ''
  inputDesc.value = ''
  inputDue.value = null
  inputPriority.value = 'normal'
  inputTags.value = []
}
const closeAdd = () => {
  isAddOpen.value = false
  resetAddForm()
}

const submitTodo = async () => {
  if (isDisabledBtn.value) return
  const ok = await addTodo(
    inputTitle.value,
    inputDesc.value,
    inputDue.value,
    inputPriority.value,
    inputTags.value.map((t) => t.id),
  )
  if (ok) {
    resetAddForm()
    isAddOpen.value = false // collapse again after adding
  }
}

const startEdit = (id: number) => {
  const todo = todoList.value.find((x) => x.id === id)
  if (!todo) return
  editSnapshot.value = {
    title: todo.title,
    description: todo.description,
    dueDate: todo.dueDate,
    priority: todo.priority,
    tags: [...todo.tags],
  }
  isEditing.value = id
}

const saveEdit = async (id: number) => {
  const todo = todoList.value.find((x) => x.id === id)
  // capture the edited values before any async replace swaps the list item
  const patch = todo && {
    tagIds: todo.tags.map((t) => t.id),
    fields: {
      title: todo.title,
      description: todo.description,
      dueDate: todo.dueDate,
      priority: todo.priority,
    },
  }
  isEditing.value = null
  editSnapshot.value = null
  if (patch) {
    await setTags(id, patch.tagIds)
    await saveTodo(id, patch.fields)
  }
}

const cancelEdit = (id: number) => {
  const todo = todoList.value.find((x) => x.id === id)
  if (todo && editSnapshot.value) {
    todo.title = editSnapshot.value.title
    todo.description = editSnapshot.value.description
    todo.dueDate = editSnapshot.value.dueDate
    todo.priority = editSnapshot.value.priority
    todo.tags = editSnapshot.value.tags
  }
  isEditing.value = null
  editSnapshot.value = null
}

const inputData = computed({
  get: () => ({
    inputTitle: inputTitle.value,
    inputDesc: inputDesc.value,
    inputDue: inputDue.value,
    inputPriority: inputPriority.value as string,
    inputTags: inputTags.value,
  }),
  set: (val) => {
    inputTitle.value = val.inputTitle
    inputDesc.value = val.inputDesc
    inputDue.value = val.inputDue
    inputPriority.value = val.inputPriority as TodoPriority
    inputTags.value = val.inputTags
  },
})
</script>

<template>
  <Page>
    <Stack gap="lg">
      <PageHeader :title="t('todos.pageTitle')" />
      <ProgressTodos :counter="completed" :total="total" :progress-percentage="progressPercentage" />
      <Button v-if="!isAddOpen" data-help="add" block @click="isAddOpen = true">
        <Icon name="plus" :size="18" />
        <span>{{ t('todos.addNew') }}</span>
      </Button>
      <AddTodos
        v-else
        data-help="add"
        v-model="inputData"
        :is-disabled-btn="isDisabledBtn"
        @add-todo="submitTodo"
        @close="closeAdd"
      />
      <TodoFilters v-if="isMobile" data-help="filters" />

      <Stack direction="row" justify="end" align="center" gap="sm" wrap>
        <SortMenu
          data-help="view"
          :model-value="viewMode"
          :label="t('todos.view')"
          :options="viewOptions"
          icon="layout-board"
          @update:model-value="viewMode = $event as ViewMode"
        />
        <SortMenu
          v-if="viewMode === 'board'"
          :model-value="boardGroupBy"
          :label="t('todos.groupBy')"
          :options="groupOptions"
          icon="flag"
          @update:model-value="boardGroupBy = $event as BoardGroupBy"
        />
      </Stack>

      <YourTasksTodos
        v-if="viewMode === 'list'"
        :todo-list="visibleTodos"
        :is-editing="isEditing"
        :filtered="hasActiveFilters"
        :can-reorder="canReorder"
        :sort-mode="sortMode"
        :sort-options="sortOptions"
        @update:sort-mode="sortMode = $event"
        :loading="loading"
        :error="error"
        @toggle-done="toggleDone"
        @delete-todo="requestDelete"
        @edit-todo="startEdit"
        @save-todo="saveEdit"
        @cancel-todo="cancelEdit"
        @reorder-todos="reorder"
        @add-subtask="addSubtask"
        @toggle-subtask="toggleSubtask"
        @remove-subtask="removeSubtask"
      />
      <BoardTodos
        v-else
        :is-editing="isEditing"
        @toggle-done="toggleDone"
        @delete-todo="requestDelete"
        @edit-todo="startEdit"
        @save-todo="saveEdit"
        @cancel-todo="cancelEdit"
        @add-subtask="addSubtask"
        @toggle-subtask="toggleSubtask"
        @remove-subtask="removeSubtask"
      />
    </Stack>

    <ConfirmDialog
      :open="pendingDeleteId !== null"
      :title="t('todos.deleteTitle')"
      :message="pendingTodo ? t('todos.deleteMessage', { title: pendingTodo.title }) : ''"
      :confirm-label="t('common.delete')"
      :cancel-label="t('common.cancel')"
      danger
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </Page>
</template>
