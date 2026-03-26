from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=List[schemas.Task])
def list_tasks(
    completed: Optional[bool] = Query(None),
    priority: Optional[str] = Query(None),
    tag_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(models.Task)
    if completed is not None:
        query = query.filter(models.Task.is_completed == completed)
    if priority:
        query = query.filter(models.Task.priority == priority)
    if tag_id:
        query = query.filter(models.Task.tags.any(models.Tag.id == tag_id))
    return query.order_by(models.Task.created_at.desc()).all()


@router.post("/", response_model=schemas.Task, status_code=201)
def create_task(task_in: schemas.TaskCreate, db: Session = Depends(get_db)):
    tags = db.query(models.Tag).filter(models.Tag.id.in_(task_in.tag_ids)).all()
    task = models.Task(
        title=task_in.title,
        description=task_in.description,
        due_date=task_in.due_date,
        priority=task_in.priority,
        is_completed=task_in.is_completed,
        tags=tags,
    )
    for st in task_in.subtasks:
        task.subtasks.append(models.Subtask(title=st.title, is_completed=st.is_completed))
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.get("/{task_id}", response_model=schemas.Task)
def get_task(task_id: int, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.patch("/{task_id}", response_model=schemas.Task)
def update_task(task_id: int, task_in: schemas.TaskUpdate, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    data = task_in.model_dump(exclude_unset=True)
    if "tag_ids" in data:
        tag_ids = data.pop("tag_ids")
        task.tags = db.query(models.Tag).filter(models.Tag.id.in_(tag_ids)).all()
    for field, value in data.items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
