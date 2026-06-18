import { apiFetch } from './client'
import type { ITodo } from '@/pages/todos/types/interfaces/todo'

// Each mutation returns the parent todo (with its refreshed subtasks), so the
// caller just replaces it in the list.
export const addSubtask = (todoId: number, title: string) =>
  apiFetch<ITodo>(`/todos/${todoId}/subtasks`, { method: 'POST', body: { title } })

export const updateSubtask = (id: number, patch: { title?: string; isDone?: boolean }) =>
  apiFetch<ITodo>(`/subtasks/${id}`, { method: 'PATCH', body: patch })

export const deleteSubtask = (id: number) =>
  apiFetch<ITodo>(`/subtasks/${id}`, { method: 'DELETE' })
