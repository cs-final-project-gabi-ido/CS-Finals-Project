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

class x_user(Base):
    __tablename__ = "x_users"
    user_id =  Column(Integer, primary_key=True)
    user_name = Column(String, nullable=False)
    user_x_account_url = Column(String, nullable=False)
    user_location = Column(String, nullable=False)
    
class keyword(Base):
    __tablename__ = "keywords"
    word_id = Column(Integer, primary_key=True)
    word_text = Column(String)

class tag(Base):
    __tablename__ = "tags"
    tweet_id = Column(Integer, primary_key=True)
    first_tagger_id = Column(Integer)
    second_tagger_id = Column(Integer)
    label_first_tagger = Column(Text)
    label_second_tagger = Column(Text)
    expert_tag = Column(Text, nullable=True)  # Set when admin submits override

class word_in_tweet(Base):
    __tablename__ = "words_in_tweets"
    word_id = Column(Integer, primary_key=True)
    tweet_id = Column(Integer, primary_key=True)

    