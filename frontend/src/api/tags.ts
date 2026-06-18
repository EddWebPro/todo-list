import { apiFetch } from './client'
import type { ITag, ITodo } from '@/pages/todos/types/interfaces/todo'

export const listTags = () => apiFetch<ITag[]>('/tags')

export const createTag = (payload: { name: string; color: string }) =>
  apiFetch<ITag>('/tags', { method: 'POST', body: payload })

export const deleteTag = (id: number) => apiFetch<void>(`/tags/${id}`, { method: 'DELETE' })

export const setTodoTags = (todoId: number, tagIds: number[]) =>
  apiFetch<ITodo>(`/todos/${todoId}/tags`, { method: 'PUT', body: { tagIds } })
