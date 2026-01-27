from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, database

router = APIRouter(prefix="/banned-taggers", tags=["banned_taggers"])

@router.get("/{tagger_id}", response_model=schemas.BannedTaggerRead)
def check_if_banned(tagger_id: str, db: Session = Depends(database.get_db)):
    """
    Check if a tagger is banned from tagging.
    Returns the banned tagger record if found.
    Raises 404 if tagger is not banned (allowed to tag).
    """
    banned_tagger = db.query(models.BannedTagger).filter(
        models.BannedTagger.tagger_id == str(tagger_id)
    ).first()
    
    if not banned_tagger:
        raise HTTPException(status_code=404, detail="tagger is not banned")
    
    return banned_tagger

@router.get("/", response_model=list[schemas.BannedTaggerRead])
def get_all_banned_taggers(db: Session = Depends(database.get_db)):
    """
    Get all banned taggers (admin endpoint).
    """
    banned_taggers = db.query(models.BannedTagger).all()
    return banned_taggers

@router.post("/", response_model=schemas.BannedTaggerRead, status_code=201)
def ban_tagger(banned_tagger: schemas.BannedTaggerBase, db: Session = Depends(database.get_db)):
    """
    Ban a tagger from tagging (admin endpoint).
    Requires tagger_id to exist in taggers table.
    """
    # Verify tagger exists
    tagger = db.query(models.Tagger).filter(
        models.Tagger.tagger_id == str(banned_tagger.tagger_id)
    ).first()
    
    if not tagger:
        raise HTTPException(status_code=404, detail="tagger not found")
    
    # Check if already banned
    existing = db.query(models.BannedTagger).filter(
        models.BannedTagger.tagger_id == str(banned_tagger.tagger_id)
    ).first()
    
    if existing:
        raise HTTPException(status_code=409, detail="tagger is already banned")
    
    # Create ban record
    db_banned = models.BannedTagger(tagger_id=str(banned_tagger.tagger_id))
    db.add(db_banned)
    db.commit()
    db.refresh(db_banned)
    
    return db_banned

@router.delete("/{tagger_id}", status_code=204)
def unban_tagger(tagger_id: str, db: Session = Depends(database.get_db)):
    """
    Unban a tagger, allowing them to tag again (admin endpoint).
    """
    banned_tagger = db.query(models.BannedTagger).filter(
        models.BannedTagger.tagger_id == str(tagger_id)
    ).first()
    
    if not banned_tagger:
        raise HTTPException(status_code=404, detail="banned tagger not found")
    
    db.delete(banned_tagger)
    db.commit()
    
    return None
