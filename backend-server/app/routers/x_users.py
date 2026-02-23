from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import models, schemas, database

router = APIRouter(prefix="/x_users", tags=["x_users"])

@router.post("/users/", response_model=schemas.XUser, status_code=status.HTTP_201_CREATED)
def create_user(user: schemas.XUserCreate, db: Session = Depends(database.get_db)):
    db_user = models.x_user(
        user_id = user.user_id,
        user_name=user.user_name,
        user_x_account_url=user.user_x_account_url,
        user_location=user.user_location
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.get("/users/", response_model=List[schemas.XUser])
def read_users(skip: int = 0, limit: int = 100000, db: Session = Depends(database.get_db)):
    users = db.query(models.x_user).offset(skip).limit(limit).all()
    return users

@router.get("/users/{user_name}", response_model=schemas.XUser)
def read_user(user_name: str, db: Session = Depends(database.get_db)):
    x_user = db.query(models.x_user).filter(models.x_user.user_name == user_name).first()
    if x_user is None:
        raise HTTPException(status_code=404, detail="x_user not found")
    return x_user

@router.delete("/users/{user_name}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_name: str, db: Session = Depends(database.get_db)):
    db_user = db.query(models.x_user).filter(models.x_user.user_name == user_name).first()
    if db_user is None:
        raise HTTPException(status_code=404, detail="x_user not found")
    
    db.delete(db_user)
    db.commit()
    return None

@router.patch("/users/{user_name}", response_model=schemas.XUser)
def update_user(user_name: str, user_update: schemas.XUserBase, db: Session = Depends(database.get_db)):

    db_user = db.query(models.x_user).filter(models.x_user.user_name == user_name).first()
    
    if db_user is None:
        raise HTTPException(status_code=404, detail="x_user not found")

    update_data = user_update.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_user, key, value)

    db.commit()
    db.refresh(db_user)
    return db_user