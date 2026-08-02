import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import type { Snippet } from '../types'

const LANGUAGES = ['python', 'typescript', 'javascript', 'sql', 'bash', 'other']

export function Snippets() {
  const [snippets, setSnippets] = useState<Snippet[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [language, setLanguage] = useState('python')
  const [code, setCode] = useState('')
  const [explainingId, setExplainingId] = useState<number | null>(null)

  async function load() {
    setLoading(true)
    const data = await api.get<Snippet[]>('/snippets')
    setSnippets(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !code.trim()) return
    await api.post('/snippets', { title, language, code })
    setTitle('')
    setCode('')
    load()
  }

  async function deleteSnippet(snippet: Snippet) {
    await api.delete(`/snippets/${snippet.id}`)
    load()
  }

  async function explain(snippet: Snippet) {
    setExplainingId(snippet.id)
    try {
      await api.post(`/snippets/${snippet.id}/explain`)
      await load()
    } finally {
      setExplainingId(null)
    }
  }

  return (
    <div className="page">
      <h1>Snippets</h1>

      <form className="stacked-form" onSubmit={handleCreate}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
        <textarea
          className="code-input"
          placeholder="Paste code here…"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={6}
        />
        <button className="btn-primary" type="submit">
          Save Snippet
        </button>
      </form>

      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="snippets-list">
          {snippets.map((snippet) => (
            <div className="snippet-card" key={snippet.id}>
              <div className="snippet-card-header">
                <h3>{snippet.title}</h3>
                <span className="lang-badge">{snippet.language}</span>
                <button className="danger" onClick={() => deleteSnippet(snippet)}>
                  Delete
                </button>
              </div>
              <pre className="code-block">
                <code>{snippet.code}</code>
              </pre>
              {snippet.explanation ? (
                <div className="ai-explanation">
                  <strong>AI Explanation:</strong> {snippet.explanation}
                </div>
              ) : (
                <button
                  className="btn-secondary"
                  onClick={() => explain(snippet)}
                  disabled={explainingId === snippet.id}
                >
                  {explainingId === snippet.id ? 'Explaining…' : '✨ Explain with AI'}
                </button>
              )}
            </div>
          ))}
          {snippets.length === 0 && <p>No snippets yet — save your first one above.</p>}
        </div>
      )}
    </div>
  )
}
