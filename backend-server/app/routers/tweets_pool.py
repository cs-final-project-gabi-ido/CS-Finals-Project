from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, database
from sqlalchemy.dialects.postgresql import insert


router = APIRouter(prefix="/tweets_pool", tags=["tweets_pool"])

@router.get("/", response_model=list[schemas.TweetPoolRead])
def get_all_tweets_pool(tweet_ids: str = None, db: Session = Depends(database.get_db)):
    query = db.query(models.Tweet_pool)
    if tweet_ids:
        ids = [tweet_id.strip() for tweet_id in tweet_ids.split(",") if tweet_id.strip()]
        if ids:
            query = query.filter(models.Tweet_pool.tweet_id.in_(ids))
    tweets = query.all()
    return tweets

## i want to post a list of tweets to tweet_pool table, if the tweet already exist in the table i want to ignore it and not insert it again. 
@router.post("/bulk", status_code=201)
def create_tweets_pool_bulk(tweets: list[schemas.TweetPoolCreate], db: Session = Depends(database.get_db)):
    values = [tweet.model_dump() for tweet in tweets]

    stmt = insert(models.Tweet_pool).values(values)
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
    
