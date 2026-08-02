# DevPulse

A full-stack developer productivity dashboard: kanban task tracking, notes, and a
snippet library with AI-assisted explanations — built as a portfolio project to
demonstrate a React/TypeScript frontend, a Python backend, and comfort wiring an
AI feature into a real product.

## Why this project

Built for graduate software engineering applications that ask for React +
TypeScript on the frontend, Python (or Node) on the backend, automated tests,
and familiarity with AI-assisted development. Rather than a to-do list demo,
DevPulse bundles four connected features behind real authentication so it
reads like a small product rather than a tutorial exercise:

- **Auth** — JWT-based register/login, passwords hashed with bcrypt.
- **Tasks** — kanban board (To Do / In Progress / Done) with priority levels.
- **Notes** — quick-capture notes with inline editing and tags.
- **Snippets** — a personal code snippet library with a one-click **"Explain
  with AI"** button.
- **Dashboard** — stats cards and charts (Recharts) summarizing your activity.

Every resource is scoped per-user and enforced server-side, so this isn't just
CRUD — it's CRUD with an authorization boundary that's actually tested.

### The AI angle

The "Explain with AI" button on snippets calls `backend/app/ai.py`. If an
`OPENAI_API_KEY` is set in the environment, it asks a real OpenAI model for a
short explanation of the snippet. If no key is set (the default, so the app
runs out of the box with zero configuration), it falls back to a deterministic
heuristic explainer that parses the code for structural keywords (`def`,
`class`, `useState`, `SELECT`, arrow functions, etc.) and produces a useful
summary anyway. This mirrors a real pattern for shipping AI features safely:
degrade gracefully instead of hard-failing when a key or quota isn't
available.

## Tech stack

| Layer    | Choice                                                      |
| -------- | ------------------------------------------------------------ |
| Frontend | React 19, TypeScript, Vite, React Router, Recharts            |
| Backend  | FastAPI, SQLAlchemy, Pydantic v2, python-jose (JWT), passlib  |
| Database | SQLite (file-based, zero setup)                               |
| Testing  | pytest + httpx (backend), Vitest + React Testing Library (frontend) |

## Project structure

```
devpulse/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, router registration
│   │   ├── models.py        # SQLAlchemy models (User, Task, Note, Snippet)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── auth.py          # password hashing + JWT issuing/validation
│   │   ├── ai.py            # snippet explainer (OpenAI + heuristic fallback)
│   │   ├── database.py      # engine/session setup
│   │   └── routers/         # auth, tasks, notes, snippets, stats
│   ├── tests/                # pytest suite (auth + tasks, isolated in-memory DB)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/client.ts     # fetch wrapper with JWT attach + typed helpers
    │   ├── context/          # AuthContext, ThemeContext
    │   ├── components/       # NavBar, ProtectedRoute
    │   ├── pages/            # Login, Register, Dashboard, Tasks, Notes, Snippets
    │   └── types/            # shared TypeScript interfaces
    └── package.json
```

## Running it locally

Requires Python 3.11+ and Node 18+.

**Backend** (from `backend/`):

```bash
python -m venv .venv
.venv/Scripts/activate   # Windows; use `source .venv/bin/activate` on macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API runs at `http://localhost:8000` (interactive docs at `/docs`).

**Frontend** (from `frontend/`, in a second terminal):

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`. Register an account, then explore Tasks,
Notes, Snippets, and the Dashboard.

## Running the tests

**Backend:**

```bash
cd backend
pytest -q
```

**Frontend:**

```bash
cd frontend
npm test
```

## Notes on scope

- SQLite + a single `.env`-driven secret is intentionally simple for a local
  demo; swapping `DATABASE_URL` for Postgres is a one-line change since
  everything goes through SQLAlchemy.
- `react-router-dom` currently carries one open advisory that only affects its
  RSC (React Server Components) mode; this app is a plain client-rendered SPA
  and doesn't use that mode.
