"""Backfill keywords arrays on tags from logs.

This script populates:
- tags.keywords_tagger_1 / tags.keywords_tagger_2 from tags_logs
- tags.keywords_expert from expert_reviews

Run it once after deploying the new columns and before deleting words_in_tweets.
"""
from datetime import datetime
from sqlalchemy import desc
from app.database import SessionLocal
from app import models


def get_latest_tag_log(db, tweet_id: str, tagger_id: str):
    return (
        db.query(models.TagsLog)
        .filter(models.TagsLog.tweet_id == tweet_id, models.TagsLog.tagger_id == tagger_id)
        .order_by(desc(models.TagsLog.log_created_at))
        .first()
    )


def get_latest_expert_review(db, tweet_id: str):
    return (
        db.query(models.ExpertReview)
        .filter(models.ExpertReview.tweet_id == tweet_id)
        .order_by(desc(models.ExpertReview.created_at))
        .first()
    )


def main():
    db = SessionLocal()
    updated = 0
    try:
        tags = db.query(models.tag).all()
        for tag in tags:
            dirty = False

            if tag.first_tagger_id and tag.keywords_tagger_1 is None:
                log = get_latest_tag_log(db, tag.tweet_id, tag.first_tagger_id)
                if log and log.keywords is not None:
                    tag.keywords_tagger_1 = log.keywords if tag.label_first_tagger == "POSITIVE" else []
                    dirty = True

            if tag.second_tagger_id and tag.keywords_tagger_2 is None:
                log = get_latest_tag_log(db, tag.tweet_id, tag.second_tagger_id)
                if log and log.keywords is not None:
                    tag.keywords_tagger_2 = log.keywords if tag.label_second_tagger == "POSITIVE" else []
                    dirty = True

            if tag.expert_tag and tag.keywords_expert is None:
                review = get_latest_expert_review(db, tag.tweet_id)
                if review and review.keywords is not None:
                    tag.keywords_expert = review.keywords if tag.expert_tag == "POSITIVE" else []
                    dirty = True

            if dirty:
                updated += 1

        if updated:
            db.commit()
        print(f"Updated {updated} tag rows")
    finally:
        db.close()


if __name__ == "__main__":
    main()
