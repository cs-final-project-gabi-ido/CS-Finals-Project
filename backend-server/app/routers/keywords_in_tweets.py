from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas
from ..database import get_db 

router = APIRouter(
    prefix="/words_in_tweets",
    tags=["Words in Tweets"]
)

@router.post("/", response_model=schemas.WordInTweetRead, status_code=status.HTTP_201_CREATED)
def create_word_in_tweet(
    link: schemas.WordInTweetCreate, 
    db: Session = Depends(get_db)
):
    exist_tweet = db.query(models.Tweet).filter(models.Tweet.tweet_id == link.tweet_id).first()
    if not exist_tweet:
        raise HTTPException(status_code=404, detail="Tweet doesn't exist")
    exist_word = db.query(models.keyword).filter(models.keyword.word_id == link.word_id).first()
    if not exist_word:
        raise HTTPException(status_code=404, detail="Keyword doesn't exist")
    
    # Check if link already exists to avoid UniqueConstraint errors
    existing_link = db.query(models.word_in_tweet).filter(
        models.word_in_tweet.word_id == link.word_id,
        models.word_in_tweet.tweet_id == link.tweet_id
    ).first()
    
    if existing_link:
        raise HTTPException(status_code=400, detail="This word is already linked to this tweet")

    new_link = models.word_in_tweet(
        word_id=link.word_id,
        tweet_id=link.tweet_id
    )
    db.add(new_link)
    db.commit()
    db.refresh(new_link)
    return new_link

# --- READ ALL (List all links) ---
@router.get("/", response_model=List[schemas.WordInTweetRead])
def read_words_in_tweets(
    skip: int = 0, 
    limit: int = 10000, 
    db: Session = Depends(get_db)
):
    links = db.query(models.word_in_tweet).offset(skip).limit(limit).all()
    return links

# --- READ ONE (Get specific link by composite ID) ---
@router.get("/{word_id}/{tweet_id}", response_model=schemas.WordInTweetRead)
def read_word_in_tweet_by_id(
    word_id: int, 
    tweet_id: str, 
    db: Session = Depends(get_db)
):
    link = db.query(models.word_in_tweet).filter(
        models.word_in_tweet.word_id == word_id,
        models.word_in_tweet.tweet_id == tweet_id
    ).first()
    
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    return link

# --- READ ALL WORDS FOR A TWEET ---
# Changed path to just receive the tweet_id
@router.get("/{tweet_id}", response_model=List[schemas.WordInTweetRead])
def read_words_by_tweet_id(
    tweet_id: int, 
    db: Session = Depends(get_db)
):
    tweet_exists = db.query(models.Tweet).filter(models.Tweet.tweet_id == tweet_id).first()
    if not tweet_exists:
        raise HTTPException(status_code=404, detail="Tweet doesn't exist")
    
    # Filter by the tweet_id and return .all() (a list) instead of .first()
    links = db.query(models.word_in_tweet).filter(
        models.word_in_tweet.tweet_id == tweet_id
    ).all()
    
    return links

# --- DELETE (Remove a link) ---
@router.delete("/{word_id}/{tweet_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_word_in_tweet(
    word_id: int, 
    tweet_id: int, 
    db: Session = Depends(get_db)
):  
    tweet_exists = db.query(models.Tweet).filter(models.Tweet.tweet_id == tweet_id).first()
    if not tweet_exists:
        raise HTTPException(status_code=404, detail="Tweet doesn't exist")
    word_exists = db.query(models.keyword).filter(models.keyword.word_id == word_id).first()
    if not word_exists:
        raise HTTPException(status_code=404, detail="Keyword doesn't exist")
    
    link_query = db.query(models.word_in_tweet).filter(
        models.word_in_tweet.word_id == word_id,
        models.word_in_tweet.tweet_id == tweet_id
    )
    
    link = link_query.first()
    
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")

    link_query.delete(synchronize_session=False)
    db.commit()
    return None

# --- DELETE ALL WORDS FOR A TWEET ---
@router.delete("/{tweet_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_all_words_in_tweet(
    tweet_id: int, 
    db: Session = Depends(get_db)
):  
    tweet_exists = db.query(models.Tweet).filter(models.Tweet.tweet_id == tweet_id).first()
    if not tweet_exists:
        raise HTTPException(status_code=404, detail="Tweet doesn't exist")
    
    # Delete all word-tweet associations for this tweet
    db.query(models.word_in_tweet).filter(
        models.word_in_tweet.tweet_id == tweet_id
    ).delete(synchronize_session=False)
    db.commit()
    return None