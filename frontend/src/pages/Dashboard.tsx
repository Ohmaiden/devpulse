import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api } from '../api/client'
import type { Stats } from '../types'
import { useAuth } from '../context/AuthContext'

const STATUS_LABELS: Record<string, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#22c55e', '#f59e0b', '#06b6d4']

export function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    api.get<Stats>('/stats').then(setStats)
  }, [])

  if (!stats) return <div className="page">Loading…</div>

  const statusData = Object.entries(stats.tasks_by_status).map(([status, count]) => ({
    name: STATUS_LABELS[status] ?? status,
    count,
  }))

  const languageData = Object.entries(stats.snippets_by_language).map(([lang, count]) => ({
    name: lang,
    value: count,
  }))

  return (
    <div className="page">
      <h1>Welcome, {user?.email.split('@')[0]}</h1>

      <div className="stat-cards">
        <div className="stat-card">
          <span className="stat-value">{stats.total_tasks}</span>
          <span className="stat-label">Tasks</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.total_notes}</span>
          <span className="stat-label">Notes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.total_snippets}</span>
          <span className="stat-label">Snippets</span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h2>Tasks by Status</h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="empty-chart">No tasks yet.</p>
          )}
        </div>

        <div className="chart-card">
          <h2>Snippets by Language</h2>
          {languageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={languageData} dataKey="value" nameKey="name" outerRadius={90} label>
                  {languageData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="empty-chart">No snippets yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
