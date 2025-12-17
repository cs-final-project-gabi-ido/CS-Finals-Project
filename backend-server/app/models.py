from sqlalchemy import Column, Integer, String, Boolean
from .database import Base

class Tagger(Base):
    __tablename__ = "taggers"

    tagger_id = Column(Integer, primary_key=True)
    tagger_name = Column(String)
    is_admin = Column(Boolean)
    tagger_email = Column(String)
    tagger_phone_number = Column(String)

