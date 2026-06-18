import { apiFetch } from './client'
import type { ITodo, TodoPriority } from '@/pages/todos/types/interfaces/todo'

export interface CreateTodoPayload {
  title: string
  description: string
  dueDate?: string | null
  priority?: TodoPriority
  tagIds?: number[]
}

export type UpdateTodoPatch = Partial<{
  title: string
  description: string
  isDone: boolean
  dueDate: string | null
  priority: TodoPriority
}>

export const listTodos = () => apiFetch<ITodo[]>('/todos')

export const createTodo = (payload: CreateTodoPayload) =>
  apiFetch<ITodo>('/todos', { method: 'POST', body: payload })

export const updateTodo = (id: number, patch: UpdateTodoPatch) =>
  apiFetch<ITodo>(`/todos/${id}`, { method: 'PUT', body: patch })

export const deleteTodo = (id: number) => apiFetch<void>(`/todos/${id}`, { method: 'DELETE' })

export const reorderTodos = (items: { id: number; sortOrder: number }[]) =>
  apiFetch<void>('/todos/reorder', { method: 'PATCH', body: items })
