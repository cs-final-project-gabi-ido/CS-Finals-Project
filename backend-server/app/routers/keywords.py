from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

# Adjust these imports to match your project structure
from .. import models, schemas
from ..database import get_db

router = APIRouter(
    prefix="/keywords",
    tags=["Keywords"]
)

# --- CREATE ---
@router.post("/", response_model=schemas.Keyword, status_code=status.HTTP_201_CREATED)
def create_keyword(keyword: schemas.KeywordCreate, db: Session = Depends(get_db)):
    # Optional: Check if keyword already exists to prevent duplicates
    # This assumes you want unique keywords
    existing_keyword = db.query(models.keyword).filter(
        models.keyword.word_text == keyword.word_text
    ).first()
    
    if existing_keyword:
        # You can either raise an error or just return the existing one
        raise HTTPException(status_code=400, detail="Keyword already exists")

    new_keyword = models.keyword(word_text=keyword.word_text)
    db.add(new_keyword)
    db.commit()
    db.refresh(new_keyword)
    return new_keyword

# --- READ ALL ---
@router.get("/", response_model=List[schemas.Keyword])
def read_keywords(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    keywords = db.query(models.keyword).offset(skip).limit(limit).all()
    return keywords

# --- READ ONE ---
@router.get("/{word_id}", response_model=schemas.Keyword)
def read_keyword(word_id: int, db: Session = Depends(get_db)):
    db_keyword = db.query(models.keyword).filter(models.keyword.word_id == word_id).first()
    if db_keyword is None:
        raise HTTPException(status_code=404, detail="Keyword not found")
    return db_keyword

# --- UPDATE ---
@router.put("/{word_id}", response_model=schemas.Keyword)
def update_keyword(word_id: int, keyword_update: schemas.KeywordCreate, db: Session = Depends(get_db)):
    db_keyword = db.query(models.keyword).filter(models.keyword.word_id == word_id).first()
    
    if db_keyword is None:
        raise HTTPException(status_code=404, detail="Keyword not found")
    
    # Update the fields
    db_keyword.word_text = keyword_update.word_text
    
    db.commit()
    db.refresh(db_keyword)
    return db_keyword

# --- DELETE ---
@router.delete("/{word_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_keyword(word_id: int, db: Session = Depends(get_db)):
    db_keyword = db.query(models.keyword).filter(models.keyword.word_id == word_id).first()
    
    if db_keyword is None:
        raise HTTPException(status_code=404, detail="Keyword not found")
    
    db.delete(db_keyword)
    db.commit()
    return None