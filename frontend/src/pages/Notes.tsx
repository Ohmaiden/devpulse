import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import type { Note } from '../types'

export function Notes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState('')

  async function load() {
    setLoading(true)
    const data = await api.get<Note[]>('/notes')
    setNotes(data)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    await api.post('/notes', { title, content, tags })
    setTitle('')
    setContent('')
    setTags('')
    load()
  }

  async function deleteNote(note: Note) {
    await api.delete(`/notes/${note.id}`)
    load()
  }

  function startEdit(note: Note) {
    setEditingId(note.id)
    setEditContent(note.content)
  }

  async function saveEdit(note: Note) {
    await api.put(`/notes/${note.id}`, { content: editContent })
    setEditingId(null)
    load()
  }

  return (
    <div className="page">
      <h1>Notes</h1>

      <form className="stacked-form" onSubmit={handleCreate}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea
          placeholder="Write a note…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <input
          placeholder="tags, comma, separated"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        <button className="btn-primary" type="submit">
          Add Note
        </button>
      </form>

      {loading ? (
        <p>Loading…</p>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <div className="note-card" key={note.id}>
              <div className="note-card-header">
                <h3>{note.title}</h3>
                <button className="danger" onClick={() => deleteNote(note)}>
                  ✕
                </button>
              </div>
              {editingId === note.id ? (
                <>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={4}
                  />
                  <button className="btn-secondary" onClick={() => saveEdit(note)}>
                    Save
                  </button>
                </>
              ) : (
                <p className="note-content" onClick={() => startEdit(note)}>
                  {note.content || <em>Click to add content…</em>}
                </p>
              )}
              {note.tags && (
                <div className="tag-list">
                  {note.tags.split(',').map((tag) => (
                    <span className="tag" key={tag}>
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {notes.length === 0 && <p>No notes yet — add your first one above.</p>}
        </div>
      )}
    </div>
  )
}
