from typing import Any, Optional
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime


# the purpose of this file is validation and serialization of the data that we get and post to our db
# the library pydantic is a popular library for data validation and data managment


# --- TAGGER SCHEMAS ---
class TaggerBase(BaseModel):
    id: str = Field(..., alias="tagger_id")
    tagger_name: Optional[str] 
    is_admin : Optional[bool] 
    tagger_email: Optional[str]
    tagger_phone_number:Optional[str]

class TaggerCreate(TaggerBase):
    pass  

class TaggerRead(TaggerBase):
    pass 

    class Config:
        from_attributes = True

# --- BANNED TAGGER SCHEMAS ---
class BannedTaggerBase(BaseModel):
    tagger_id: str

class BannedTaggerRead(BannedTaggerBase):
    class Config:
        from_attributes = True
        
# --- TWEET SCHEMAS ---
class TweetBase(BaseModel):
    tweet_id: str
    tweet_url: Optional[str] = ""
    tweet_author_id: Optional[int] = None
    tweet_author_name: Optional[str] = None
    tweet_content: Optional[str] = None
    tweet_raw_jaon: Optional[Any] = None

class TweetCreate(TweetBase):
    pass

class TweetRead(TweetBase):
    pass

    model_config = ConfigDict(from_attributes=True) #this is the part that we do the serlization, and making the data as a dictionary 

class TweetPoolBase(BaseModel): 
    tweet_id: str
    tweet_content: Optional[str] = None
    model_score: Optional[float] = None
    tweet_date: Optional[str] = None

class TweetPoolCreate(TweetPoolBase):
    pass

class TweetPoolRead(TweetPoolBase):
    pass

    model_config = ConfigDict(from_attributes=True)

# --- XUSER (Author) SCHEMAS ---
class XUserBase(BaseModel):
    user_name: str
    user_id: Optional[str] = None
    user_x_account_url: Optional[str] = None
    user_location: Optional[str] = None
    valuable: Optional[bool] = None

class XUserCreate(XUserBase):
    pass

class XUser(XUserBase):
    pass

    class Config:
        from_attributes = True    

# --- KEYWORD SCHEMAS ---
class KeywordBase(BaseModel):
    word_text: str

class KeywordCreate(KeywordBase):
    pass

class Keyword(KeywordBase):
    word_id: int

    class Config:
        from_attributes = True


# --- TAG SCHEMAS ---
class TagBase(BaseModel):
    tweet_id: str
    first_tagger_id: Optional[str] = None
    second_tagger_id: Optional[str] = None
    label_first_tagger: Optional[str] = None
    label_second_tagger: Optional[str] = None
    expert_tag: Optional[str] = None
    keywords_tagger_1: Optional[list[str]] = None
    keywords_tagger_2: Optional[list[str]] = None
    keywords_expert: Optional[list[str]] = None

class TagCreate(TagBase):
    pass

    class Config:
        from_attributes = True


# --- TAGS LOG SCHEMAS ---
class TagsLogBase(BaseModel):
    tagger_id: Optional[str] = None
    tweet_id: Optional[str] = None
    label: Optional[str] = None
    keywords: Optional[list[str]] = None   
class TagsLogCreate(TagsLogBase):
    pass   
    
class TagsLogRead(TagsLogBase):
    log_id: int
    log_created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

# --- EXPERT REVIEW SCHEMAS ---
class ExpertReviewBase(BaseModel): 
    admin_id: Optional[str] = None
    tweet_id: Optional[str] = None
    label: Optional[str] = None
    action: Optional[str] = None
    keywords: Optional[list[str]] = None
class ExpertReviewCreate(ExpertReviewBase):
    pass
class ExpertReviewRead(ExpertReviewBase):
    review_id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)