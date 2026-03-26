from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/tasks/{task_id}/subtasks", tags=["subtasks"])


@router.get("/", response_model=List[schemas.Subtask])
def list_subtasks(task_id: int, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task.subtasks


@router.post("/", response_model=schemas.Subtask, status_code=201)
def create_subtask(task_id: int, subtask_in: schemas.SubtaskCreate, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    subtask = models.Subtask(task_id=task_id, **subtask_in.model_dump())
    db.add(subtask)
    db.commit()
    db.refresh(subtask)
    return subtask


@router.patch("/{subtask_id}", response_model=schemas.Subtask)
def update_subtask(task_id: int, subtask_id: int, subtask_in: schemas.SubtaskUpdate, db: Session = Depends(get_db)):
    subtask = db.query(models.Subtask).filter(
        models.Subtask.id == subtask_id, models.Subtask.task_id == task_id
    ).first()
    if not subtask:
        raise HTTPException(status_code=404, detail="Subtask not found")
    for field, value in subtask_in.model_dump(exclude_unset=True).items():
        setattr(subtask, field, value)
    db.commit()
    db.refresh(subtask)
    return subtask


@router.delete("/{subtask_id}", status_code=204)
def delete_subtask(task_id: int, subtask_id: int, db: Session = Depends(get_db)):
    subtask = db.query(models.Subtask).filter(
        models.Subtask.id == subtask_id, models.Subtask.task_id == task_id
    ).first()
    if not subtask:
        raise HTTPException(status_code=404, detail="Subtask not found")
    db.delete(subtask)
    db.commit()
