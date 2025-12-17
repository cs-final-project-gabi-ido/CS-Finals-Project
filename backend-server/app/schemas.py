from pydantic import BaseModel, Field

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
