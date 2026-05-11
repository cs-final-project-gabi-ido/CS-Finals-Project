from sqlalchemy import ARRAY, BigInteger, Column, DateTime, Integer, String, Boolean, Text, JSON, Index, and_, func, Float
from .database import Base

class Tagger(Base):
    __tablename__ = "taggers"

    tagger_id = Column(Text, primary_key=True)
    tagger_name = Column(String)
    is_admin = Column(Boolean)
    tagger_email = Column(String)
    tagger_phone_number = Column(String)

class BannedTagger(Base):
    __tablename__ = "banned_taggers"

    tagger_id = Column(Text, primary_key=True)

class Tweet(Base):
    __tablename__ = "tweets"
    tweet_id = Column(Text, primary_key=True)
    tweet_url = Column(String)
    tweet_author_id = Column(Text)
    tweet_author_name = Column(String)
    tweet_content = Column(Text, nullable=True)
    tweet_raw_jaon = Column(JSON, nullable=True)

class Tweet_pool(Base):
    __tablename__ = "tweets_pool"
    tweet_id = Column(Text, primary_key=True)
    tweet_content = Column(Text, nullable=True)
    model_score = Column(Float, nullable=True)
    tweet_date = Column(Text, nullable=True)

class x_user(Base):
    __tablename__ = "x_users"
    user_name = Column(String, primary_key=True)   
    user_id = Column(Text, nullable=True)          
    user_x_account_url = Column(String, nullable=False)
    user_location = Column(String, nullable=False)
    valuable = Column(Boolean, nullable=False)
    
class keyword(Base):
    __tablename__ = "keywords"
    word_id = Column(Integer, primary_key=True)
    word_text = Column(String)

class tag(Base):
    __tablename__ = "tags"
    tweet_id = Column(Text, primary_key=True)
    first_tagger_id = Column(Text)
    second_tagger_id = Column(Text)
    label_first_tagger = Column(Text)
    label_second_tagger = Column(Text)
    expert_tag = Column(Text, nullable=True)  # Set when admin submits override
    keywords_tagger_1 = Column(ARRAY(Text), nullable=True)
    keywords_tagger_2 = Column(ARRAY(Text), nullable=True)
    keywords_expert = Column(ARRAY(Text), nullable=True)

    __table_args__ = (
        Index(
            "ix_tags_tagger1_pending",
            "first_tagger_id",
            "tweet_id",
            postgresql_where=expert_tag.is_(None),
        ),
        Index(
            "ix_tags_tagger2_pending",
            "second_tagger_id",
            "tweet_id",
            postgresql_where=expert_tag.is_(None),
        ),
        Index(
            "ix_tags_pending_conflicts",
            "tweet_id",
            postgresql_where=and_(
                expert_tag.is_(None),
                first_tagger_id.isnot(None),
                second_tagger_id.isnot(None),
                label_first_tagger.isnot(None),
                label_second_tagger.isnot(None),
                label_first_tagger != label_second_tagger,
            ),
        ),
    )

    
class TagsLog(Base):
    __tablename__ = "tags_logs"
    log_id = Column(
        BigInteger,
        primary_key=True,
        index=True
    )
    log_created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )

    tagger_id = Column(Text, nullable=True)
    tweet_id = Column(Text, nullable=True)
    label = Column(Text, nullable=True)

    keywords = Column(ARRAY(Text), nullable=True)


class ExpertReview(Base):
    __tablename__ = "expert_reviews"
    review_id = Column(
        BigInteger,
        primary_key=True,
        index=True
    )
    created_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now()
    )

    admin_id = Column(Text, nullable=True)
    tweet_id = Column(Text, nullable=True)

    label = Column(Text, nullable=True)
    action = Column(Text, nullable=True)

    keywords = Column(ARRAY(Text), nullable=True)