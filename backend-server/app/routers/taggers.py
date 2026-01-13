from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, database
from app.models import Tagger

router = APIRouter(prefix="/taggers", tags=["taggers"])

@router.get("/", response_model=list[schemas.TaggerRead])
def get_taggers(db: Session = Depends(database.get_db)):
    taggers = db.query(models.Tagger).all()
    return taggers

@router.get("/{tagger_id}", response_model=schemas.TaggerRead)
def get_tagger(tagger_id: str, db:Session = Depends(database.get_db)):
    tagger = db.query(Tagger).filter(Tagger.tagger_id == str(tagger_id)).first()
    if not tagger:
        raise HTTPException(status_code=404, detail="tagger not found")
    return tagger
