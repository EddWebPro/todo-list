import { ref, watch } from 'vue'
import { i18n } from '@/shared/i18n'
import { useTodos } from '@/pages/todos/composables/useTodos'
import { useToasts } from './useToasts'
import type { ITodo } from '@/pages/todos/types/interfaces/todo'

// In-app reminders: while the app is open, ping the user when a task's due time
// arrives (in-app toast + a browser Notification when permission is granted).
// No service worker / server scheduler — alerts only fire with the tab open.

const STORAGE_ENABLED = 'reminders:enabled'
const STORAGE_NOTIFIED = 'reminders:notified'
const TICK_MS = 30_000

const supportsNotification = typeof Notification !== 'undefined'

const enabled = ref(localStorage.getItem(STORAGE_ENABLED) === '1')
const permission = ref<NotificationPermission>(
  supportsNotification ? Notification.permission : 'denied',
)

const notified = new Set<string>(loadNotified())
let seeded = false
let started = false
let todoListRef: ReturnType<typeof useTodos>['todoList'] | null = null

function loadNotified(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_NOTIFIED) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}
function saveNotified() {
  localStorage.setItem(STORAGE_NOTIFIED, JSON.stringify([...notified]))
}

function fire(todo: ITodo) {
  const title = i18n.global.t('reminders.dueNow')
  const body = todo.title
  useToasts().push({ title, body, tone: 'warning' })
  if (supportsNotification && Notification.permission === 'granted') {
    try {
      void new Notification(title, { body })
    } catch {
      /* some browsers throw if called outside a user gesture — ignore */
    }
  }
}

function check() {
  if (!enabled.value || !todoListRef) return
  const todos = todoListRef.value
  const now = Date.now()
  for (const t of todos) {
    if (t.isDone || !t.dueDate) continue
    const due = new Date(t.dueDate).getTime()
    if (Number.isNaN(due) || due > now) continue
    const key = `${t.id}:${t.dueDate}`
    if (notified.has(key)) continue
    notified.add(key)
    // the first pass after enabling just acknowledges already-due tasks silently
    if (seeded) fire(t)
  }
  saveNotified()
  if (todos.length) seeded = true
}

async function setEnabled(value: boolean) {
  enabled.value = value
  localStorage.setItem(STORAGE_ENABLED, value ? '1' : '0')
  if (value) {
    seeded = false // re-acknowledge current due tasks silently, then alert on new crossings
    if (supportsNotification && Notification.permission === 'default') {
      permission.value = await Notification.requestPermission()
    }
    check()
  }
}

/** Start the app-wide checker once (called from App.vue on mount). */
function start() {
  if (started) return
  started = true
  const { todoList } = useTodos()
  todoListRef = todoList
  watch(todoList, check, { deep: true, immediate: true })
  window.setInterval(check, TICK_MS)
}

export function useReminders() {
  return { enabled, permission, setEnabled, start }
}
