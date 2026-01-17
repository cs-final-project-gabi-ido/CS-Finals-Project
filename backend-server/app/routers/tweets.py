from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from .. import models, schemas, database


router = APIRouter(prefix="/tweets", tags=["tweets"])

@router.get("/", response_model=list[schemas.TweetRead])
def get_all_tweets(db: Session = Depends(database.get_db)):
    tweets = db.query(models.Tweet).all()
    return tweets

@router.get("/{tweet_id}", response_model=schemas.TweetRead)
def get_tweet_by_id(tweet_id: str, db:Session = Depends(database.get_db)):
    tweet = db.query(models.Tweet).filter(models.Tweet.tweet_id == str(tweet_id)).first()
    if not tweet:
        raise HTTPException(status_code=404, detail="tweet not found")
    return tweet

@router.post("/", response_model=schemas.TweetRead, status_code=201)
def create_tweet(tweet: schemas.TweetCreate, db: Session = Depends(database.get_db)):
    new_tweet = models.Tweet(**tweet.model_dump()) # two stars makes the tweet to a dictionary
    try:
        db.add(new_tweet)
        db.commit()
        db.refresh(new_tweet)
        return new_tweet
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error creating tweet: {str(e)}")


@router.get("/for_tagging", response_model=list[schemas.TweetRead])
def get_tweets_for_tagging(limit: int = 50, db: Session = Depends(database.get_db)):
    # Return tweets that do not have an expert tag decided AND
    # are either untagged or only partially tagged (at least one tagger slot is empty)
    tweets = (
        db.query(models.Tweet)
        .outerjoin(models.tag, models.Tweet.tweet_id == models.tag.tweet_id)
        .filter(models.tag.expert_tag == None)
        .filter(or_(models.tag.first_tagger_id == None, models.tag.second_tagger_id == None))
        .limit(limit)
        .all()
    )
    return tweets

