from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models
from .database import engine
from .routers import auth_router, tasks_router, notes_router, snippets_router, stats_router

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="DevPulse API",
    description="Personal developer productivity dashboard: tasks, notes, snippets & AI-assisted explanations.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(tasks_router.router)
app.include_router(notes_router.router)
app.include_router(snippets_router.router)
app.include_router(stats_router.router)


@app.get("/health")
def health():
    return {"status": "ok"}
