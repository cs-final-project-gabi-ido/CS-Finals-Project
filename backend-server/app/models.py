from sqlalchemy import Column, Integer, String, Boolean, Text, JSON
from .database import Base

class Tagger(Base):
    __tablename__ = "taggers"

    tagger_id = Column(Integer, primary_key=True)
    tagger_name = Column(String)
    is_admin = Column(Boolean)
    tagger_email = Column(String)
    tagger_phone_number = Column(String)

class Tweet(Base):
    __tablename__ = "tweets"
    tweet_id = Column(Integer, primary_key=True)
    tweet_url = Column(String)
    tweet_author_id = Column(Integer)
    tweet_author_name = Column(String)
    tweet_content = Column(Text, nullable=True)
    tweet_raw_jaon = Column(JSON, nullable=True)
