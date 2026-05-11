from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, database
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy import text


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
    

@router.put("/bulk", status_code=200)
def update_tweets_pool_bulk(
    tweets: list[schemas.TweetPoolCreate],
    db: Session = Depends(database.get_db)
):
    updated = 0
    not_found = []

    for tweet_update in tweets:
        tweet = db.query(models.Tweet_pool).filter(
            models.Tweet_pool.tweet_id == tweet_update.tweet_id
        ).first()

        if not tweet:
            not_found.append(tweet_update.tweet_id)
            continue

        update_data = tweet_update.model_dump(exclude_unset=True)

        # Prevent updating tweet_id itself
        update_data.pop("tweet_id", None)

        for key, value in update_data.items():
            setattr(tweet, key, value)

        updated += 1

    try:
        db.commit()

        return {
            "updated": updated,
            "not_found": not_found
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@router.put("/bulk_update", status_code=200)
def update_tweets_pool_bulk(
    tweets: list[schemas.TweetPoolCreate],
    db: Session = Depends(database.get_db)
):

    if not tweets:
        return {"updated": 0, "not_found": []}

    values_sql = []
    params = {}

    for i, tweet in enumerate(tweets):
        values_sql.append(f"(:id{i}, :date{i})")

        params[f"id{i}"] = tweet.tweet_id
        params[f"date{i}"] = tweet.tweet_date

    values_clause = ", ".join(values_sql)

    sql = f"""
    UPDATE tweets_pool AS t
    SET tweet_date = v.tweet_date
    FROM (VALUES {values_clause})
    AS v(tweet_id, tweet_date)
    WHERE t.tweet_id = v.tweet_id;
    """

    try:
        result = db.execute(text(sql), params)
        db.commit()

        return {
            "updated": result.rowcount,
            "not_found": []  
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))