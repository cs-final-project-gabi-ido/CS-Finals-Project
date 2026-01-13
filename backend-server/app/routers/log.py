from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, database
from sqlalchemy.exc import SQLAlchemyError

router = APIRouter(prefix="/logs", tags=["taggers"])

@router.get("/tagsLogs", response_model=list[schemas.TagsLogRead])
def get_tagging_logs(db: Session = Depends(database.get_db)):
    return db.query(models.TagsLog).all()

@router.post("/tagsLogs", response_model=schemas.TagsLogRead, status_code=status.HTTP_201_CREATED)
def create_tagging_log(log: schemas.TagsLogCreate, db: Session = Depends(database.get_db)):
    try:
        db_log = models.TagsLog(**log.model_dump())
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        return db_log
        
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create tagging log"
        )

@router.get("/expertReviews", response_model=list[schemas.ExpertReviewRead])
def get_expert_reviews_logs(db: Session = Depends(database.get_db)):
    return db.query(models.ExpertReview).all()

@router.post("/expertReviews", response_model=schemas.ExpertReviewRead, status_code=status.HTTP_201_CREATED)
def create_expert_review_log(log: schemas.ExpertReviewCreate, db: Session = Depends(database.get_db)):
    try:
        db_log = models.ExpertReview(**log.model_dump())
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        return db_log
        
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create expert review log"
        )