from fastapi import FastAPI
from .database import engine, Base
from .routers import taggers, tweets, x_users, tags


app = FastAPI()
app.include_router(taggers.router)
app.include_router(tweets.router)
app.include_router(x_users.router)
app.include_router(tags.router)

@app.get("/")
def root():
    return {"message": "FastAPI + Supabase PostgreSQL ready! backend server for communicating tweets_db"}

