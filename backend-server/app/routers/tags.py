from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas 
from ..database import get_db

router = APIRouter(prefix="/tags", tags=["tags"])

@router.post("/", response_model=schemas.TagCreate, status_code=status.HTTP_201_CREATED)
def create_tag(tag: schemas.TagCreate, db: Session = Depends(get_db)):
    existing_tag = db.query(models.tag).filter(models.tag.tweet_id == tag.tweet_id).first()
    if existing_tag:
        raise HTTPException(status_code=400, detail="Tag for this tweet already exists")
    
    db_tag = models.tag(**tag.model_dump())
    db.add(db_tag)
    db.commit()
    db.refresh(db_tag)
    return db_tag

@router.get("/", response_model=List[schemas.TagCreate])
def read_tags(skip: int = 0, limit: int = 100000, db: Session = Depends(get_db)):
    return db.query(models.tag).offset(skip).limit(limit).all()

@router.get("/{tweet_id}", response_model=schemas.TagCreate)
def read_tag(tweet_id: int, db: Session = Depends(get_db)):
    db_tag = db.query(models.tag).filter(models.tag.tweet_id == tweet_id).first()
    if not db_tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    return db_tag

@router.put("/{tweet_id}", response_model=schemas.TagCreate)
def update_tag(tweet_id: int, tag_update: schemas.TagBase, db: Session = Depends(get_db)):
    db_tag = db.query(models.tag).filter(models.tag.tweet_id == tweet_id).first()
    if not db_tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    
    update_data = tag_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_tag, key, value)
    
    db.commit()
    db.refresh(db_tag)
    return db_tag

@router.delete("/{tweet_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tweet_id: int, db: Session = Depends(get_db)):
    db_tag = db.query(models.tag).filter(models.tag.tweet_id == tweet_id).first()
    if not db_tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    
    db.delete(db_tag)
    db.commit()
    return None