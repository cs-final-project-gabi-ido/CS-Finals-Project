from fastapi import FastAPI
from .database import engine, Base
from .routers import taggers, tweets


app = FastAPI()

app.include_router(taggers.router)
app.include_router( tweets.router)

@app.get("/")
def root():
    return {"message": "FastAPI + Supabase PostgreSQL ready! backend server for communicating tweets_db"}

