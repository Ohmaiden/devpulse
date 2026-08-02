from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas, auth, ai
from ..database import get_db

router = APIRouter(prefix="/snippets", tags=["snippets"])


@router.get("", response_model=list[schemas.SnippetOut])
def list_snippets(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    return (
        db.query(models.Snippet)
        .filter(models.Snippet.owner_id == current_user.id)
        .order_by(models.Snippet.created_at.desc())
        .all()
    )


@router.post("", response_model=schemas.SnippetOut, status_code=201)
def create_snippet(
    payload: schemas.SnippetCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    snippet = models.Snippet(**payload.model_dump(), owner_id=current_user.id)
    db.add(snippet)
    db.commit()
    db.refresh(snippet)
    return snippet


def _get_owned_snippet(snippet_id: int, db: Session, current_user: models.User) -> models.Snippet:
    snippet = (
        db.query(models.Snippet)
        .filter(models.Snippet.id == snippet_id, models.Snippet.owner_id == current_user.id)
        .first()
    )
    if not snippet:
        raise HTTPException(status_code=404, detail="Snippet not found")
    return snippet


@router.post("/{snippet_id}/explain", response_model=schemas.SnippetOut)
def explain_snippet(
    snippet_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    snippet = _get_owned_snippet(snippet_id, db, current_user)
    snippet.explanation = ai.explain_snippet(snippet.code, snippet.language)
    db.commit()
    db.refresh(snippet)
    return snippet


@router.delete("/{snippet_id}", status_code=204)
def delete_snippet(
    snippet_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    snippet = _get_owned_snippet(snippet_id, db, current_user)
    db.delete(snippet)
    db.commit()
    return None
