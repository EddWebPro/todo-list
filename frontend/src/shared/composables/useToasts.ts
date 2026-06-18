import { ref } from 'vue'

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger'

export interface Toast {
  id: number
  title: string
  body?: string
  tone?: ToastTone
}

const DISMISS_MS = 6000

// module-level singleton so any code (incl. the reminder timer) can push toasts
// and a single <Toaster> at the app root renders them
const toasts = ref<Toast[]>([])
let nextId = 1

function dismiss(id: number) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function push(toast: Omit<Toast, 'id'>): number {
  const id = nextId++
  toasts.value.push({ id, ...toast })
  window.setTimeout(() => dismiss(id), DISMISS_MS)
  return id
}

export function useToasts() {
  return { toasts, push, dismiss }
}
