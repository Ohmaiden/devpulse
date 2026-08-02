import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, ConfigDict


# ---- Auth ----

class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    created_at: datetime.datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ---- Tasks ----

class TaskCreate(BaseModel):
    title: str
    description: str = ""
    status: str = "todo"
    priority: str = "medium"


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    status: str
    priority: str
    created_at: datetime.datetime


# ---- Notes ----

class NoteCreate(BaseModel):
    title: str
    content: str = ""
    tags: str = ""


class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[str] = None


class NoteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    content: str
    tags: str
    created_at: datetime.datetime
    updated_at: datetime.datetime


# ---- Snippets ----

class SnippetCreate(BaseModel):
    title: str
    language: str = "python"
    code: str


class SnippetOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    language: str
    code: str
    explanation: str
    created_at: datetime.datetime


# ---- Stats ----

class StatsOut(BaseModel):
    tasks_by_status: dict[str, int]
    tasks_by_priority: dict[str, int]
    snippets_by_language: dict[str, int]
    total_notes: int
    total_tasks: int
    total_snippets: int
