from typing import Any, Optional
from pydantic import BaseModel, ConfigDict, Field

class TaggerBase(BaseModel):
    id: int = Field(..., alias="tagger_id")
    tagger_name: str 
    is_admin : bool 
    tagger_email: str
    tagger_phone_number:str

class TaggerCreate(TaggerBase):
    pass  

class TaggerRead(TaggerBase):
    pass 

    class Config:
        orm_mode = True  # מאפשר להמיר User מ-SQLAlchemy ל-Pydantic

        
# Tweets schema:
class TweetBase(BaseModel):
    tweet_url: Optional[str] = ""
    tweet_author_id: Optional[int] = None
    tweet_author_name: Optional[str] = None
    tweet_content: Optional[str] = None
    tweet_raw_jaon: Optional[Any] = None # עבור שדה ה-JSON

# סכמה ליצירת טוויט חדש (מה שה-Client שולח)
class TweetCreate(TweetBase):
    pass

# סכמה לקריאת טוויט (מה שהשרת מחזיר, כולל ה-ID)
class TweetRead(TweetBase):
    tweet_id: int

    # הגדרה שמאפשרת ל-Pydantic לעבוד עם SQLAlchemy ORM
    model_config = ConfigDict(from_attributes=True)