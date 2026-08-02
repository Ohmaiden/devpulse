from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("", response_model=schemas.StatsOut)
def get_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    tasks = db.query(models.Task).filter(models.Task.owner_id == current_user.id).all()
    notes = db.query(models.Note).filter(models.Note.owner_id == current_user.id).all()
    snippets = db.query(models.Snippet).filter(models.Snippet.owner_id == current_user.id).all()

    return schemas.StatsOut(
        tasks_by_status=dict(Counter(t.status for t in tasks)),
        tasks_by_priority=dict(Counter(t.priority for t in tasks)),
        snippets_by_language=dict(Counter(s.language for s in snippets)),
        total_notes=len(notes),
        total_tasks=len(tasks),
        total_snippets=len(snippets),
    )
