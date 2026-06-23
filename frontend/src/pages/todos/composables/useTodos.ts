import { computed, ref, watch } from 'vue'
import { useAuth } from '@/shared/composables/useAuth'
import * as api from '@/api/todos'
import { setTodoTags } from '@/api/tags'
import * as subtaskApi from '@/api/subtasks'
import type { ITodo, TodoPriority } from '@/pages/todos/types/interfaces/todo'

export type StatusFilter = 'all' | 'active' | 'done'
export type PriorityFilter = 'all' | TodoPriority
export type SortMode = 'manual' | 'due' | 'priority' | 'created'
export type ViewMode = 'list' | 'board'
export type BoardGroupBy = 'priority' | 'status'

// the priority board also gets a trailing "done" column so completed tasks
// leave the priority columns instead of piling up there
const PRIORITY_KEYS: readonly string[] = ['high', 'normal', 'low', 'done']
const STATUS_KEYS: readonly string[] = ['active', 'done']

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

// ── Module-level singleton state ──────────────────────────────────────────
// Shared across the page list, the sidebar filters and the counters so they
// always agree. Filled once the user is known (watch below).
const { currentUser } = useAuth()
const userId = computed(() => currentUser.value?.id ?? null)

const todoList = ref<ITodo[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const statusFilter = ref<StatusFilter>('all')
const priorityFilter = ref<PriorityFilter>('all')
const tagFilter = ref<number | 'all'>('all')
const search = ref('')
const sortMode = ref<SortMode>('manual')

// ── View mode: flat list vs kanban board (persisted) ────────────────────────
const viewMode = ref<ViewMode>(loadLS<ViewMode>('todos:view', 'list'))
const boardGroupBy = ref<BoardGroupBy>(loadLS<BoardGroupBy>('todos:board-group', 'priority'))
const boardColumnOrder = ref<Record<BoardGroupBy, string[]>>(
  loadLS('todos:board-cols', { priority: [...PRIORITY_KEYS], status: [...STATUS_KEYS] }),
)
watch(viewMode, (v) => localStorage.setItem('todos:view', JSON.stringify(v)))
watch(boardGroupBy, (v) => localStorage.setItem('todos:board-group', JSON.stringify(v)))
watch(boardColumnOrder, (v) => localStorage.setItem('todos:board-cols', JSON.stringify(v)), {
  deep: true,
})

async function reload() {
  if (!userId.value) {
    todoList.value = []
    return
  }
  loading.value = true
  error.value = null
  try {
    todoList.value = await api.listTodos()
  } catch {
    error.value = 'error'
  } finally {
    loading.value = false
  }
}

watch(userId, reload, { immediate: true })

function replace(updated: ITodo) {
  const i = todoList.value.findIndex((t) => t.id === updated.id)
  if (i !== -1) todoList.value[i] = updated
}

async function addTodo(
  title: string,
  description: string,
  dueDate: string | null = null,
  priority: TodoPriority = 'normal',
  tagIds: number[] = [],
): Promise<boolean> {
  try {
    const created = await api.createTodo({
      title: title.trim(),
      description: description.trim(),
      dueDate,
      priority,
      tagIds,
    })
    todoList.value.unshift(created)
    return true
  } catch {
    error.value = 'error'
    return false
  }
}

async function setTags(id: number, tagIds: number[]) {
  try {
    replace(await setTodoTags(id, tagIds))
  } catch {
    error.value = 'error'
  }
}

async function addSubtask(todoId: number, title: string) {
  try {
    replace(await subtaskApi.addSubtask(todoId, title))
  } catch {
    error.value = 'error'
  }
}

async function toggleSubtask(id: number) {
  for (const t of todoList.value) {
    const s = t.subtasks.find((x) => x.id === id)
    if (s) {
      try {
        replace(await subtaskApi.updateSubtask(id, { isDone: !s.isDone }))
      } catch {
        error.value = 'error'
      }
      return
    }
  }
}

async function removeSubtask(id: number) {
  try {
    replace(await subtaskApi.deleteSubtask(id))
  } catch {
    error.value = 'error'
  }
}

async function saveTodo(
  id: number,
  patch: { title: string; description: string; dueDate: string | null; priority: TodoPriority },
) {
  try {
    replace(await api.updateTodo(id, patch))
  } catch {
    error.value = 'error'
  }
}

async function deleteTodo(id: number) {
  const prev = todoList.value.slice()
  todoList.value = todoList.value.filter((t) => t.id !== id)
  try {
    await api.deleteTodo(id)
  } catch {
    todoList.value = prev
    error.value = 'error'
  }
}

async function toggleDone(id: number) {
  const todo = todoList.value.find((t) => t.id === id)
  if (!todo) return
  try {
    replace(await api.updateTodo(id, { isDone: !todo.isDone }))
  } catch {
    error.value = 'error'
  }
}

/** Set a task's priority (used when dragging a card between board columns). */
async function setPriority(id: number, priority: TodoPriority) {
  const todo = todoList.value.find((t) => t.id === id)
  if (!todo || todo.priority === priority) return
  try {
    replace(await api.updateTodo(id, { priority }))
  } catch {
    error.value = 'error'
  }
}

/** Set a task's done state to an explicit value (board drag into a status column). */
async function setDone(id: number, value: boolean) {
  const todo = todoList.value.find((t) => t.id === id)
  if (!todo || todo.isDone === value) return
  try {
    replace(await api.updateTodo(id, { isDone: value }))
  } catch {
    error.value = 'error'
  }
}

/** Persist a new manual order (orderedIds = the full list in its new order). */
async function reorder(orderedIds: number[]) {
  const byId = new Map(todoList.value.map((t) => [t.id, t]))
  const next: ITodo[] = []
  for (const id of orderedIds) {
    const t = byId.get(id)
    if (t) next.push(t)
  }
  // safety: keep any todo the caller didn't mention
  for (const t of todoList.value) if (!orderedIds.includes(t.id)) next.push(t)
  todoList.value = next
  try {
    await api.reorderTodos(next.map((t, i) => ({ id: t.id, sortOrder: i })))
  } catch {
    error.value = 'error'
    reload()
  }
}

// ── Derived state ─────────────────────────────────────────────────────────
const total = computed(() => todoList.value.length)
const completed = computed(() => todoList.value.filter((t) => t.isDone).length)
const active = computed(() => total.value - completed.value)
const progressPercentage = computed(() =>
  total.value === 0 ? 0 : Math.round((completed.value / total.value) * 100),
)

const counts = computed(() => {
  const byTag: Record<number, number> = {}
  for (const t of todoList.value) for (const tg of t.tags) byTag[tg.id] = (byTag[tg.id] ?? 0) + 1
  return {
    all: total.value,
    active: active.value,
    done: completed.value,
    high: todoList.value.filter((t) => t.priority === 'high').length,
    normal: todoList.value.filter((t) => t.priority === 'normal').length,
    low: todoList.value.filter((t) => t.priority === 'low').length,
    byTag,
  }
})

const filteredTodos = computed(() => {
  const q = search.value.trim().toLowerCase()
  return todoList.value.filter((t) => {
    if (statusFilter.value === 'active' && t.isDone) return false
    if (statusFilter.value === 'done' && !t.isDone) return false
    if (priorityFilter.value !== 'all' && t.priority !== priorityFilter.value) return false
    if (tagFilter.value !== 'all' && !t.tags.some((tg) => tg.id === tagFilter.value)) return false
    if (q && !(t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)))
      return false
    return true
  })
})

const hasActiveFilters = computed(
  () =>
    statusFilter.value !== 'all' ||
    priorityFilter.value !== 'all' ||
    tagFilter.value !== 'all' ||
    search.value.trim() !== '',
)

function resetFilters() {
  statusFilter.value = 'all'
  priorityFilter.value = 'all'
  tagFilter.value = 'all'
  search.value = ''
}

const PRIORITY_RANK: Record<TodoPriority, number> = { high: 0, normal: 1, low: 2 }
const dueKey = (t: ITodo) => (t.dueDate ? new Date(t.dueDate).getTime() : Number.POSITIVE_INFINITY)

// the displayed list: filtered, then ordered by the chosen sort mode
// ('manual' keeps the server/drag order)
const visibleTodos = computed(() => {
  const list = filteredTodos.value
  if (sortMode.value === 'manual') return list
  const arr = [...list]
  if (sortMode.value === 'created') arr.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  else if (sortMode.value === 'priority')
    arr.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
  else if (sortMode.value === 'due') arr.sort((a, b) => dueKey(a) - dueKey(b))
  return arr
})

// dragging only makes sense for the unfiltered manual order
const canReorder = computed(() => sortMode.value === 'manual' && !hasActiveFilters.value)

// ── Board (kanban) grouping ─────────────────────────────────────────────────
// completed tasks always live in the "done" column (both groupings); active
// tasks land in their priority column or the "active" column
const boardColumnKey = (t: ITodo, by: BoardGroupBy) =>
  t.isDone ? 'done' : by === 'priority' ? t.priority : 'active'

// columns (in the user's saved order) each holding their visible tasks
const boardGroups = computed(() => {
  const by = boardGroupBy.value
  const base = by === 'priority' ? PRIORITY_KEYS : STATUS_KEYS
  const saved = boardColumnOrder.value[by] ?? []
  const keys = [...saved.filter((k) => base.includes(k)), ...base.filter((k) => !saved.includes(k))]
  const map: Record<string, ITodo[]> = {}
  for (const k of keys) map[k] = []
  for (const t of visibleTodos.value) (map[boardColumnKey(t, by)] ??= []).push(t)
  return keys.map((k) => ({ key: k, items: map[k] }))
})

function setBoardColumnOrder(keys: string[]) {
  boardColumnOrder.value = { ...boardColumnOrder.value, [boardGroupBy.value]: keys }
}

export function useTodos() {
  return {
    todoList,
    filteredTodos,
    visibleTodos,
    total,
    completed,
    active,
    progressPercentage,
    counts,
    loading,
    error,
    statusFilter,
    priorityFilter,
    tagFilter,
    search,
    sortMode,
    viewMode,
    boardGroupBy,
    boardGroups,
    setBoardColumnOrder,
    hasActiveFilters,
    resetFilters,
    canReorder,
    reload,
    addTodo,
    saveTodo,
    setTags,
    deleteTodo,
    toggleDone,
    setPriority,
    setDone,
    reorder,
    addSubtask,
    toggleSubtask,
    removeSubtask,
  }
}
