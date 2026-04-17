from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List
from .. import models, schemas 
from ..database import get_db

router = APIRouter(prefix="/tags", tags=["tags"])

@router.post("/", response_model=schemas.TagCreate, status_code=status.HTTP_201_CREATED)
def create_tag(tag: schemas.TagCreate, admin_id: int = None, db: Session = Depends(get_db)):
    
    tweet = db.query(models.Tweet).filter(models.Tweet.tweet_id == str(tag.tweet_id)).first()

    if not tweet:
        raise HTTPException(status_code=404, detail="tweet not found in the db")

    existing_tag = db.query(models.tag).filter(models.tag.tweet_id == str(tag.tweet_id)).first()
    if existing_tag:
        raise HTTPException(status_code=404, detail="Tags for this tweet already exists, try the PUT route")

    # If admin_id is provided, create tag with expert_tag/keywords_expert
    if admin_id:
        # Verify admin exists and is_admin=True
        admin = db.query(models.Tagger).filter(models.Tagger.tagger_id == admin_id).first()
        if not admin or not admin.is_admin:
            raise HTTPException(status_code=403, detail="User is not an admin")
        
        # Create tag with expert_tag instead of tagger slots
        db_tag = models.tag(
            tweet_id=str(tag.tweet_id),
            expert_tag=tag.expert_tag or tag.label_first_tagger,
            keywords_expert=tag.keywords_expert,
        )
    else:
        # Use model_dump with exclude_unset to only include fields that were actually provided
        db_tag = models.tag(**tag.model_dump(exclude_unset=True))
    
    db.add(db_tag)
    db.commit()
    db.refresh(db_tag)
    return db_tag

@router.post("/assign-bulk", status_code=status.HTTP_201_CREATED)
def assign_tags_bulk(assignments: List[schemas.TagBase], db: Session = Depends(get_db)):
    tweet_ids = [a.tweet_id for a in assignments]
    
    existing_tags = db.query(models.tag.tweet_id).filter(models.tag.tweet_id.in_(tweet_ids)).all()
    if existing_tags:
        already_present = [t.tweet_id for t in existing_tags]
        raise HTTPException(
            status_code=400, 
            detail=f"The following tweets are already in the system: {already_present}"
        )

    db_tags = []
    for ass in assignments:
        tag_data = ass.model_dump(exclude_unset=True)
        new_tag = models.tag(**tag_data)
        db_tags.append(new_tag)

    try:
        db.add_all(db_tags)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=500, 
            detail=f"An error occurred during bulk assignment: {str(e)}"
        )

    return {"status": "success", "assigned_count": len(db_tags)}

@router.get("/", response_model=List[schemas.TagCreate])
def read_tags(
    skip: int = 0,
    limit: int = 100000,
    tagger_id: str = None,
    only_pending: bool = False,
    conflicts_only: bool = False,
    db: Session = Depends(get_db),
):
    query = db.query(models.tag)

    if tagger_id:
        query = query.filter(
            or_(
                models.tag.first_tagger_id == tagger_id,
                models.tag.second_tagger_id == tagger_id,
            )
        )

    if only_pending:
        query = query.filter(models.tag.expert_tag.is_(None))

    if conflicts_only:
        query = query.filter(
            and_(
                models.tag.expert_tag.is_(None),
                models.tag.first_tagger_id.isnot(None),
                models.tag.second_tagger_id.isnot(None),
                models.tag.label_first_tagger.isnot(None),
                models.tag.label_second_tagger.isnot(None),
                models.tag.label_first_tagger != models.tag.label_second_tagger,
            )
        )

    return query.offset(skip).limit(limit).all()

@router.get("/{tweet_id}", response_model=schemas.TagCreate)
def read_tag(tweet_id: str, db: Session = Depends(get_db)):
    db_tag = db.query(models.tag).filter(models.tag.tweet_id == tweet_id).first()
    if not db_tag:
        raise HTTPException(status_code=404, detail="tag not found")
    return db_tag

@router.put("/{tweet_id}", response_model=schemas.TagCreate)
def update_tag(tweet_id: str, tag_update: schemas.TagBase, admin_id: str = None, db: Session = Depends(get_db)):
    db_tag = db.query(models.tag).filter(models.tag.tweet_id == str(tweet_id)).first()
    if not db_tag:
        raise HTTPException(status_code=404, detail="tag not found")

    # If admin_id is provided, set expert_tag/keywords_expert (admin override)
    if admin_id:
        # Verify admin exists and is_admin=True
        admin = db.query(models.Tagger).filter(models.Tagger.tagger_id == admin_id).first()
        if not admin or not admin.is_admin:
            raise HTTPException(status_code=403, detail="User is not an admin")
        
        db_tag.expert_tag = tag_update.expert_tag or tag_update.label_first_tagger
        if tag_update.keywords_expert is not None:
            db_tag.keywords_expert = tag_update.keywords_expert
    else:
        # Regular tagger update
        if (db_tag.first_tagger_id and db_tag.second_tagger_id) and (db_tag.first_tagger_id != tag_update.first_tagger_id or db_tag.second_tagger_id != tag_update.second_tagger_id):
            raise HTTPException(status_code=404, detail="taggers already exist to this tweet and one or two are not the same as the request taggers")

        update_data = tag_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_tag, key, value)
    
    db.commit()
    db.refresh(db_tag)
    return db_tag

@router.delete("/{tweet_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tag(tweet_id: str, db: Session = Depends(get_db)):
    db_tag = db.query(models.tag).filter(models.tag.tweet_id == tweet_id).first()
    if not db_tag:
        raise HTTPException(status_code=404, detail="tag not found")
    
    db.delete(db_tag)
    db.commit()
    return None