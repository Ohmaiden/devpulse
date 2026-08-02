import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tasks } from './Tasks'
import { api } from '../api/client'
import type { Task } from '../types'

vi.mock('../api/client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

const mockedApi = vi.mocked(api)

const sampleTasks: Task[] = [
  {
    id: 1,
    title: 'Write README',
    description: '',
    status: 'todo',
    priority: 'high',
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    title: 'Ship feature',
    description: '',
    status: 'done',
    priority: 'medium',
    created_at: new Date().toISOString(),
  },
]

beforeEach(() => {
  vi.clearAllMocks()
  mockedApi.get.mockResolvedValue(sampleTasks)
})

describe('Tasks page', () => {
  it('renders tasks grouped into their status columns', async () => {
    render(<Tasks />)

    expect(await screen.findByText('Write README')).toBeInTheDocument()
    expect(screen.getByText('Ship feature')).toBeInTheDocument()
  })

  it('creates a new task when the form is submitted', async () => {
    const user = userEvent.setup()
    mockedApi.post.mockResolvedValue({ ...sampleTasks[0], id: 3, title: 'New task' })

    render(<Tasks />)
    await screen.findByText('Write README')

    await user.type(screen.getByPlaceholderText(/new task title/i), 'New task')
    await user.click(screen.getByRole('button', { name: /add task/i }))

    await waitFor(() => {
      expect(mockedApi.post).toHaveBeenCalledWith('/tasks', {
        title: 'New task',
        priority: 'medium',
      })
    })
  })
})
