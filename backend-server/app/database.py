from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def ensure_tags_indexes() -> None:
    statements = [
        """
        CREATE INDEX IF NOT EXISTS ix_tags_tagger1_pending
        ON tags (first_tagger_id, tweet_id)
        WHERE expert_tag IS NULL
        """,
        """
        CREATE INDEX IF NOT EXISTS ix_tags_tagger2_pending
        ON tags (second_tagger_id, tweet_id)
        WHERE expert_tag IS NULL
        """,
        """
        CREATE INDEX IF NOT EXISTS ix_tags_pending_conflicts
        ON tags (tweet_id)
        WHERE expert_tag IS NULL
          AND first_tagger_id IS NOT NULL
          AND second_tagger_id IS NOT NULL
          AND label_first_tagger IS NOT NULL
          AND label_second_tagger IS NOT NULL
          AND label_first_tagger <> label_second_tagger
        """,
    ]

    with engine.connect() as connection:
        connection = connection.execution_options(isolation_level="AUTOCOMMIT")
        for statement in statements:
            connection.execute(text(statement))

# Dependency for FastAPI routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
