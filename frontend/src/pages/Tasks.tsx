import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import type { Task, TaskPriority, TaskStatus } from '../types'

const COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
]

const NEXT_STATUS: Record<TaskStatus, TaskStatus | null> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: null,
}

const PREV_STATUS: Record<TaskStatus, TaskStatus | null> = {
  todo: null,
  in_progress: 'todo',
  done: 'in_progress',
}

export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')

  async function load() {
    setLoading(true)
    const data = await api.get<Task[]>('/tasks')
    setTasks(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    await api.post('/tasks', { title, priority })
    setTitle('')
    setPriority('medium')
    load()
  }

  async function moveTask(task: Task, status: TaskStatus) {
    await api.put(`/tasks/${task.id}`, { status })
    load()
  }

  async function deleteTask(task: Task) {
    await api.delete(`/tasks/${task.id}`)
    load()
  }

  return (
    <div className="page">
      <h1>Tasks</h1>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          placeholder="New task title…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button className="btn-primary" type="submit">
          Add Task
        </button>
      </form>

      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="kanban">
          {COLUMNS.map((col) => (
            <div className="kanban-column" key={col.key}>
              <h2>
                {col.label} <span className="count-badge">{tasks.filter((t) => t.status === col.key).length}</span>
              </h2>
              <div className="kanban-cards">
                {tasks
                  .filter((t) => t.status === col.key)
                  .map((task) => (
                    <div className="task-card" key={task.id}>
                      <div className="task-card-header">
                        <span className={`priority-dot priority-${task.priority}`} />
                        <strong>{task.title}</strong>
                      </div>
                      <div className="task-card-actions">
                        {PREV_STATUS[task.status] && (
                          <button onClick={() => moveTask(task, PREV_STATUS[task.status]!)}>
                            ←
                          </button>
                        )}
                        {NEXT_STATUS[task.status] && (
                          <button onClick={() => moveTask(task, NEXT_STATUS[task.status]!)}>
                            →
                          </button>
                        )}
                        <button className="danger" onClick={() => deleteTask(task)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
