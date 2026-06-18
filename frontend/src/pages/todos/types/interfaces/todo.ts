export type TodoPriority = 'low' | 'normal' | 'high'

export interface ITag {
  id: number
  name: string
  color: string
}

export interface ISubtask {
  id: number
  title: string
  isDone: boolean
  sortOrder: number
}

export interface ITodo {
  id: number
  title: string
  description: string
  isDone: boolean
  createdAt: string // ISO date — when the task was created
  completedAt: string | null // ISO date — when it was marked done, else null
  dueDate: string | null // ISO date — when the task is due, else null
  priority: TodoPriority
  sortOrder: number // manual order (lower = higher in the list)
  tags: ITag[]
  subtasks: ISubtask[]
}
