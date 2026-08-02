export interface User {
  id: number
  email: string
  created_at: string
}

export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  created_at: string
}

export interface Note {
  id: number
  title: string
  content: string
  tags: string
  created_at: string
  updated_at: string
}

export interface Snippet {
  id: number
  title: string
  language: string
  code: string
  explanation: string
  created_at: string
}

export interface Stats {
  tasks_by_status: Record<string, number>
  tasks_by_priority: Record<string, number>
  snippets_by_language: Record<string, number>
  total_notes: number
  total_tasks: number
  total_snippets: number
}
