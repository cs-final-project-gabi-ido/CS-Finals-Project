from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, database
from sqlalchemy.dialects.postgresql import insert


router = APIRouter(prefix="/tweets", tags=["tweets"])

@router.get("/", response_model=list[schemas.TweetRead])
def get_all_tweets(tweet_ids: str = None, db: Session = Depends(database.get_db)):
    query = db.query(models.Tweet)
    if tweet_ids:
        ids = [tweet_id.strip() for tweet_id in tweet_ids.split(",") if tweet_id.strip()]
        if ids:
            query = query.filter(models.Tweet.tweet_id.in_(ids))
    tweets = query.all()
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

@router.post("/bulk", status_code=201)
def create_tweets_bulk(tweets: list[schemas.TweetCreate], db: Session = Depends(database.get_db)):
    values = [tweet.model_dump() for tweet in tweets]

    stmt = insert(models.Tweet).values(values)
    stmt = stmt.on_conflict_do_nothing(index_elements=["tweet_id"])

    try:
        result = db.execute(stmt)
        db.commit()

        return {
            "received": len(values),
            "inserted": result.rowcount
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error creating tweets: {str(e)}")