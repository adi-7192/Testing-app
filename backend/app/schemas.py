from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


# --- Subtask ---
class SubtaskBase(BaseModel):
    title: str
    is_completed: bool = False


class SubtaskCreate(SubtaskBase):
    pass


class SubtaskUpdate(BaseModel):
    title: Optional[str] = None
    is_completed: Optional[bool] = None


class Subtask(SubtaskBase):
    id: int
    task_id: int

    model_config = {"from_attributes": True}


# --- Tag ---
class TagBase(BaseModel):
    name: str
    color: str = "#6366f1"


class TagCreate(TagBase):
    pass


class TagUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None


class Tag(TagBase):
    id: int

    model_config = {"from_attributes": True}


# --- Task ---
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: str = "medium"
    is_completed: bool = False


class TaskCreate(TaskBase):
    tag_ids: List[int] = []
    subtasks: List[SubtaskCreate] = []


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[datetime] = None
    priority: Optional[str] = None
    is_completed: Optional[bool] = None
    tag_ids: Optional[List[int]] = None


class Task(TaskBase):
    id: int
    created_at: datetime
    updated_at: datetime
    subtasks: List[Subtask] = []
    tags: List[Tag] = []

    model_config = {"from_attributes": True}
